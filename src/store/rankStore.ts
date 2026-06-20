import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Rank Categories ─────────────────────────────────────────────────────────

export type RankCategory = 'individual' | 'club' | 'company';

// ─── Rank Names (20 per category) ────────────────────────────────────────────

export const RANK_NAMES: Record<RankCategory, string[]> = {
  individual: [
    'Newcomer',        // 1
    'Observer',        // 2
    'Learner',         // 3
    'Contributor',     // 4
    'Active Member',   // 5
    'Regular',         // 6
    'Enthusiast',      // 7
    'Advocate',        // 8
    'Supporter',       // 9
    'Loyalist',        // 10
    'Community Pillar',// 11
    'Leader',          // 12
    'Mentor',          // 13
    'Ambassador',      // 14
    'Trailblazer',     // 15
    'Visionary',       // 16
    'Icon',            // 17
    'Legend',          // 18
    'Mythic',          // 19
    'UCA Eternal',     // 20
  ],
  club: [
    'New Chapter',     // 1
    'Aspiring',        // 2
    'Emerging',        // 3
    'Growing',         // 4
    'Developing',      // 5
    'Established',     // 6
    'Notable',         // 7
    'Prominent',       // 8
    'Respected',       // 9
    'Influential',     // 10
    'Major',           // 11
    'Premier',         // 12
    'Flagship',        // 13
    'Elite',           // 14
    'Legendary',       // 15
    'Dominant',        // 16
    'Unstoppable',     // 17
    'Immortal',        // 18
    'Transcendent',    // 19
    'UCA Eternal',     // 20
  ],
  company: [
    'New Partner',     // 1
    'Curious',         // 2
    'Interested',      // 3
    'Supportive',      // 4
    'Collaborator',    // 5
    'Contributor',     // 6
    'Investor',        // 7
    'Benefactor',      // 8
    'Patron',          // 9
    'Advocate',        // 10
    'Champion',        // 11
    'Strategic',       // 12
    'Executive',       // 13
    'Diamond',         // 14
    'Platinum',        // 15
    'Titan',           // 16
    'Royal',           // 17
    'Imperial',        // 18
    'Mythic',          // 19
    'UCA Eternal',     // 20
  ],
};

// ─── Rank thresholds (points needed to reach each rank level) ────────────────

export const RANK_THRESHOLDS: number[] = [
  0,       // Rank 1
  50,      // Rank 2
  150,     // Rank 3
  350,     // Rank 4
  700,     // Rank 5
  1200,    // Rank 6
  2000,    // Rank 7
  3200,    // Rank 8
  5000,    // Rank 9
  7500,    // Rank 10
  11000,   // Rank 11
  16000,   // Rank 12
  22000,   // Rank 13
  30000,   // Rank 14
  40000,   // Rank 15
  55000,   // Rank 16
  75000,   // Rank 17
  100000,  // Rank 18
  150000,  // Rank 19
  250000,  // Rank 20
];

// ─── Membership Tiers ────────────────────────────────────────────────────────

export type MembershipTierId = 1 | 2 | 3 | 4 | 5;

export interface MembershipTierInfo {
  id: MembershipTierId;
  name: string;
  priceMonthly: number;
  priceWeekly: number | null;
  priceYearly: number | null;
  minAchievementPoints: number;
  givenBy: 'auto' | 'admin' | 'superadmin';
}

export const TIER_DEFINITIONS: Record<MembershipTierId, MembershipTierInfo> = {
  1: {
    id: 1,
    name: 'Free',
    priceMonthly: 0,
    priceWeekly: null,
    priceYearly: null,
    minAchievementPoints: 0,
    givenBy: 'auto',
  },
  2: {
    id: 2,
    name: 'Silver',
    priceMonthly: 3,
    priceWeekly: 1,
    priceYearly: 30,
    minAchievementPoints: 100,
    givenBy: 'admin',
  },
  3: {
    id: 3,
    name: 'Gold',
    priceMonthly: 7,
    priceWeekly: 2,
    priceYearly: 70,
    minAchievementPoints: 500,
    givenBy: 'admin',
  },
  4: {
    id: 4,
    name: 'Platinum',
    priceMonthly: 15,
    priceWeekly: 4,
    priceYearly: 150,
    minAchievementPoints: 2500,
    givenBy: 'superadmin',
  },
  5: {
    id: 5,
    name: 'Diamond',
    priceMonthly: 30,
    priceWeekly: 8,
    priceYearly: 300,
    minAchievementPoints: 10000,
    givenBy: 'superadmin',
  },
};

// ─── Engagement activity types for point calculation ────────────────────────

export interface EngagementCounts {
  postsCreated: number;
  commentsWritten: number;
  likesGiven: number;
  likesReceived: number;
  followersGained: number;
  eventsRSVPed: number;
  eventsHosted: number;
  loginStreakDays: number;
  shares: number;
  savedByOthers: number;
}

// ─── Boost state ────────────────────────────────────────────────────────────

export interface RankBoost {
  isActive: boolean;
  multiplier: number; // e.g. 2.0 = double points
  expiresAt: string | null; // ISO date string
}

// ─── RankState interface ─────────────────────────────────────────────────────

export interface RankState {
  // ─── Current rank progression ───
  category: RankCategory;
  currentRank: number;         // 1-20
  currentPoints: number;
  pointsToNextRank: number;    // computed helper (cached)
  progressPercent: number;     // 0-100 (computed helper, cached)

  // ─── Engagement counters ───
  engagement: EngagementCounts;

  // ─── Boost ───
  boost: RankBoost;

  // ─── Membership tier state ───
  membershipTierId: MembershipTierId;
  tierExpiresAt: string | null;
  tierAchievementPoints: number;

