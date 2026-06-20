/**
 * UCA Universal App — Superadmin & Admin Management Router
 *
 * Provides:
 *   GET    /api/admin/flagged-content      — List all flagged content items
 *   GET    /api/admin/report-queue          — Fetch the pending report resolution queue
 *   POST   /api/admin/report-queue/:id/process — Process (dismiss or action) a single report
 *   GET    /api/admin/club-registrations    — Fetch pending club registration requests
 *   POST   /api/admin/club-registrations/:id/approve — Approve a pending club registration
 *   POST   /api/admin/club-registrations/:id/reject  — Reject a pending club registration
 *   POST   /api/admin/users/:id/restrict    — Apply 'mute' or 'ban' restriction to a user
 *
 * All routes are guarded by authenticate + authorize("admin") so that only
 * admin or superadmin roles may access them.
 */

import { Router, type Request, type Response } from "express";
import db from "../db.js";
import { authenticate, authorize } from "../middleware/auth.js";
import type { AuthPayload } from "../middleware/auth.js";

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const router = Router();

// ---- All routes require authentication + admin role -----------------------
router.use(authenticate, authorize("admin"));

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A single flagged content item. */
interface FlaggedContentRow {
  id: string;
  content_type: string;
  content_id: string;
  flagged_by: string;
  reason: string;
  status: "pending" | "dismissed" | "actioned";
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
}

/** A flagged content item returned to the client. */
interface FlaggedContentResponse {
  id: string;
  contentType: string;
  contentId: string;
  flaggedBy: string;
  reason: string;
  status: "pending" | "dismissed" | "actioned";
  createdAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
}

/** A report queue item. */
interface ReportQueueRow {
  id: string;
  flag_id: string;
  reporter_id: string;
  content_type: string;
  content_id: string;
  reason: string;
  status: "pending" | "in_review" | "resolved";
  created_at: string;
  reviewed_by: string | null;
  resolution_notes: string | null;
}

/** A report queue item returned to the client. */
interface ReportQueueResponse {
  id: string;
  flagId: string;
  reporterId: string;
  contentType: string;
  contentId: string;
  reason: string;
  status: "pending" | "in_review" | "resolved";
  createdAt: string;
  reviewedBy: string | null;
  resolutionNotes: string | null;
}

