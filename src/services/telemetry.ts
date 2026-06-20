/**
 * UCA Universal App — Client-Side Telemetry Batching Engine
 *
 * Collects user interaction analytics (scrolls, clicks, screen views, etc.),
 * stores them locally via @capacitor/preferences, and flushes a single
 * compressed JSON batch to the server every 10 minutes. This prevents
 * exhausting Neon's free compute hours with live, per-action HTTP calls.
 *
 * Usage:
 *   import telemetry from "../services/telemetry";
 *   telemetry.track("scroll", { feed: "home" });
 *   telemetry.track("click", { target: "like-button" });
 *   telemetry.track("screen_view", { screen: "Profile" });
 */

import { Preferences } from "@capacitor/preferences";
import api from "./api";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Storage key used in @capacitor/preferences. */
const STORAGE_KEY = "uca_telemetry_batch";

/** Flush interval in milliseconds (10 minutes). */
const FLUSH_INTERVAL_MS = 10 * 60 * 1_000;

/** Maximum number of events kept in memory before a forced flush. */
const MAX_BUFFERED_EVENTS = 500;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A single analytics event captured on the client. */
export interface TelemetryEvent {
  /** Event type — e.g. "scroll", "click", "screen_view", "post_share". */
  event: string;
  /** Arbitrary key-value metadata describing the event context. */
  properties?: Record<string, unknown>;
  /** ISO-8601 timestamp of when the event occurred. */
  timestamp: string;
}

/** Payload sent to the server's /api/admin/analytics endpoint. */
export interface TelemetryBatchPayload {
  /** Client-generated batch identifier (monotonically increasing). */
  batchId: number;
  /** The session identifier, if available. */
  sessionId?: string;
  /** Array of individual telemetry events. */
  events: TelemetryEvent[];
  /** Size in bytes of the JSON-serialised events array (approx). */
  payloadBytes: number;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/** In-memory queue of yet-to-be-flushed events. */
let buffer: TelemetryEvent[] = [];

/** Monotonically increasing batch counter. */
let batchCounter: number = Date.now();

/** Handle to the periodic flush timer (null when stopped). */
let flushTimer: ReturnType<typeof setInterval> | null = null;

/** Whether the engine has been initialised. */
let initialized = false;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Persists the current in-memory buffer to device local storage so events are
 * not lost if the app is killed before the scheduled flush.
 */
async function persistToStorage(): Promise<void> {
  try {
    const serialised = JSON.stringify(buffer);
    await Preferences.set({ key: STORAGE_KEY, value: serialised });
  } catch (err) {
    console.warn("[telemetry] Failed to persist buffer to storage:", err);
  }
}

/**
 * Loads any previously persisted events from storage back into the in-memory
 * buffer (e.g. after an app restart).
 */
async function loadFromStorage(): Promise<void> {
  try {
    const result = await Preferences.get({ key: STORAGE_KEY });
    if (result.value) {
      const restored: TelemetryEvent[] = JSON.parse(result.value);
      if (Array.isArray(restored)) {
        buffer.push(...restored);
      }
    }
  } catch (err) {
    console.warn("[telemetry] Failed to restore buffer from storage:", err);
  }
}

/**
 * Clears the persisted storage after a successful flush so we never replay
 * stale events.
 */
async function clearStorage(): Promise<void> {
  try {
    await Preferences.remove({ key: STORAGE_KEY });
  } catch (err) {
    console.warn("[telemetry] Failed to clear storage:", err);
  }
}

// ---------------------------------------------------------------------------
// Flush — send buffered events to the server
// ---------------------------------------------------------------------------

/**
 * Serialises the current buffer, posts it to the server analytics endpoint,
 * and clears the buffer on success.
 */
async function flush(): Promise<void> {
  if (buffer.length === 0) {
    return; // Nothing to send
  }

  // Snapshot & reset the buffer immediately so new events continue to
  // accumulate while the HTTP request is in flight.
  const snapshot = buffer.splice(0, buffer.length);

  // Clear storage now — if the request fails we will still have the events
  // in the snapshot for a retry attempt below.
  await clearStorage();

  const payloadBytes = new TextEncoder().encode(JSON.stringify(snapshot)).length;

  const payload: TelemetryBatchPayload = {
    batchId: ++batchCounter,
    sessionId: getSessionId(),
    events: snapshot,
    payloadBytes,
  };

  try {
    await api.post("/admin/analytics", payload);
    console.log(
      `[telemetry] Flushed ${snapshot.length} event(s) (batch #${payload.batchId}, ${payloadBytes} bytes)`,
    );
  } catch (err) {
    // Re-queue the failed snapshot so it will be retried on the next cycle.
    buffer.unshift(...snapshot);
    // Re-persist so events aren't lost after a page refresh.
    await persistToStorage();
    console.warn(
      `[telemetry] Flush failed for batch #${payload.batchId}, re-queued ${snapshot.length} event(s).`,
      err,
    );
  }
}

// ---------------------------------------------------------------------------
// Session ID helpers
// ---------------------------------------------------------------------------

/** Lazily-generated session identifier held for the lifetime of the page. */
let sessionId: string | undefined;

/**
 * Returns the current session ID, generating a new one if none exists.
 * The ID is a simple random string scoped to the current browser/client tab.
 */
function getSessionId(): string {
  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return sessionId;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Initialises the telemetry engine. Restores any previously-stored events from
 * device storage and starts the periodic flush timer. Safe to call multiple
 * times — only the first invocation takes effect.
 */
export function initTelemetry(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  // Restore events saved before a potential app restart
  loadFromStorage().then(() => {
    console.log(
      `[telemetry] Initialised with ${buffer.length} restored event(s)`,
    );
  });

  // Flush on a fixed 10-minute interval
  flushTimer = setInterval(() => {
    flush();
  }, FLUSH_INTERVAL_MS);

  // Also flush when the page is about to unload (visibility change / beforeunload)
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    });
  }
  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", () => {
      flush();
    });
  }
}

/**
 * Records a single telemetry event. The event is appended to an in-memory
 * buffer and persisted to local storage. If the buffer exceeds
 * `MAX_BUFFERED_EVENTS` an immediate flush is triggered.
 *
 * @param event    - Event type identifier (e.g. "scroll", "click").
 * @param properties - Optional key-value metadata.
 */
export function track(
  event: string,
  properties?: Record<string, unknown>,
): void {
  const entry: TelemetryEvent = {
    event,
    properties,
    timestamp: new Date().toISOString(),
  };

  buffer.push(entry);

  // Persist immediately so events survive a crash
  persistToStorage();

  // Force a flush if the buffer is getting large
  if (buffer.length >= MAX_BUFFERED_EVENTS) {
    flush();
  }
}

/**
 * Manually triggers an immediate flush of the buffer to the server.
 * Useful for testing or when the app enters a critical state (e.g. logout).
 */
export async function flushNow(): Promise<void> {
  return flush();
}

/**
 * Stops the periodic flush timer and releases resources. Call this during
 * app cleanup if needed.
 */
export function destroyTelemetry(): void {
  if (flushTimer !== null) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  initialized = false;
}

// ---------------------------------------------------------------------------
// Default export for convenience
// ---------------------------------------------------------------------------

const telemetry = { initTelemetry, track, flushNow, destroyTelemetry };
export default telemetry;