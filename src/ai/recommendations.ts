/**
 * Local AI — deterministic feed-ranking algorithm.
 *
 * Produces a custom-sorted timeline vector based on:
 *   (User rank multiplier × 1.5)
 * + (Post category affinity matching score)
 * + (Time-decay penalty coefficient)
 *
 * Completely self-contained — no external ML runtime needed.
 */

// ─── Category affinity map ───────────────────────────────────────────────────
//
// Defines how strongly a given post category matches a user's interest area.
// Values range from 0 (no match) to 1.0 (perfect match).

export const CATEGORY_AFFINITY_MAP: Record<string, Record<string, number>> = {
  technology: {
    technology: 1.0,
    science: 0.8,
    education: 0.6,
    business: 0.5,
    entertainment: 0.3,
    lifestyle: 0.2,
    sports: 0.1,
    other: 0.15,
  },
  science: {
    science: 1.0,
    technology: 0.7,
    education: 0.7,
    health: 0.6,
    environment: 0.5,
    business: 0.3,
    lifestyle: 0.2,
    other: 0.15,
  },
  education: {
    education: 1.0,
    science: 0.7,
    technology: 0.5,
    business: 0.4,
    lifestyle: 0.3,
    entertainment: 0.2,
    other: 0.1,
  },
  business: {
    business: 1.0,
    technology: 0.6,
    finance: 0.8,
    education: 0.4,
    science: 0.3,
    lifestyle: 0.3,
    entertainment: 0.2,
    other: 0.1,
  },
  entertainment: {
    entertainment: 1.0,
    lifestyle: 0.6,
    sports: 0.5,
    music: 0.8,
    gaming: 0.7,
    technology: 0.2,
    other: 0.1,
  },
  lifestyle: {
    lifestyle: 1.0,
    health: 0.7,
    entertainment: 0.5,
    food: 0.6,
    travel: 0.7,
    fashion: 0.6,
    other: 0.1,
  },
  sports: {
    sports: 1.0,
    entertainment: 0.4,
    health: 0.5,
    lifestyle: 0.3,
    business: 0.2,
    other: 0.1,
  },
  health: {
    health: 1.0,
    lifestyle: 0.6,
    science: 0.6,
    food: 0.5,
    fitness: 0.8,
    other: 0.1,
  },
  gaming: {
    gaming: 1.0,
    entertainment: 0.7,
    technology: 0.6,
    lifestyle: 0.3,
    other: 0.1,
  },
  music: {
    music: 1.0,
    entertainment: 0.7,
    lifestyle: 0.4,
    technology: 0.3,
    other: 0.1,
  },
  other: {
    other: 0.5,
    technology: 0.2,
    entertainment: 0.2,
    lifestyle: 0.2,
    education: 0.2,
    science: 0.2,
    business: 0.2,
    sports: 0.2,
    health: 0.2,
    gaming: 0.2,
    music: 0.2,
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  mediaUrls: string[];
  mediaType: 'none' | 'image' | 'video' | 'carousel';
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  savedCount: number;
  isLiked: boolean;
  isSaved: boolean;
  collaborators: string[];
  tags: string[];
  mentions: string[];
  isSponsored: boolean;
  isSensitive: boolean;
  category?: string;          // optional — defaults to 'other'
  createdAt: number;          // timestamp ms
  updatedAt: number;
}

export interface UserProfile {
  /** 1–20 rank number that provides the multiplier base. */
  rankLevel: number;
  /** Primary interest category used for affinity lookups. */
  interestCategory?: string;
  /** Optional custom category-affinity overrides. */
  customAffinities?: Record<string, number>;
}

export interface RankingInput {
  /** The feed posts to rank. */
  posts: FeedPost[];
  /** The current user's profile context. */
  user: UserProfile;
}

export interface RankingScore {
  postId: string;
  score: number;
  components: {
    rankMultiplier: number;
    affinityScore: number;
    timeDecay: number;
  };
}

// ─── Constants ───────────────────────────────────────────────────────────────

/** Half-life in milliseconds for the time-decay penalty (24 hours). */
const TIME_DECAY_HALF_LIFE_MS = 86_400_000; // 24 hours

/** Rank multiplier coefficient as specified in the Phase 17 brief. */
const RANK_MULTIPLIER_COEFFICIENT = 1.5;

/**
 * The maximum penalty floor — time decay will never reduce a post below this
 * fraction of its raw base score.
 */
const MIN_TIME_DECAY_FACTOR = 0.05;

// ─── Scoring helpers ─────────────────────────────────────────────────────────

/**
 * Compute the rank-multiplier component.
 *
 * `(user rank level × 1.5)`
 */
function rankMultiplier(rankLevel: number): number {
  return Math.max(1, rankLevel) * RANK_MULTIPLIER_COEFFICIENT;
}

/**
 * Retrieve the category affinity matching score for a single post.
 *
 * Falls back to `other` when no category is set on the post.
 */
function categoryAffinityScore(
  userInterest: string,
  postCategory: string | undefined,
  customAffinities: Record<string, number> | undefined,
): number {
  const cat = postCategory ?? 'other';

  // Allow user-specific custom affinities to override the default map
  if (customAffinities && customAffinities[cat] !== undefined) {
    return customAffinities[cat];
  }

  const affinityMap = CATEGORY_AFFINITY_MAP[userInterest];
  if (!affinityMap) {
    // Unknown interest — use the 'other' row
    return CATEGORY_AFFINITY_MAP.other[cat] ?? 0;
  }

  return affinityMap[cat] ?? 0;
}

/**
 * Apply a time-decay penalty coefficient using an exponential half-life model.
 *
 * `decay = 2 ^ (-elapsed / halfLife)`
 *
 * More recent posts receive a coefficient near 1.0; older posts approach 0.
 */
function timeDecayCoefficient(createdAtMs: number, nowMs: number): number {
  const elapsed = Math.max(0, nowMs - createdAtMs);
  const exponent = -elapsed / TIME_DECAY_HALF_LIFE_MS;
  const decay = Math.pow(2, exponent);
  return Math.max(MIN_TIME_DECAY_FACTOR, decay);
}

/**
 * Compute the final ranking score for a single post.
 *
 * score = rankMultiplier + affinityScore + timeDecayCoefficient
 *
 * The three components are additive as described in the Phase 17 spec.
 */
function computePostScore(
  post: FeedPost,
  user: UserProfile,
  nowMs: number,
): RankingScore {
  const rank = rankMultiplier(user.rankLevel);
  const affinity = categoryAffinityScore(
    user.interestCategory ?? 'other',
    post.category,
    user.customAffinities,
  );
  const decay = timeDecayCoefficient(post.createdAt, nowMs);

  return {
    postId: post.id,
    score: rank + affinity + decay,
    components: {
      rankMultiplier: rank,
      affinityScore: affinity,
      timeDecay: decay,
    },
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Rank a collection of social feed posts using a deterministic local algorithm.
 *
 * Sorting is descending (highest score first), producing a timeline prioritised
 * by the user's rank level, category interest affinities, and post freshness.
 *
 * Two call signatures are accepted:
 *   1. `rankSocialFeed(posts, user)` — separate post array + user profile.
 *   2. `rankSocialFeed(input)`        — single `RankingInput` object.
 *
 * @returns A new array sorted by descending relevance score. Every element
 *          includes a `__rankScore` property with the score breakdown so
 *          consuming components can inspect or debug the result.
 */
export function rankSocialFeed(
  postsOrInput: FeedPost[] | RankingInput,
  userArg?: UserProfile,
): Array<FeedPost & { __rankScore: RankingScore }> {
  const posts: FeedPost[] = Array.isArray(postsOrInput)
    ? postsOrInput
    : postsOrInput.posts;

  const user: UserProfile = Array.isArray(postsOrInput)
    ? userArg!
    : postsOrInput.user;

  const nowMs = Date.now();

  // Score every post
  const scored = posts.map((post) => {
    const score = computePostScore(post, user, nowMs);
    return { ...post, __rankScore: score };
  });

  // Sort descending by total score
  scored.sort((a, b) => b.__rankScore.score - a.__rankScore.score);

  return scored;
}