/** A pending club registration row. */
interface ClubRegistrationRow {
  id: string;
  club_name: string;
  description: string | null;
  requested_by: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

/** A club registration returned to the client. */
interface ClubRegistrationResponse {
  id: string;
  clubName: string;
  description: string | null;
  requestedBy: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

/** A user row returned after restriction update. */
interface UserRow {
  id: string;
  email: string;
  role: string;
  restriction: "none" | "muted" | "banned" | null;
  restricted_at: string | null;
  restricted_by: string | null;
  restriction_reason: string | null;
}

/** A user response after restriction. */
interface UserRestrictionResponse {
  id: string;
  email: string;
  role: string;
  restriction: "none" | "muted" | "banned" | null;
  restrictedAt: string | null;
  restrictedBy: string | null;
  restrictionReason: string | null;
}

/** Allowed restriction types. */
type RestrictionType = "mute" | "ban";

// ---------------------------------------------------------------------------
// GET /flagged-content — List all flagged content items
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   status — filter by "pending" | "dismissed" | "actioned" (optional)
 *   limit  — number of items per page (default 20, max 100)
 *   cursor — ISO timestamp cursor for keyset pagination (optional)
 */
interface FlaggedContentQuery {
  status?: "pending" | "dismissed" | "actioned";
  limit?: string;
  cursor?: string;
}

router.get(
  "/flagged-content",
  async (
    req: Request<unknown, unknown, unknown, FlaggedContentQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
      const cursor = req.query.cursor;
      const statusFilter = req.query.status;

      // Build dynamic WHERE clause
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (cursor) {
        params.push(cursor);
        conditions.push(`fc.created_at < $${params.length}`);
      }

      if (statusFilter && ["pending", "dismissed", "actioned"].includes(statusFilter)) {
        params.push(statusFilter);
        conditions.push(`fc.status = $${params.length}`);
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      params.push(limit);

      const query = `
        SELECT id, content_type, content_id, flagged_by, reason,
               status, created_at, resolved_at, resolved_by
        FROM flagged_content fc
        ${whereClause}
        ORDER BY fc.created_at DESC
        LIMIT $${conditions.length > 0 ? params.length : 1}
      `;

      const result = await db.query<FlaggedContentRow>(query, params);

      const items: FlaggedContentResponse[] = result.rows.map((row) => ({
        id: row.id,
        contentType: row.content_type,
        contentId: row.content_id,
        flaggedBy: row.flagged_by,
        reason: row.reason,
        status: row.status,
        createdAt: row.created_at,
        resolvedAt: row.resolved_at,
        resolvedBy: row.resolved_by,
      }));

      // Determine next cursor
      const nextCursor =
        items.length === limit
          ? items[items.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: items,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[admin] GET /flagged-content error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch flagged content.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// GET /report-queue — Fetch the pending report resolution queue
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   status — filter by "pending" | "in_review" | "resolved" (optional, default "pending")
 *   limit  — number of items per page (default 20, max 100)
 *   cursor — ISO timestamp cursor for keyset pagination (optional)
 */
interface ReportQueueQuery {
  status?: "pending" | "in_review" | "resolved";
  limit?: string;
  cursor?: string;
}

router.get(
  "/report-queue",
  async (
    req: Request<unknown, unknown, unknown, ReportQueueQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
      const cursor = req.query.cursor;
      const statusFilter = req.query.status ?? "pending";

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (cursor) {
        params.push(cursor);
        conditions.push(`rq.created_at < $${params.length}`);
      }

      params.push(statusFilter);
      conditions.push(`rq.status = $${params.length}`);

      const whereClause = `WHERE ${conditions.join(" AND ")}`;
      params.push(limit);

      const query = `
        SELECT id, flag_id, reporter_id, content_type, content_id,
               reason, status, created_at, reviewed_by, resolution_notes
        FROM report_queue rq
        ${whereClause}
        ORDER BY rq.created_at ASC
        LIMIT $${params.length}
      `;

      const result = await db.query<ReportQueueRow>(query, params);

      const items: ReportQueueResponse[] = result.rows.map((row) => ({
        id: row.id,
        flagId: row.flag_id,
        reporterId: row.reporter_id,
        contentType: row.content_type,
        contentId: row.content_id,
        reason: row.reason,
        status: row.status,
        createdAt: row.created_at,
        reviewedBy: row.reviewed_by,
        resolutionNotes: row.resolution_notes,
      }));

      const nextCursor =
        items.length === limit
          ? items[items.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: items,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[admin] GET /report-queue error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch report queue.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /report-queue/:id/process — Process a single report
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   action  — "dismiss" | "actioned"
 *   notes   — optional resolution notes
 */
interface ProcessReportRequest {
  action: "dismiss" | "actioned";
  notes?: string;
}

router.post(
  "/report-queue/:id/process",
  async (
    req: Request<{ id: string }, unknown, ProcessReportRequest>,
    res: Response,
  ): Promise<void> => {
    try {
      const admin = req.user as AuthPayload;
      const reportId = req.params.id;
      const { action, notes } = req.body;

      // --- Validate action ---------------------------------------------------
      if (!action || !["dismiss", "actioned"].includes(action)) {
        res.status(400).json({
          success: false,
          message: "action must be either 'dismiss' or 'actioned'.",
        });
        return;
      }

      if (notes !== undefined && typeof notes !== "string") {
        res.status(400).json({
          success: false,
          message: "notes must be a string if provided.",
        });
        return;
      }

      // --- Process inside a transaction --------------------------------------
      await db.transaction(async (client) => {
        // Fetch the report queue item
        const reportResult = await client.query<ReportQueueRow>(
          "SELECT id, flag_id, status FROM report_queue WHERE id = $1",
          [reportId],
        );

        if (reportResult.rows.length === 0) {
          throw new Error("REPORT_NOT_FOUND");
        }

        const report = reportResult.rows[0];

        if (report.status === "resolved") {
          throw new Error("REPORT_ALREADY_RESOLVED");
        }

        // Map the action to the flag content and report queue statuses
        const flagAction = action === "dismiss" ? "dismissed" : "actioned";

        // Update the report queue item
        await client.query(
          `UPDATE report_queue
           SET status = 'resolved', reviewed_by = $1, resolution_notes = $2, updated_at = NOW()
           WHERE id = $3`,
          [admin.sub, notes?.trim() ?? null, reportId],
        );

        // Update the original flagged content record
        await client.query(
          `UPDATE flagged_content
           SET status = $1, resolved_at = NOW(), resolved_by = $2
           WHERE id = $3`,
          [flagAction, admin.sub, report.flag_id],
        );
      });

      console.log(
        `[admin] Report ${reportId} processed: ${action} by admin ${admin.sub}`,
      );

      res.status(200).json({
        success: true,
        message: `Report ${action === "dismiss" ? "dismissed" : "actioned"} successfully.`,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "REPORT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Report not found.",
        });
        return;
      }
      if (error instanceof Error && error.message === "REPORT_ALREADY_RESOLVED") {
        res.status(409).json({
          success: false,
          message: "Report has already been resolved.",
        });
        return;
      }
      console.error("[admin] POST /report-queue/:id/process error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to process report.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// GET /club-registrations — Fetch pending club registration requests
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   status — filter by "pending" | "approved" | "rejected" (optional, default "pending")
 *   limit  — number of items per page (default 20, max 100)
 *   cursor — ISO timestamp cursor for keyset pagination (optional)
 */
interface ClubRegistrationQuery {
  status?: "pending" | "approved" | "rejected";
  limit?: string;
  cursor?: string;
}

router.get(
  "/club-registrations",
  async (
    req: Request<unknown, unknown, unknown, ClubRegistrationQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
      const cursor = req.query.cursor;
      const statusFilter = req.query.status ?? "pending";

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (cursor) {
        params.push(cursor);
        conditions.push(`cr.created_at < $${params.length}`);
      }

      params.push(statusFilter);
      conditions.push(`cr.status = $${params.length}`);

      const whereClause = `WHERE ${conditions.join(" AND ")}`;
      params.push(limit);

      const query = `
        SELECT id, club_name, description, requested_by, status,
               created_at, reviewed_by, reviewed_at
        FROM club_registrations cr
        ${whereClause}
        ORDER BY cr.created_at DESC
        LIMIT $${params.length}
      `;

      const result = await db.query<ClubRegistrationRow>(query, params);

      const registrations: ClubRegistrationResponse[] = result.rows.map(
        (row) => ({
          id: row.id,
          clubName: row.club_name,
          description: row.description,
          requestedBy: row.requested_by,
          status: row.status,
          createdAt: row.created_at,
          reviewedBy: row.reviewed_by,
          reviewedAt: row.reviewed_at,
        }),
      );

      const nextCursor =
        registrations.length === limit
          ? registrations[registrations.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: registrations,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[admin] GET /club-registrations error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch club registrations.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /club-registrations/:id/approve — Approve a pending club registration
// ---------------------------------------------------------------------------

interface ApproveRejectParams {
  id: string;
}

router.post(
  "/club-registrations/:id/approve",
  async (
    req: Request<ApproveRejectParams>,
    res: Response,
  ): Promise<void> => {
    try {
      const admin = req.user as AuthPayload;
      const registrationId = req.params.id;

      await db.transaction(async (client) => {
        // Verify the registration exists and is still pending
        const regResult = await client.query<ClubRegistrationRow>(
          "SELECT id, status FROM club_registrations WHERE id = $1",
          [registrationId],
        );

        if (regResult.rows.length === 0) {
          throw new Error("REGISTRATION_NOT_FOUND");
        }

        if (regResult.rows[0].status !== "pending") {
          throw new Error("REGISTRATION_ALREADY_PROCESSED");
        }

        // Approve the registration
        await client.query(
          `UPDATE club_registrations
           SET status = 'approved', reviewed_by = $1, reviewed_at = NOW()
           WHERE id = $2`,
          [admin.sub, registrationId],
        );

        // TODO: Optionally create the club record in a `clubs` table here.
        // For now the club_registrations table serves as the source of truth.
      });

      console.log(
        `[admin] Club registration ${registrationId} approved by admin ${admin.sub}`,
      );

      res.status(200).json({
        success: true,
        message: "Club registration approved successfully.",
      });
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        (error.message === "REGISTRATION_NOT_FOUND" ||
          error.message === "REGISTRATION_ALREADY_PROCESSED")
      ) {
        const status =
          error.message === "REGISTRATION_NOT_FOUND" ? 404 : 409;
        res.status(status).json({
          success: false,
          message:
            error.message === "REGISTRATION_NOT_FOUND"
              ? "Club registration not found."
              : "Club registration has already been processed.",
        });
        return;
      }
      console.error(
        "[admin] POST /club-registrations/:id/approve error:",
        error,
      );
      res.status(500).json({
        success: false,
        message: "Failed to approve club registration.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /club-registrations/:id/reject — Reject a pending club registration
// ---------------------------------------------------------------------------

router.post(
  "/club-registrations/:id/reject",
  async (
    req: Request<ApproveRejectParams>,
    res: Response,
  ): Promise<void> => {
    try {
      const admin = req.user as AuthPayload;
      const registrationId = req.params.id;

      await db.transaction(async (client) => {
        const regResult = await client.query<ClubRegistrationRow>(
          "SELECT id, status FROM club_registrations WHERE id = $1",
          [registrationId],
        );

        if (regResult.rows.length === 0) {
          throw new Error("REGISTRATION_NOT_FOUND");
        }

        if (regResult.rows[0].status !== "pending") {
          throw new Error("REGISTRATION_ALREADY_PROCESSED");
        }

        await client.query(
          `UPDATE club_registrations
           SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW()
           WHERE id = $2`,
          [admin.sub, registrationId],
        );
      });

      console.log(
        `[admin] Club registration ${registrationId} rejected by admin ${admin.sub}`,
      );

      res.status(200).json({
        success: true,
        message: "Club registration rejected.",
      });
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        (error.message === "REGISTRATION_NOT_FOUND" ||
          error.message === "REGISTRATION_ALREADY_PROCESSED")
      ) {
        const status =
          error.message === "REGISTRATION_NOT_FOUND" ? 404 : 409;
        res.status(status).json({
          success: false,
          message:
            error.message === "REGISTRATION_NOT_FOUND"
              ? "Club registration not found."
              : "Club registration has already been processed.",
        });
        return;
      }
      console.error(
        "[admin] POST /club-registrations/:id/reject error:",
        error,
      );
      res.status(500).json({
        success: false,
        message: "Failed to reject club registration.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /users/:id/restrict — Apply 'mute' or 'ban' restriction to a user
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   action — "mute" | "ban" — the restriction type to apply
 *   reason — optional description of why the restriction is being applied
 */
interface RestrictUserRequest {
  action: RestrictionType;
  reason?: string;
}

router.post(
  "/users/:id/restrict",
  async (
    req: Request<{ id: string }, unknown, RestrictUserRequest>,
    res: Response,
  ): Promise<void> => {
    try {
      const admin = req.user as AuthPayload;
      const targetUserId = req.params.id;
      const { action, reason } = req.body;

      // --- Validate action ---------------------------------------------------
      if (!action || !["mute", "ban"].includes(action)) {
        res.status(400).json({
          success: false,
          message: "action must be either 'mute' or 'ban'.",
        });
        return;
      }

      if (reason !== undefined && typeof reason !== "string") {
        res.status(400).json({
          success: false,
          message: "reason must be a string if provided.",
        });
        return;
      }

      // Prevent an admin from restricting themselves
      if (targetUserId === admin.sub) {
        res.status(400).json({
          success: false,
          message: "You cannot restrict your own account.",
        });
        return;
      }

      // --- Update the user's restriction fields within a transaction ----------
      await db.transaction(async (client) => {
        // Verify the target user exists
        const userResult = await client.query<UserRow>(
          "SELECT id, email, role, restriction FROM users WHERE id = $1",
          [targetUserId],
        );

        if (userResult.rows.length === 0) {
          throw new Error("USER_NOT_FOUND");
        }

        const targetUser = userResult.rows[0];

        // Prevent restricting a superadmin from a lower-level admin
        if (targetUser.role === "superadmin") {
          throw new Error("CANNOT_RESTRICT_SUPERADMIN");
        }

        // Normalize the restriction value for storage
        const restrictionValue = action === "mute" ? "muted" : "banned";

        // If the user is already restricted, allow overwriting
        // (e.g., upgrading from mute to ban)
        await client.query(
          `UPDATE users
           SET
             restriction       = $1,
             restricted_at     = NOW(),
             restricted_by     = $2,
             restriction_reason = $3
           WHERE id = $4`,
          [restrictionValue, admin.sub, reason?.trim() ?? null, targetUserId],
        );
      });

      console.log(
        `[admin] User ${targetUserId} restricted: ${action} by admin ${admin.sub}`,
      );

      // Fetch the updated user record to return
      const updatedUser = await db.query<UserRow>(
        `SELECT id, email, role, restriction, restricted_at, restricted_by, restriction_reason
         FROM users WHERE id = $1`,
        [targetUserId],
      );

      const user = updatedUser.rows[0];

      const response: UserRestrictionResponse = {
        id: user.id,
        email: user.email,
        role: user.role,
        restriction: user.restriction,
        restrictedAt: user.restricted_at,
        restrictedBy: user.restricted_by,
        restrictionReason: user.restriction_reason,
      };

      res.status(200).json({
        success: true,
        message: `User ${action === "mute" ? "muted" : "banned"} successfully.`,
        user: response,
      });
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message === "USER_NOT_FOUND") {
          res.status(404).json({
            success: false,
            message: "User not found.",
          });
          return;
        }
        if (error.message === "CANNOT_RESTRICT_SUPERADMIN") {
          res.status(403).json({
            success: false,
            message: "Superadmin users cannot be restricted.",
          });
          return;
        }
      }
      console.error("[admin] POST /users/:id/restrict error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to restrict user.",
      });
    }
  },
);

export default router;