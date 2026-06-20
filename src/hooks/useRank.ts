/**
 * useRank — custom React hook for engagement-action tracking.
 *
 * Exposes binding functions that automatically award rank points and fire
 * haptic vibration feedback (via the mobile platform bridge) when a user
 * performs an identifiable engagement action.
 */

import { useCallback } from 'react';
import { useRankStore, type EngagementCounts } from '../store/rankStore';
import { mobileImpact } from '../platforms/mobile';

// ─── Action-to-point mapping ─────────────────────────────────────────────────
//
// Maps a user-facing action string to the corresponding engagement counter
// field that should be incremented, and the number of base points awarded.

interface ActionMapEntry {
  /** The key on `EngagementCounts` to increment. */
  counterKey: keyof EngagementCounts;
  /** Number of base points awarded (before boost multiplier). */
  basePoints: number;
  /** Haptic impact style to fire. */
  hapticStyle: 'light' | 'medium' | 'heavy';
}

const ENGAGEMENT_ACTION_MAP: Record<string, ActionMapEntry> = {
  'post:create': {
    counterKey: 'postsCreated',
    basePoints: 10,
    hapticStyle: 'medium',
  },
  'post:like': {
    counterKey: 'likesGiven',
    basePoints: 1,
    hapticStyle: 'light',
  },
  'post:unlike': {
    counterKey: 'likesGiven',
    basePoints: -1,
    hapticStyle: 'light',
  },
  'post:comment': {
    counterKey: 'commentsWritten',
    basePoints: 3,
    hapticStyle: 'light',
  },
  'post:share': {
    counterKey: 'shares',
    basePoints: 4,
    hapticStyle: 'medium',
  },
  'post:save': {
    counterKey: 'savedByOthers',
    basePoints: 3,
    hapticStyle: 'light',
  },
  'like:received': {
    counterKey: 'likesReceived',
    basePoints: 2,
    hapticStyle: 'light',
  },
  'follow:gained': {
    counterKey: 'followersGained',
    basePoints: 5,
    hapticStyle: 'medium',
  },
  'event:rsvp': {
    counterKey: 'eventsRSVPed',
    basePoints: 8,
    hapticStyle: 'medium',
  },
  'event:host': {
    counterKey: 'eventsHosted',
    basePoints: 25,
    hapticStyle: 'heavy',
  },
  'login:streak': {
    counterKey: 'loginStreakDays',
    basePoints: 2,
    hapticStyle: 'light',
  },
};

// ─── Fallback for unmapped action types ──────────────────────────────────────

const FALLBACK_ACTION: ActionMapEntry = {
  counterKey: 'postsCreated',
  basePoints: 1,
  hapticStyle: 'light',
};

// ─── Hook ────────────────────────────────────────────────────────────────────

export interface UseRankReturn {
  /**
   * Fire an engagement action: awards the appropriate points to the rank store
   * and triggers a haptic vibration.
   *
   * @param actionType - A string key identifying the action (e.g. `'post:like'`).
   *                     Unknown action types award 1 point as a fallback.
   */
  triggerEngagementAction: (actionType: string) => void;

  /**
   * Read the current rank state from the store.
   * Exposes the same fields as `useRankStore` for convenience.
   */
  currentRank: number;
  currentPoints: number;
  pointsToNextRank: number;
  progressPercent: number;
  rankCategory: import('../store/rankStore').RankCategory;
  membershipTierId: import('../store/rankStore').MembershipTierId;
  engagement: EngagementCounts;
  boostActive: boolean;
  boostMultiplier: number;
}

/**
 * Custom React hook that binds rank-store actions and haptic feedback together.
 *
 * @example
 * ```tsx
 * const { triggerEngagementAction, currentRank } = useRank();
 *
 * const handleLike = () => {
 *   triggerEngagementAction('post:like');
 * };
 * ```
 */
export function useRank(): UseRankReturn {
  const rankStore = useRankStore();

  const triggerEngagementAction = useCallback(
    (actionType: string) => {
      const entry = ENGAGEMENT_ACTION_MAP[actionType] ?? FALLBACK_ACTION;

      // 1. Persist the engagement increment to the rank store.
      //    The store applies boost multipliers automatically via setEngagement.
      const increment: Partial<EngagementCounts> = {};
      if (entry.counterKey === 'likesGiven' && entry.basePoints < 0) {
        // Handle decrement actions (e.g. unliking)
        increment[entry.counterKey] = Math.max(
          0,
          rankStore.engagement[entry.counterKey] + entry.basePoints,
        );
      } else {
        increment[entry.counterKey] =
          rankStore.engagement[entry.counterKey] + entry.basePoints;
      }
      rankStore.setEngagement(increment);

      // 2. Fire haptic feedback (fire-and-forget).
      mobileImpact(entry.hapticStyle);
    },
    [rankStore],
  );

  return {
    triggerEngagementAction,
    currentRank: rankStore.currentRank,
    currentPoints: rankStore.currentPoints,
    pointsToNextRank: rankStore.pointsToNextRank,
    progressPercent: rankStore.progressPercent,
    rankCategory: rankStore.category,
    membershipTierId: rankStore.membershipTierId,
    engagement: rankStore.engagement,
    boostActive: rankStore.boost.isActive,
    boostMultiplier: rankStore.boost.multiplier,
  };
}