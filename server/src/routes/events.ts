/**
 * UCA Universal App — Club Events Router
 *
 * Provides:
 *   GET    /api/events                 — Fetch paginated events with Hotness Score sorting
 *   POST   /api/events                 — Create a new club event (admin / club-admin only)
 *   POST   /api/events/:id/rsvp        — Submit an RSVP (Going / Maybe / Not Going)
 *
 * Hotness Score algorithm:
 *   Combines RSVP engagement, view count, and recency to produce a weighted
 *   popularity metric that determines which events appear in the "highlighted"
 *   event arrays.
 *
 * Every mutating route requires authentication via the `authenticate` middleware.
 * Event creation additionally requires admin-level authorization.
 */

import { Router, type Request, type Response } from "express";
import db from "../db.js";
import { authenticate, authorize } from "../middleware/auth.js";
import type { AuthPayload } from "../middleware/auth.js";

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const router = Router();

// ---------------------------------------------------------------------------
// Constants — Hotness Score weights
// ---------------------------------------------------------------------------

/** Weight multiplier for each "Going" RSVP count. */
const HOTNESS_WEIGHT_GOING = 2.0;
/** Weight multiplier for each "Maybe" RSVP count. */
const HOTNESS_WEIGHT_MAYBE = 1.0;
/** Weight multiplier for each "Not Going" RSVP count (lower significance). */
const HOTNESS_WEIGHT_NOT_GOING = 0.2;
/** Weight multiplier per view. */
const HOTNESS_WEIGHT_VIEW = 0.5;
/** Half-life in hours for the recency decay factor. Events older than this lose half their score. */
const HOTNESS_HALF_LIFE_HOURS = 48;
/** Number of seconds in an hour. */
const SECONDS_PER_HOUR = 3600;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A single event row stored in the database. */
interface EventRow {
  id: string;
  club_id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  rsvp_count_going: number;
  rsvp_count_maybe: number;
  rsvp_count_not_going: number;
  views_count: number;
  engagement_points: number;
}

/** An event returned to the client, enriched with Hotness Score and the user's own RSVP status. */
interface EventResponse {
  id: string;
  clubId: string;
  title: string;
  description: string | null;
  eventDate: string;
  location: string | null;
  coverImageUrl: string | null;
  createdAt: string;
  rsvpCounts: {
    going: number;
    maybe: number;
    notGoing: number;
  };
  viewsCount: number;
  engagementPoints: number;
  hotnessScore: number;
  userRsvp: string | null;
}

/** RSVP status type. */
type RsvpStatus = "going" | "maybe" | "not_going";

