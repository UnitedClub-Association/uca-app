/**
 * UCA Universal App — Encrypted Chat Router
 *
 * Provides:
 *   GET    /api/chat/:conversationId  — Retrieve encrypted message history
 *   PUT    /api/chat/:conversationId/read  — Update read-receipt timestamps
 *
 * Messages are stored with their ciphertext payload; the server never
 * decrypts the content — only the sender and recipient hold the keys.
 *
 * Every route requires authentication via the `authenticate` middleware.
 */

import { Router, type Request, type Response } from "express";
import db from "../db.js";
import { authenticate } from "../middleware/auth.js";
import type { AuthPayload } from "../middleware/auth.js";

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const router = Router();

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A single encrypted message as stored in the database. */
interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  ciphertext: string;
  ephemeral_public_key: string | null;
  created_at: string;
}

/** Conversation participant record. */
interface ParticipantRow {
  user_id: string;
}

// ---------------------------------------------------------------------------
// GET /:conversationId — Fetch encrypted message history
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   cursor  — ISO timestamp cursor for keyset pagination (optional)
 *   limit   — number of messages per page (default 50, max 100)
 *
 * Returns messages ordered by created_at ASC (oldest first).
 * Only participants of the conversation may view the history.
 */
interface HistoryQuery {
  cursor?: string;
  limit?: string;
}

router.get(
  "/:conversationId",
  authenticate,
  async (
    req: Request<Record<string, string>, unknown, unknown, HistoryQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const conversationId = req.params.conversationId;
      const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
      const cursor = req.query.cursor;

      // --- 1. Verify the user is a participant of the conversation -----------
      const participantCheck = await db.query<ParticipantRow>(
        "SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 LIMIT 1",
        [conversationId, user.sub],
      );

      if (participantCheck.rows.length === 0) {
        res.status(403).json({
          success: false,
          message: "You are not a participant of this conversation.",
        });
        return;
      }

      // --- 2. Fetch paginated message history --------------------------------
      const query = cursor
        ? `SELECT id, conversation_id, sender_id, ciphertext, ephemeral_public_key, created_at
           FROM messages
           WHERE conversation_id = $1 AND created_at > $2
           ORDER BY created_at ASC
           LIMIT $3`
        : `SELECT id, conversation_id, sender_id, ciphertext, ephemeral_public_key, created_at
           FROM messages
           WHERE conversation_id = $1
           ORDER BY created_at ASC
           LIMIT $2`;

      const params = cursor
        ? [conversationId, cursor, limit]
        : [conversationId, limit];

      const result = await db.query<MessageRow>(query, params);

      const messages = result.rows.map((row) => ({
        id: row.id,
        conversationId: row.conversation_id,
        senderId: row.sender_id,
        ciphertext: row.ciphertext,
        ephemeralPublicKey: row.ephemeral_public_key,
        createdAt: row.created_at,
      }));

      // Next cursor = timestamp of the last message returned
      const nextCursor =
        messages.length === limit
          ? messages[messages.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: messages,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[chat] GET /:conversationId error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch message history.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// PUT /:conversationId/read — Update read-receipt timestamps
// ---------------------------------------------------------------------------

/**
 * Marks all unread messages in the conversation as read by the current user
 * by updating (or inserting) the `read_receipts` table with the current
 * timestamp.
 */

router.put(
  "/:conversationId/read",
  authenticate,
  async (
    req: Request<Record<string, string>>,
    res: Response,
  ): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const conversationId = req.params.conversationId;

      // --- 1. Verify the user is a participant -------------------------------
      const participantCheck = await db.query<ParticipantRow>(
        "SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 LIMIT 1",
        [conversationId, user.sub],
      );

      if (participantCheck.rows.length === 0) {
        res.status(403).json({
          success: false,
          message: "You are not a participant of this conversation.",
        });
        return;
      }

      // --- 2. Upsert the read receipt ----------------------------------------
      // Using ON CONFLICT to handle both insert (first read) and update
      // (subsequent reads updating the last_read_at timestamp).
      await db.query(
        `INSERT INTO read_receipts (user_id, conversation_id, last_read_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (user_id, conversation_id)
         DO UPDATE SET last_read_at = NOW()`,
        [user.sub, conversationId],
      );

      console.log(
        `[chat] Read receipt updated for user ${user.sub} in conversation ${conversationId}.`,
      );

      res.status(200).json({
        success: true,
        message: "Read receipt updated.",
      });
    } catch (error: unknown) {
      console.error("[chat] PUT /:conversationId/read error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update read receipt.",
      });
    }
  },
);

export default router;