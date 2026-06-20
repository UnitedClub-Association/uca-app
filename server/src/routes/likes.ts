/**
 * UCA Universal App — Likes Router
 *
 * Provides:
 *   POST   /api/likes/:postId   — Like a post (awards engagement points to the post author)
 *   DELETE /api/likes/:postId   — Unlike a post (no point reversal)
 *
 * When a user likes a post, this handler also updates the post author's
 * engagement totals inside the `profiles` database table via a direct
 * SQL calculation query.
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
// Constants
// ---------------------------------------------------------------------------

/** Points awarded to the post author when their post receives a like. */
const LIKE_POINTS = 1;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Minimal post information for ownership lookup. */
interface PostOwnerRow {
  id: string;
  user_id: string;
}

/** Existing like row — used to prevent duplicate likes. */
interface LikeRow {
  id: string;
  user_id: string;
  post_id: string;
}

/** Profile row returned after the engagement update. */
interface ProfileRow {
  id: string;
  user_id: string;
  engagement_points: number;
  total_likes_received: number;
}

// ---------------------------------------------------------------------------
// POST /:postId — Like a post
// ---------------------------------------------------------------------------

/**
 * Steps:
 *   1. Verify the target post exists and is not deleted.
 *   2. Check if the user already liked this post (idempotency guard).
 *   3. Insert a new like record.
 *   4. Update the post author's profile engagement totals:
 *        - Increment `total_likes_received` by 1
 *        - Increment `engagement_points` by LIKE_POINTS (1 per like)
 *      Uses a single atomic UPDATE with subquery.
 *   5. Return success with updated engagement stats.
 */
router.post(
  "/:postId",
  authenticate,
  async (req: Request<{ postId: string }>, res: Response): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const { postId } = req.params;

      // --- 1. Verify the post exists -----------------------------------------
      const postResult = await db.query<PostOwnerRow>(
        "SELECT id, user_id FROM posts WHERE id = $1 AND deleted_at IS NULL",
        [postId],
      );

      if (postResult.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: "Post not found.",
        });
        return;
      }

      const postOwnerId = postResult.rows[0].user_id;

      // Prevent self-liking if desired (optional business rule)
      if (postOwnerId === user.sub) {
        res.status(400).json({
          success: false,
          message: "You cannot like your own post.",
        });
        return;
      }

      // --- 2. Idempotency guard — check for existing like --------------------
      const existingLike = await db.query<LikeRow>(
        "SELECT id FROM likes WHERE user_id = $1 AND post_id = $2 LIMIT 1",
        [user.sub, postId],
      );

      if (existingLike.rows.length > 0) {
        res.status(409).json({
          success: false,
          message: "You have already liked this post.",
        });
        return;
      }

      // --- 3. Insert the like record -----------------------------------------
      await db.query(
        "INSERT INTO likes (user_id, post_id) VALUES ($1, $2)",
        [user.sub, postId],
      );

      // --- 4. Award points & update engagement totals on the author's profile -
      const profileResult = await db.query<ProfileRow>(
        `UPDATE profiles
         SET
           total_likes_received = total_likes_received + 1,
           engagement_points   = engagement_points + $1
         WHERE user_id = $2
         RETURNING id, user_id, engagement_points, total_likes_received`,
        [LIKE_POINTS, postOwnerId],
      );

      const updatedProfile = profileResult.rows[0];

      console.log(
        `[likes] User ${user.sub} liked post ${postId}. ` +
        `Author ${postOwnerId} now has ${updatedProfile.total_likes_received} likes ` +
        `and ${updatedProfile.engagement_points} engagement points.`,
      );

      res.status(200).json({
        success: true,
        message: "Post liked successfully.",
        engagement: {
          totalLikesReceived: updatedProfile.total_likes_received,
          engagementPoints: updatedProfile.engagement_points,
        },
      });
    } catch (error: unknown) {
      console.error("[likes] POST /:postId error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to like post.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// DELETE /:postId — Unlike a post
// ---------------------------------------------------------------------------

/**
 * Steps:
 *   1. Verify the like exists.
 *   2. Delete the like record.
 *   3. Return success (no point reversal on unlike).
 */
router.delete(
  "/:postId",
  authenticate,
  async (req: Request<{ postId: string }>, res: Response): Promise<void> => {
    try {
      const user = req.user as AuthPayload;
      const { postId } = req.params;

      // --- 1. Verify the like exists -----------------------------------------
      const existingLike = await db.query<LikeRow>(
        "SELECT id FROM likes WHERE user_id = $1 AND post_id = $2 LIMIT 1",
        [user.sub, postId],
      );

      if (existingLike.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: "You have not liked this post.",
        });
        return;
      }

      // --- 2. Delete the like record -----------------------------------------
      await db.query(
        "DELETE FROM likes WHERE user_id = $1 AND post_id = $2",
        [user.sub, postId],
      );

      console.log(`[likes] User ${user.sub} unliked post ${postId}.`);

      res.status(200).json({
        success: true,
        message: "Post unliked successfully.",
      });
    } catch (error: unknown) {
      console.error("[likes] DELETE /:postId error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to unlike post.",
      });
    }
  },
);

export default router;