import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EngagementCounts } from './rankStore';
import { useRankStore } from './rankStore';
import { useShopStore } from './shopStore';

// ─── Types and Interfaces ────────────────────────────────────────────────────

export type AchievementCategory = 'Social' | 'Content Creation' | 'Exploration' | 'Premium' | 'Milestone';

export type BadgeId = string;

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  icon: string; // Ionicons name
  category: AchievementCategory;
  targetValue: number;
  progressKey: keyof EngagementCounts | 'currentRank' | 'membershipTier' | 'totalAssetsUnlocked' | 'totalPurchases' | 'totalCommentsWritten';
  // Optional reward for unlocking the badge
  reward?: {
    type: 'points' | 'customization' | 'assetUnlock';
    value: number | string; // e.g., points amount, customization ID, asset ID
  };
}

export interface UserBadgeProgress {
  badgeId: BadgeId;
  currentProgress: number;
  unlocked: boolean;
  unlockedAt: string | null; // ISO date string
}

export interface BadgeState {
  definitions: BadgeDefinition[];
  userProgress: Record<BadgeId, UserBadgeProgress>;
  unlockedBadgeIds: BadgeId[]; // Derived array of unlocked badge IDs for quick lookups

  // Actions
  initializeBadges: () => void;
  checkAndAwardBadges: () => void;
  getBadgeProgress: (badgeId: BadgeId) => UserBadgeProgress | undefined;
  getUnlockedBadges: () => BadgeDefinition[];
  getTotalUnlockedBadgesCount: () => number;
  resetBadges: () => void;
}

// ─── Badge Definitions ───────────────────────────────────────────────────────

export const ALL_BADGES: BadgeDefinition[] = [
  // Social Achievements
  {
    id: 'first-post',
    name: 'First Post',
    description: 'Published your very first post!',
    icon: 'create-outline',
    category: 'Content Creation',
    targetValue: 1,
    progressKey: 'postsCreated',
    reward: { type: 'points', value: 100 },
  },
  {
    id: 'ten-posts',
    name: '10 Posts',
    description: 'Published 10 posts.',
    icon: 'duplicate-outline',
    category: 'Content Creation',
    targetValue: 10,
    progressKey: 'postsCreated',
    reward: { type: 'points', value: 250 },
  },
  {
    id: 'first-comment',
    name: 'First Comment',
    description: 'Left your first comment on a post.',
    icon: 'chatbubble-outline',
    category: 'Social',
    targetValue: 1,
    progressKey: 'commentsWritten',
    reward: { type: 'points', value: 50 },
  },
  {
    id: 'ten-comments',
    name: '10 Comments',
    description: 'Left 10 comments on posts.',
    icon: 'chatbubbles-outline',
    category: 'Social',
    targetValue: 10,
    progressKey: 'commentsWritten',
    reward: { type: 'points', value: 150 },
  },
  {
    id: 'first-like-received',
    name: 'First Like Received',
    description: 'Someone liked your content!',
    icon: 'heart-outline',
    category: 'Social',
    targetValue: 1,
    progressKey: 'likesReceived',
    reward: { type: 'points', value: 75 },
  },
  {
    id: 'hundred-likes-received',
    name: '100 Likes Received',
    description: 'Your content has been liked 100 times!',
    icon: 'heart',
    category: 'Social',
    targetValue: 100,
    progressKey: 'likesReceived',
    reward: { type: 'points', value: 500 },
  },
  {
    id: 'first-follower',
    name: 'First Follower',
    description: 'Gained your first follower.',
    icon: 'person-add-outline',
    category: 'Social',
    targetValue: 1,
    progressKey: 'followersGained',
    reward: { type: 'points', value: 100 },
  },
  {
    id: 'ten-followers',
    name: '10 Followers',
    description: 'Reached 10 followers.',
    icon: 'people-outline',
    category: 'Social',
    targetValue: 10,
    progressKey: 'followersGained',
    reward: { type: 'points', value: 300 },
  },
  {
    id: 'seven-day-streak',
    name: '7-Day Streak',
    description: 'Logged in for 7 consecutive days.',
    icon: 'calendar-outline',
    category: 'Exploration',
    targetValue: 7,
    progressKey: 'loginStreakDays',
    reward: { type: 'points', value: 200 },
  },
  {
    id: 'thirty-day-streak',
    name: '30-Day Streak',
    description: 'Logged in for 30 consecutive days.',
    icon: 'calendar',
    category: 'Exploration',
    targetValue: 30,
    progressKey: 'loginStreakDays',
    reward: { type: 'points', value: 750 },
  },
  // Rank-based Achievements
  {
    id: 'rank-5',
    name: 'Rank 5 Achieved',
    description: 'Reached Rank 5 in your category!',
    icon: 'star-outline',
    category: 'Milestone',
    targetValue: 5,
    progressKey: 'currentRank',
    reward: { type: 'points', value: 500 },
  },
  {
    id: 'rank-10',
    name: 'Rank 10 Achieved',
    description: 'Reached Rank 10 in your category!',
    icon: 'star',
    category: 'Milestone',
    targetValue: 10,
    progressKey: 'currentRank',
    reward: { type: 'points', value: 1200 },
  },
  // Premium/Shop Achievements
  {
    id: 'power-buyer',
    name: 'Power Buyer',
    description: 'Purchased 3 premium items from the shop.',
    icon: 'cart-outline',
    category: 'Premium',
    targetValue: 3,
    progressKey: 'totalPurchases',
    reward: { type: 'assetUnlock', value: 'theme-nebula' },
  },
  {
    id: 'customizer',
    name: 'Customizer',
    description: 'Unlocked 5 different premium customizations.',
    icon: 'brush-outline',
    category: 'Premium',
    targetValue: 5,
    progressKey: 'totalAssetsUnlocked',
    reward: { type: 'points', value: 400 },
  },
  {
    id: 'tier-2-access',
    name: 'Tier 2 Access',
    description: 'Obtained Membership Tier 2.',
    icon: 'trophy-outline',
    category: 'Premium',
    targetValue: 2,
    progressKey: 'membershipTier',
    reward: { type: 'points', value: 300 },
  },
];