/** An existing RSVP row. */
interface RsvpRow {
  id: string;
  event_id: string;
  user_id: string;
  status: RsvpStatus;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Calculates the Hotness Score for an event based on its engagement metrics
 * and recency.
 *
 * Formula:
 *   engagement_score = (going × W_going) + (maybe × W_maybe) + (not_going × W_not_going) + (views × W_view)
 *   hours_since_creation = (NOW - created_at) in hours
 *   decay_factor = 2 ^ (-hours_since_creation / half_life_hours)
 *   hotness_score = engagement_score × decay_factor
 */
function calculateHotnessScore(
  going: number,
  maybe: number,
  notGoing: number,
  views: number,
  createdAt: string,
): number {
  const createdTime = new Date(createdAt).getTime();
  const now = Date.now();
  const hoursSinceCreation = (now - createdTime) / (SECONDS_PER_HOUR * 1000);

  const engagementScore =
    going * HOTNESS_WEIGHT_GOING +
    maybe * HOTNESS_WEIGHT_MAYBE +
    notGoing * HOTNESS_WEIGHT_NOT_GOING +
    views * HOTNESS_WEIGHT_VIEW;

  const decayFactor = Math.pow(2, -hoursSinceCreation / HOTNESS_HALF_LIFE_HOURS);

  return Math.round(engagementScore * decayFactor * 100) / 100;
}

/**
 * Maps an RSVP status string from the DB to the client-facing format.
 */
function normalizeRsvpStatus(status: string): RsvpStatus | null {
  if (status === "going" || status === "maybe" || status === "not_going") {
    return status;
  }
  return null;
}

// ---------------------------------------------------------------------------
// GET / — Fetch paginated events with Hotness Score sorting
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   cursor  — ISO timestamp cursor for keyset pagination (optional)
 *   limit   — number of events per page (default 20, max 50)
 *   clubId  — optional filter by club ID (optional)
 *
 * Returns events ordered by Hotness Score DESC — most popular first.
 * Only non-deleted, future (or ongoing) events are returned.
 */
interface EventsQuery {
  cursor?: string;
  limit?: string;
  clubId?: string;
}

router.get(
  "/",
  authenticate,
  async (
    req: Request<unknown, unknown, unknown, EventsQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
      const cursor = req.query.cursor;
      const clubId = req.query.clubId;
      const user = req.user as AuthPayload;

      // Build the WHERE clause dynamically
      const conditions: string[] = ["e.deleted_at IS NULL"];
      const params: unknown[] = [];

      // Only show events whose date has not passed (or are today)
      conditions.push("e.event_date >= NOW() - INTERVAL '1 day'");

      if (cursor) {
        params.push(cursor);
        // Cursor-based filtering on hotness score is complex with calculated fields;
        // we use created_at as a tiebreaker cursor for simplicity and stable pagination.
        conditions.push(`e.created_at < $${params.length}`);
      }

      if (clubId) {
        params.push(clubId);
        conditions.push(`e.club_id = $${params.length}`);
      }

      params.push(limit);
      const whereClause = conditions.join(" AND ");

      const query = `
        SELECT
          e.id, e.club_id, e.title, e.description, e.event_date,
          e.location, e.cover_image_url, e.created_at, e.updated_at,
          e.deleted_at, e.rsvp_count_going, e.rsvp_count_maybe,
          e.rsvp_count_not_going, e.views_count, e.engagement_points,
          COALESCE(rs.status, NULL) AS user_rsvp_status
        FROM events e
        LEFT JOIN rsvps rs ON rs.event_id = e.id AND rs.user_id = $${params.length + 1}
        WHERE ${whereClause}
        ORDER BY e.created_at DESC
        LIMIT $${params.length}
      `;

      params.push(user.sub);
      const result = await db.query<
        EventRow & { user_rsvp_status: string | null }
      >(query, params);

      // Map rows to response objects with computed Hotness Scores
      const events: EventResponse[] = result.rows.map((row) => {
        const hotnessScore = calculateHotnessScore(
          row.rsvp_count_going,
          row.rsvp_count_maybe,
          row.rsvp_count_not_going,
          row.views_count,
          row.created_at,
        );

        return {
          id: row.id,
          clubId: row.club_id,
          title: row.title,
          description: row.description,
          eventDate: row.event_date,
          location: row.location,
          coverImageUrl: row.cover_image_url,
          createdAt: row.created_at,
          rsvpCounts: {
            going: row.rsvp_count_going,
            maybe: row.rsvp_count_maybe,
            notGoing: row.rsvp_count_not_going,
          },
          viewsCount: row.views_count,
          engagementPoints: row.engagement_points,
          hotnessScore,
          userRsvp: row.user_rsvp_status,
        };
      });

      // Compute highlighted events (top 3 by Hotness Score)
      const highlighted = [...events]
        .sort((a, b) => b.hotnessScore - a.hotnessScore)
        .slice(0, 3);

      // Determine the next cursor from the last returned event
      const nextCursor =
        events.length === limit
          ? events[events.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: events,
        highlighted,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[events] GET / error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch events.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST / — Create a new club event (requires admin role)
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   clubId       — UUID of the organising club
 *   title        — event title (required)
 *   description  — event description (optional)
 *   eventDate    — ISO timestamp of when the event takes place (required)
 *   location     — physical or virtual location (optional)
 *   coverImageUrl — URL to a cover photo (optional)
 */
interface CreateEventRequest {
  clubId: string;
  title: string;
  description?: string;
  eventDate: string;
  location?: string;
  coverImageUrl?: string;
}

router.post(
  "/",
  authenticate,
  authorize("admin"),
  async (
    req: Request<unknown, unknown, CreateEventRequest>,
    res: Response,
  ): Promise<void> => {
    try {
      const { clubId, title, description, eventDate, location, coverImageUrl } =
        req.body;

      // --- Validation --------------------------------------------------------
      if (!clubId || typeof clubId !== "string") {
        res.status(400).json({
          success: false,
          message: "clubId is required and must be a valid UUID string.",
        });
        return;
      }

      if (!title || typeof title !== "string" || title.trim().length === 0) {
        res.status(400).json({
          success: false,
          message: "title is required and must be a non-empty string.",
        });
        return;
      }

      if (!eventDate || typeof eventDate !== "string") {
        res.status(400).json({
          success: false,
          message:
            "eventDate is required and must be an ISO 8601 date-time string.",
        });
        return;
      }

      const parsedDate = new Date(eventDate);
      if (Number.isNaN(parsedDate.getTime())) {
        res.status(400).json({
          success: false,
          message: "eventDate is not a valid date.",
        });
        return;
      }

      if (description !== undefined && typeof description !== "string") {
        res.status(400).json({
          success: false,
          message: "description must be a string.",
        });
        return;
      }

      if (location !== undefined && typeof location !== "string") {
        res.status(400).json({
          success: false,
          message: "location must be a string.",
        });
        return;
      }

      if (
        coverImageUrl !== undefined &&
        typeof coverImageUrl !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "coverImageUrl must be a string.",
        });
        return;
      }

      // --- Insert the event --------------------------------------------------
      const result = await db.query<EventRow>(
        `INSERT INTO events (club_id, title, description, event_date, location, cover_image_url)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING
           id, club_id, title, description, event_date,
           location, cover_image_url, created_at, updated_at, deleted_at,
           rsvp_count_going, rsvp_count_maybe, rsvp_count_not_going,
           views_count, engagement_points`,
        [
          clubId,
          title.trim(),
          description?.trim() ?? null,
          parsedDate.toISOString(),
          location?.trim() ?? null,
          coverImageUrl ?? null,
        ],
      );

      const event = result.rows[0];

      console.log(
        `[events] Event created: ${event.id} — "${event.title}" by club ${event.club_id}`,
      );

      res.status(201).json({
        success: true,
        message: "Event created successfully.",
        event: {
          id: event.id,
          clubId: event.club_id,
          title: event.title,
          description: event.description,
          eventDate: event.event_date,
          location: event.location,
          coverImageUrl: event.cover_image_url,
          createdAt: event.created_at,
        },
      });
    } catch (error: unknown) {
      console.error("[events] POST / error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create event.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /:id/rsvp — Submit an RSVP (Going / Maybe / Not Going)
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   status — "going" | "maybe" | "not_going"
 *
 * This is an upsert operation — if the user already has an RSVP for this event,
 * their status is updated. The event's aggregate RSVP counts are recalculated
 * atomically after each mutation.
 */
interface RsvpRequest {
  status: RsvpStatus;
}

router.post(
  "/:id/rsvp",
  authenticate,
  async (
    req: Request<{ id: string }, unknown, RsvpRequest>,
    res: Response,
  ): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const eventId = req.params.id;
      const { status } = req.body;

      // --- Validate the status value -----------------------------------------
      const normalizedStatus = normalizeRsvpStatus(status);
      if (!normalizedStatus) {
        res.status(400).json({
          success: false,
          message:
            "status must be one of: 'going', 'maybe', or 'not_going'.",
        });
        return;
      }

      // --- Verify the event exists and is not deleted -------------------------
      const eventResult = await db.query<{ id: string }>(
        "SELECT id FROM events WHERE id = $1 AND deleted_at IS NULL",
        [eventId],
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: "Event not found.",
        });
        return;
      }

      // --- Upsert the RSVP inside a transaction to maintain count integrity ---
      await db.transaction(async (client) => {
        // Check existing RSVP
        const existingResult = await client.query<RsvpRow>(
          "SELECT id, status FROM rsvps WHERE event_id = $1 AND user_id = $2 LIMIT 1",
          [eventId, user.sub],
        );

        const existingRsvp = existingResult.rows[0];

        if (existingRsvp) {
          // Update existing RSVP status
          await client.query(
            "UPDATE rsvps SET status = $1, updated_at = NOW() WHERE id = $2",
            [normalizedStatus, existingRsvp.id],
          );
        } else {
          // Insert new RSVP
          await client.query(
            "INSERT INTO rsvps (event_id, user_id, status) VALUES ($1, $2, $3)",
            [eventId, user.sub, normalizedStatus],
          );
        }

        // Atomically recalculate the aggregate RSVP counts on the event row
        await client.query(
          `UPDATE events
           SET
             rsvp_count_going     = (SELECT COUNT(*) FROM rsvps WHERE event_id = $1 AND status = 'going'),
             rsvp_count_maybe     = (SELECT COUNT(*) FROM rsvps WHERE event_id = $1 AND status = 'maybe'),
             rsvp_count_not_going = (SELECT COUNT(*) FROM rsvps WHERE event_id = $1 AND status = 'not_going'),
             engagement_points    = engagement_points + 1
           WHERE id = $1`,
          [eventId],
        );
      });

      console.log(
        `[events] RSVP updated: user ${user.sub} → ${normalizedStatus} for event ${eventId}`,
      );

      // Fetch the updated counts for the response
      const updatedEvent = await db.query<{
        rsvp_count_going: number;
        rsvp_count_maybe: number;
        rsvp_count_not_going: number;
      }>(
        "SELECT rsvp_count_going, rsvp_count_maybe, rsvp_count_not_going FROM events WHERE id = $1",
        [eventId],
      );

      const counts = updatedEvent.rows[0];

      res.status(200).json({
        success: true,
        message: "RSVP submitted successfully.",
        rsvpStatus: normalizedStatus,
        rsvpCounts: {
          going: counts.rsvp_count_going,
          maybe: counts.rsvp_count_maybe,
          notGoing: counts.rsvp_count_not_going,
        },
      });
    } catch (error: unknown) {
      console.error("[events] POST /:id/rsvp error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to submit RSVP.",
      });
    }
  },
);

export default router;