  // ─── Actions ───
  setCategory: (category: RankCategory) => void;
  setEngagement: (engagement: Partial<EngagementCounts>) => void;
  addPoints: (points: number) => void;
  recalculateRank: () => void;
  setBoost: (boost: RankBoost) => void;
  clearBoost: () => void;

  setMembershipTier: (tierId: MembershipTierId, expiresAt: string | null) => void;
  addTierAchievementPoints: (points: number) => void;
  clearTier: () => void;

  resetAll: () => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getRankFromPoints(points: number): number {
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (points >= RANK_THRESHOLDS[i]) {
      return i + 1; // rank is 1-indexed
    }
  }
  return 1;
}

function getPointsToNextRank(currentPoints: number): number {
  const rank = getRankFromPoints(currentPoints);
  if (rank >= 20) return 0;
  return RANK_THRESHOLDS[rank] - currentPoints;
}

function getProgressPercent(currentPoints: number): number {
  const rank = getRankFromPoints(currentPoints);
  if (rank >= 20) return 100;
  const currentThreshold = RANK_THRESHOLDS[rank - 1];
  const nextThreshold = RANK_THRESHOLDS[rank];
  const range = nextThreshold - currentThreshold;
  if (range <= 0) return 100;
  return Math.min(100, Math.round(((currentPoints - currentThreshold) / range) * 100));
}

/** Calculate total engagement points from counters */
export function calculateRankPoints(engagement: EngagementCounts): number {
  return (
    engagement.postsCreated * 10 +
    engagement.commentsWritten * 3 +
    engagement.likesGiven * 1 +
    engagement.likesReceived * 2 +
    engagement.followersGained * 5 +
    engagement.eventsRSVPed * 8 +
    engagement.eventsHosted * 25 +
    engagement.loginStreakDays * 2 +
    engagement.shares * 4 +
    engagement.savedByOthers * 3
  );
}

// ─── Initial state ───────────────────────────────────────────────────────────

const DEFAULT_ENGAGEMENT: EngagementCounts = {
  postsCreated: 0,
  commentsWritten: 0,
  likesGiven: 0,
  likesReceived: 0,
  followersGained: 0,
  eventsRSVPed: 0,
  eventsHosted: 0,
  loginStreakDays: 0,
  shares: 0,
  savedByOthers: 0,
};

const INITIAL_STATE = {
  category: 'individual' as RankCategory,
  currentRank: 1,
  currentPoints: 0,
  pointsToNextRank: 50,
  progressPercent: 0,
  engagement: { ...DEFAULT_ENGAGEMENT },
  boost: { isActive: false, multiplier: 1, expiresAt: null } as RankBoost,
  membershipTierId: 1 as MembershipTierId,
  tierExpiresAt: null as string | null,
  tierAchievementPoints: 0,
};

// ─── Store ───────────────────────────────────────────────────────────────────

export const useRankStore = create<RankState>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setCategory: (category) => set({ category }),

      setEngagement: (partial) =>
        set((state) => {
          const updated: EngagementCounts = { ...state.engagement, ...partial };
          const rawPoints = calculateRankPoints(updated);
          const multiplier = state.boost.isActive ? state.boost.multiplier : 1;
          const finalPoints = Math.round(rawPoints * multiplier);

          const newRank = getRankFromPoints(finalPoints);

          return {
            engagement: updated,
            currentPoints: finalPoints,
            currentRank: newRank,
            pointsToNextRank: getPointsToNextRank(finalPoints),
            progressPercent: getProgressPercent(finalPoints),
          };
        }),

      addPoints: (points) =>
        set((state) => {
          const multiplier = state.boost.isActive ? state.boost.multiplier : 1;
          const added = Math.round(points * multiplier);
          const newPoints = state.currentPoints + added;
          const newRank = getRankFromPoints(newPoints);

          return {
            currentPoints: newPoints,
            currentRank: newRank,
            pointsToNextRank: getPointsToNextRank(newPoints),
            progressPercent: getProgressPercent(newPoints),
          };
        }),

      recalculateRank: () =>
        set((state) => {
          const rawPoints = calculateRankPoints(state.engagement);
          const multiplier = state.boost.isActive ? state.boost.multiplier : 1;
          const finalPoints = Math.round(rawPoints * multiplier);
          const newRank = getRankFromPoints(finalPoints);

          return {
            currentPoints: finalPoints,
            currentRank: newRank,
            pointsToNextRank: getPointsToNextRank(finalPoints),
            progressPercent: getProgressPercent(finalPoints),
          };
        }),

      setBoost: (boost) => set({ boost }),

      clearBoost: () =>
        set({
          boost: { isActive: false, multiplier: 1, expiresAt: null },
        }),

      // ─── Tier actions ────────────────────────────────────────────────────

      setMembershipTier: (tierId, expiresAt) =>
        set({ membershipTierId: tierId, tierExpiresAt: expiresAt }),

      addTierAchievementPoints: (points) =>
        set((state) => ({
          tierAchievementPoints: state.tierAchievementPoints + points,
        })),

      clearTier: () =>
        set({
          membershipTierId: 1,
          tierExpiresAt: null,
        }),

      resetAll: () => set({ ...INITIAL_STATE }),
    }),
    {
      name: 'uca-rank-storage',
      // Don't persist computed helpers (they get recalculated)
      partialize: (state) => ({
        category: state.category,
        currentRank: state.currentRank,
        currentPoints: state.currentPoints,
        engagement: state.engagement,
        boost: state.boost,
        membershipTierId: state.membershipTierId,
        tierExpiresAt: state.tierExpiresAt,
        tierAchievementPoints: state.tierAchievementPoints,
      }),
    },
  ),
);