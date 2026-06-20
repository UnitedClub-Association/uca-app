/**
 * UCA Universal App — API Safety Rate Limiter
 *
 * In-memory sliding-window rate limiter that protects the 1 GB Koyeb RAM
 * limit from malicious traffic scripts or data spamming. Each IP/client is
 * allowed a configurable number of requests per time window.
 *
 * Architecture
 * ------------
 * Uses a simple in-memory map of sliding windows (no external Redis
 * dependency). Each key keeps a sorted array of timestamps. On every request
 * we discard entries older than the window and then check the count against
 * the limit.
 *
 * This is intentionally lean — no external packages required. For production
 * scale with multiple server instances, swap in a Redis-backed store.
 *
 * Usage:
 *   import rateLimiter from "../middleware/rateLimiter.js";
 *   app.use(rateLimiter({ windowMs: 60_000, max: 100 }));
 */

import { type Request, type Response, type NextFunction } from "express";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Configuration options for the rate limiter. */
export interface RateLimiterOptions {
  /**
   * Time window in milliseconds. Defaults to 60 000 (1 minute).
   */
  windowMs: number;

  /**
   * Maximum number of requests allowed within the sliding window.
   * Defaults to 100.
   */
  max: number;

  /**
   * Optional message returned in the 429 response body.
   */
  message?: string;

  /**
   * Optional header name used to extract the client identifier.
   * Defaults to "x-forwarded-for". Falls back to `req.ip`.
   */
  ipHeader?: string;
}

/** Internal record for a single client's request history. */
interface RateLimitRecord {
  /** Sorted array of timestamps (ms) for each request inside the window. */
  timestamps: number[];
}

/** Shape of the 429 error response. */
interface RateLimitErrorResponse {
  error: string;
  message: string;
  retryAfterMs: number;
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const DEFAULT_WINDOW_MS = 60_000; // 1 minute
const DEFAULT_MAX = 100; // 100 requests per minute per IP
const DEFAULT_MESSAGE = "Too many requests. Please slow down.";

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

/**
 * In-memory store for rate-limit records.
 * Keyed by client identifier (typically IP).
 */
const store = new Map<string, RateLimitRecord>();

// ---------------------------------------------------------------------------
// Periodic cleanup — evict stale entries every 60 seconds to prevent memory
// bloat on the 1 GB Koyeb instance.
// ---------------------------------------------------------------------------

const CLEANUP_INTERVAL_MS = 60_000;

function startCleanupLoop(): void {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of store.entries()) {
      // If the last timestamp is older than a generous window (1 hour), evict
      if (
        record.timestamps.length > 0 &&
        now - record.timestamps[record.timestamps.length - 1] > 3_600_000
      ) {
        store.delete(key);
      }
    }
  }, CLEANUP_INTERVAL_MS);
}

// Run the cleanup loop once at module load
startCleanupLoop();

// ---------------------------------------------------------------------------
// Rate-limited request guard
// ---------------------------------------------------------------------------

/**
 * Creates Express middleware that enforces a sliding-window rate limit.
 *
 * @param options - Partial configuration; omitted keys use sane defaults.
 */
export function rateLimiter(
  options: Partial<RateLimiterOptions> = {},
) {
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const max = options.max ?? DEFAULT_MAX;
  const message = options.message ?? DEFAULT_MESSAGE;
  const ipHeader = options.ipHeader ?? "x-forwarded-for";

  return (req: Request, res: Response, next: NextFunction): void => {
    // --- Resolve client identifier -------------------------------------------
    const clientIp: string =
      (req.headers[ipHeader] as string | undefined)?.split(",")[0]?.trim() ??
      req.ip ??
      req.socket.remoteAddress ??
      "unknown";

    const now = Date.now();
    const windowStart = now - windowMs;

    // --- Retrieve or initialise the record -----------------------------------
    let record = store.get(clientIp);
    if (!record) {
      record = { timestamps: [] };
      store.set(clientIp, record);
    }

    // --- Prune expired timestamps from the sliding window --------------------
    const valid: number[] = [];
    for (let i = 0; i < record.timestamps.length; i++) {
      if (record.timestamps[i] >= windowStart) {
        valid.push(record.timestamps[i]);
      }
    }
    record.timestamps = valid;

    // --- Enforce the limit ---------------------------------------------------
    if (record.timestamps.length >= max) {
      // The oldest timestamp in the window tells the caller when they can retry
      const oldest = record.timestamps[0];
      const retryAfterMs = Math.max(1, oldest + windowMs - now);

      const body: RateLimitErrorResponse = {
        error: "TOO_MANY_REQUESTS",
        message,
        retryAfterMs,
      };

      res.setHeader("Retry-After", Math.ceil(retryAfterMs / 1000).toString());
      res.status(429).json(body);
      return;
    }

    // --- Record this request & proceed ---------------------------------------
    record.timestamps.push(now);

    next();
  };
}

// ---------------------------------------------------------------------------
// Pre-built presets
// ---------------------------------------------------------------------------

/**
 * Strict limiter for auth/login endpoints — 5 requests per minute per IP.
 */
export const authRateLimiter = rateLimiter({
  windowMs: 60_000,
  max: 5,
  message: "Too many authentication attempts. Please try again later.",
});

/**
 * Moderate limiter for general API routes — 60 requests per minute per IP.
 */
export const apiRateLimiter = rateLimiter({
  windowMs: 60_000,
  max: 60,
  message: "API rate limit exceeded. Please reduce request frequency.",
});

/**
 * Lenient limiter for read-only or health-check endpoints — 200 requests per
 * minute per IP.
 */
export const lenientRateLimiter = rateLimiter({
  windowMs: 60_000,
  max: 200,
  message: "Request rate too high. Please slow down.",
});

export default rateLimiter;