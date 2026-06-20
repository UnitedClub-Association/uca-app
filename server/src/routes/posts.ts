/**
 * UCA Universal App — Social Feed Posts Router
 *
 * Provides:
 *   GET    /api/posts         — Fetch paginated feed posts
 *   POST   /api/posts         — Create a new post (text + optional media)
 *   DELETE /api/posts/:id     — Soft-delete a post (owner only)
 *
 * Every route requires authentication via the `authenticate` middleware.
 * The authenticated user's identity is available on `req.user`.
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

/** A single post row as stored in the database. */
interface PostRow {
  id: string;
  user_id: string;
  caption: string | null;
  media_paths: string[];
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

/** A post returned to the client, enriched with the author's profile. */
interface PostResponse {
  id: string;
  userId: string;
  caption: string | null;
  mediaPaths: string[];
  createdAt: string;
  author: {
    displayName: string;
    avatarUrl: string | null;
  };
}

// ---------------------------------------------------------------------------
// GET / — Fetch paginated feed posts
// ---------------------------------------------------------------------------

/**
 * Query params:
 *   cursor  — ISO timestamp cursor for keyset pagination (optional)
 *   limit   — number of posts per page (default 20, max 50)
 *
 * Returns posts ordered by created_at DESC — newest first.
 * Only non-deleted posts are returned.
 */
interface FeedQuery {
  cursor?: string;
  limit?: string;
}

router.get(
  "/",
  authenticate,
  async (
    req: Request<unknown, unknown, unknown, FeedQuery>,
    res: Response,
  ): Promise<void> => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
      const cursor = req.query.cursor;

      // Keyset pagination — fetch posts older than the cursor timestamp
      const query = cursor
        ? `SELECT p.id, p.user_id, p.caption, p.media_paths, p.created_at,
                  u.email AS author_email
           FROM posts p
           JOIN users u ON u.id = p.user_id
           WHERE p.deleted_at IS NULL AND p.created_at < $1
           ORDER BY p.created_at DESC
           LIMIT $2`
        : `SELECT p.id, p.user_id, p.caption, p.media_paths, p.created_at,
                  u.email AS author_email
           FROM posts p
           JOIN users u ON u.id = p.user_id
           WHERE p.deleted_at IS NULL
           ORDER BY p.created_at DESC
           LIMIT $1`;

      const params = cursor ? [cursor, limit] : [limit];
      const result = await db.query<PostRow & { author_email: string }>(
        query,
        params,
      );

      const posts: PostResponse[] = result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        caption: row.caption,
        mediaPaths: row.media_paths,
        createdAt: row.created_at,
        author: {
          displayName: row.author_email.split("@")[0], // fallback display name from email
          avatarUrl: null, // avatar not yet stored in this schema version
        },
      }));

      // Determine the next cursor from the last returned post
      const nextCursor =
        posts.length === limit
          ? posts[posts.length - 1]?.createdAt
          : undefined;

      res.status(200).json({
        success: true,
        data: posts,
        nextCursor,
      });
    } catch (error: unknown) {
      console.error("[posts] GET / error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch feed posts.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST / — Create a new post
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   caption    — text caption for the post (optional)
 *   mediaPaths — array of uploaded media file paths (optional)
 *
 * Image/video upload is handled upstream; this endpoint expects
 * only the resulting storage paths.
 */
interface CreatePostRequest {
  caption?: string;
  mediaPaths?: string[];
}

router.post(
  "/",
  authenticate,
  async (
    req: Request<unknown, unknown, CreatePostRequest>,
    res: Response,
  ): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const { caption, mediaPaths } = req.body;

      // At least one of caption or media is required
      if (!caption && (!mediaPaths || mediaPaths.length === 0)) {
        res.status(400).json({
          success: false,
          message: "A post must contain a caption or at least one media item.",
        });
        return;
      }

      if (caption !== undefined && typeof caption !== "string") {
        res.status(400).json({
          success: false,
          message: "Caption must be a string.",
        });
        return;
      }

      const normalizedMedia: string[] = Array.isArray(mediaPaths)
        ? mediaPaths.filter((p): p is string => typeof p === "string")
        : [];

      const result = await db.query<PostRow>(
        `INSERT INTO posts (user_id, caption, media_paths)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, caption, media_paths, created_at, updated_at, deleted_at`,
        [user.sub, caption ?? null, normalizedMedia],
      );

      const post = result.rows[0];

      console.log(`[posts] Post created: ${post.id} by user ${user.sub}`);

      res.status(201).json({
        success: true,
        message: "Post created successfully.",
        post: {
          id: post.id,
          caption: post.caption,
          mediaPaths: post.media_paths,
          createdAt: post.created_at,
        },
      });
    } catch (error: unknown) {
      console.error("[posts] POST / error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create post.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// DELETE /:id — Soft-delete a post (owner only)
// ---------------------------------------------------------------------------

router.delete(
  "/:id",
  authenticate,
  async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const { id } = req.params;

      // Verify the post exists and belongs to the current user
      const existing = await db.query<PostRow>(
        "SELECT id, user_id FROM posts WHERE id = $1 AND deleted_at IS NULL",
        [id],
      );

      if (existing.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: "Post not found.",
        });
        return;
      }

      if (existing.rows[0].user_id !== user.sub) {
        res.status(403).json({
          success: false,
          message: "You can only delete your own posts.",
        });
        return;
      }

      await db.query(
        "UPDATE posts SET deleted_at = NOW() WHERE id = $1",
        [id],
      );

      console.log(`[posts] Post deleted: ${id} by user ${user.sub}`);

      res.status(200).json({
        success: true,
        message: "Post deleted successfully.",
      });
    } catch (error: unknown) {
      console.error("[posts] DELETE /:id error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete post.",
      });
    }
  },
);

export default router;