// ─── Helper to get initial user progress ─────────────────────────────────────

const getInitialUserProgress = (badges: BadgeDefinition[]): Record<BadgeId, UserBadgeProgress> => {
  const progress: Record<BadgeId, UserBadgeProgress> = {};
  badges.forEach(badge => {
    progress[badge.id] = {
      badgeId: badge.id,
      currentProgress: 0,
      unlocked: false,
      unlockedAt: null,
    };
  });
  return progress;
};

// ─── Compute the user's current metric value from rank/shop stores ──────────

function computeMetricValue(
  progressKey: BadgeDefinition['progressKey'],
  rankState: ReturnType<typeof useRankStore.getState>,
  shopState: ReturnType<typeof useShopStore.getState>,
): number {
  if (progressKey in rankState.engagement) {
    return rankState.engagement[progressKey as keyof EngagementCounts];
  }
  if (progressKey === 'currentRank') {
    return rankState.currentRank;
  }
  if (progressKey === 'membershipTier') {
    return rankState.membershipTierId;
  }
  if (progressKey === 'totalAssetsUnlocked') {
    return shopState.unlockedAssetIds.length;
  }
  if (progressKey === 'totalPurchases') {
    return shopState.unlockedAssetIds.filter(assetId => {
      const asset = shopState.getAssetById(assetId);
      return asset !== undefined && asset.price > 0;
    }).length;
  }
  if (progressKey === 'totalCommentsWritten') {
    return rankState.engagement.commentsWritten;
  }
  return 0;
}

// ─── Zustand Store ───────────────────────────────────────────────────────────

export const useBadgeStore = create<BadgeState>()(
  persist(
    (set, get) => ({
      definitions: ALL_BADGES,
      userProgress: getInitialUserProgress(ALL_BADGES),
      unlockedBadgeIds: [],

      initializeBadges: () => {
        set(state => {
          const newProgress = { ...state.userProgress };
          let changed = false;
          ALL_BADGES.forEach(badge => {
            if (!newProgress[badge.id]) {
              newProgress[badge.id] = {
                badgeId: badge.id,
                currentProgress: 0,
                unlocked: false,
                unlockedAt: null,
              };
              changed = true;
            }
          });
          if (!changed) return {};
          const unlockedIds = Object.values(newProgress)
            .filter(p => p.unlocked)
            .map(p => p.badgeId);
          return { userProgress: newProgress, unlockedBadgeIds: unlockedIds };
        });
      },

      checkAndAwardBadges: () => {
        const rankState = useRankStore.getState();
        const shopState = useShopStore.getState();

        set(state => {
          const updatedProgress = { ...state.userProgress };
          const newlyUnlocked: BadgeId[] = [];

          state.definitions.forEach(badge => {
            const progress = updatedProgress[badge.id];
            if (progress && !progress.unlocked) {
              const currentMetricValue = computeMetricValue(
                badge.progressKey,
                rankState,
                shopState,
              );

              if (currentMetricValue >= badge.targetValue) {
                progress.currentProgress = currentMetricValue;
                progress.unlocked = true;
                progress.unlockedAt = new Date().toISOString();
                newlyUnlocked.push(badge.id);

                // Apply reward
                if (badge.reward) {
                  if (badge.reward.type === 'points') {
                    useRankStore.getState().addPoints(badge.reward.value as number);
                  } else if (badge.reward.type === 'assetUnlock') {
                    useShopStore.getState().unlockAsset(badge.reward.value as string);
                  }
                }
              } else {
                progress.currentProgress = currentMetricValue;
              }
            }
          });

          if (newlyUnlocked.length > 0) {
            const updatedUnlockedIds = [
              ...state.unlockedBadgeIds,
              ...newlyUnlocked,
            ];
            return {
              userProgress: updatedProgress,
              unlockedBadgeIds: updatedUnlockedIds,
            };
          }
          return {};
        });
      },

      getBadgeProgress: (badgeId: BadgeId) => get().userProgress[badgeId],

      getUnlockedBadges: () => {
        const { definitions, userProgress } = get();
        return definitions.filter(badge => userProgress[badge.id]?.unlocked);
      },

      getTotalUnlockedBadgesCount: () => {
        const { userProgress } = get();
        return Object.values(userProgress).filter(p => p.unlocked).length;
      },

      resetBadges: () => set({
        userProgress: getInitialUserProgress(ALL_BADGES),
        unlockedBadgeIds: [],
      }),
    }),
    {
      name: 'uca-badge-storage',
      partialize: (state) => ({
        userProgress: state.userProgress,
        unlockedBadgeIds: state.unlockedBadgeIds,
      }),
    },
  ),
);

// ─── Reactive subscriptions: auto-check badges when rank/shop state changes ──

let subscribed = false;

export function subscribeBadgeStore(): void {
  if (subscribed) return;
  subscribed = true;

  // Re-check badges whenever rank state changes
  useRankStore.subscribe(() => {
    useBadgeStore.getState().checkAndAwardBadges();
  });

  // Re-check badges whenever shop state changes
  useShopStore.subscribe(() => {
    useBadgeStore.getState().checkAndAwardBadges();
  });
}
