import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Premium Asset Catalog ──────────────────────────────────────────────────

export type AssetCategory =
  | 'custom-like-buttons'
  | 'profile-themes'
  | 'limited-edition-ranks'
  | 'engagement-boosters';

export interface PremiumAsset {
  id: string;
  name: string;
  description: string;
  category: AssetCategory;
  price: number;           // USD (mock)
  currency: 'usd' | 'points';
  pointsCost: number;      // alternative cost in rank points (0 = not available via points)
  icon: string;            // ionicon name
  previewColor: string;    // Tailwind colour class for decoration
  /** The settings key this asset unlocks (e.g. 'buttonStyle', 'profileBackground') */
  unlocksSetting?: string;
  /** The value to apply to the setting when equipped */
  unlocksValue?: string;
}

// ─── Catalog data ───────────────────────────────────────────────────────────

export const PREMIUM_ASSETS: PremiumAsset[] = [
  // ── Custom Like Buttons ─────────────────────────────────────────────────
  {
    id: 'like-standard',
    name: 'Standard Heart',
    description: 'The classic red heart — clean and universally loved.',
    category: 'custom-like-buttons',
    price: 0,
    currency: 'usd',
    pointsCost: 0,
    icon: 'heart',
    previewColor: 'from-rose-500 to-pink-600',
    unlocksSetting: 'buttonStyle',
    unlocksValue: 'pill',
  },
  {
    id: 'like-heart-burst',
    name: 'Heart Burst',
    description: 'Tap to trigger a shower of floating mini-hearts.',
    category: 'custom-like-buttons',
    price: 1.99,
    currency: 'usd',
    pointsCost: 500,
    icon: 'heart-half',
    previewColor: 'from-pink-500 via-rose-400 to-purple-500',
    unlocksSetting: 'buttonStyle',
    unlocksValue: 'neon',
  },
  {
    id: 'like-neon-glow',
    name: 'Neon Glow',
    description: 'Electric neon outline with a pulsing glow ring on tap.',
    category: 'custom-like-buttons',
    price: 2.99,
    currency: 'usd',
    pointsCost: 800,
    icon: 'flash',
    previewColor: 'from-cyan-400 via-blue-500 to-violet-500',
    unlocksSetting: 'buttonStyle',
    unlocksValue: 'glow',
  },
  {
    id: 'like-cosmic-warp',
    name: 'Cosmic Warp',
    description: 'Galaxy swirl animates behind the button as stars ripple outward.',
    category: 'custom-like-buttons',
    price: 4.99,
    currency: 'usd',
    pointsCost: 1500,
    icon: 'planet',
    previewColor: 'from-indigo-600 via-purple-600 to-fuchsia-600',
    unlocksSetting: 'buttonStyle',
    unlocksValue: 'gradient',
  },
  // ── Profile Themes ──────────────────────────────────────────────────────
  {
    id: 'theme-nebula',
    name: 'Nebula Drift',
    description: 'Slow-moving cosmic nebula particles across your profile background.',
    category: 'profile-themes',
    price: 2.99,
    currency: 'usd',
    pointsCost: 750,
    icon: 'color-palette',
    previewColor: 'from-purple-900 via-violet-800 to-indigo-900',
    unlocksSetting: 'profileBackground',
    unlocksValue: 'nebula',
  },
  {
    id: 'theme-cyber-grid',
    name: 'Cyber Grid',
    description: 'Retro-futuristic grid lines with a glitch hover effect.',
    category: 'profile-themes',
    price: 3.99,
    currency: 'usd',
    pointsCost: 1000,
    icon: 'grid',
    previewColor: 'from-teal-800 via-cyan-900 to-slate-900',
    unlocksSetting: 'profileBackground',
    unlocksValue: 'cyber-grid',
  },
  {
    id: 'theme-aurora',
    name: 'Aurora Borealis',
    description: 'Northern lights sweep across your profile in vibrant greens and purples.',
    category: 'profile-themes',
    price: 5.99,
    currency: 'usd',
    pointsCost: 2000,
    icon: 'rainy',
    previewColor: 'from-emerald-500 via-teal-400 to-blue-500',
    unlocksSetting: 'profileBackground',
    unlocksValue: 'aurora-borealis',
  },
  // ── Limited Edition Ranks ───────────────────────────────────────────────
  {
    id: 'rank-cosmic-overlord',
    name: 'Cosmic Overlord',
    description: 'Exclusive rank badge with animated galaxy particles. Limited to 500 holders.',
    category: 'limited-edition-ranks',
    price: 9.99,
    currency: 'usd',
    pointsCost: 5000,
    icon: 'infinite',
    previewColor: 'from-fuchsia-600 via-purple-600 to-indigo-600',
  },
  {
    id: 'rank-time-warden',
    name: 'Time Warden',
    description: 'Chronometric rank emblem with a rotating gear motif. Only 250 editions.',
    category: 'limited-edition-ranks',
    price: 14.99,
    currency: 'usd',
    pointsCost: 8000,
    icon: 'time',
    previewColor: 'from-amber-700 via-yellow-600 to-orange-600',
  },
  // ── Engagement Boosters ─────────────────────────────────────────────────
  {
    id: 'boost-double-points-7d',
    name: '7-Day Double Points',
    description: 'Earn 2× rank points on all engagement for 7 days.',
    category: 'engagement-boosters',
    price: 3.99,
    currency: 'usd',
    pointsCost: 1200,
    icon: 'rocket',
    previewColor: 'from-orange-500 via-red-500 to-pink-500',
  },
  {
    id: 'boost-triple-points-3d',
    name: '3-Day Triple Points',
    description: 'Earn 3× rank points on all engagement for 3 days.',
    category: 'engagement-boosters',
    price: 5.99,
    currency: 'usd',
    pointsCost: 2500,
    icon: 'flame',
    previewColor: 'from-red-600 via-rose-600 to-purple-600',
  },
  {
    id: 'boost-likes-500',
    name: '+500 Bonus Likes',
    description: 'Instant 500 likes credited to your engagement counters.',
    category: 'engagement-boosters',
    price: 1.99,
    currency: 'usd',
    pointsCost: 600,
    icon: 'thumbs-up',
    previewColor: 'from-sky-500 via-blue-500 to-indigo-500',
  },
];

// ─── Shop State ─────────────────────────────────────────────────────────────

export interface ShopState {
  /** Set of unlocked/premium asset IDs the user owns */
  unlockedAssetIds: string[];
  /** Currently equipped asset per settings key (maps asset id to settings key) */
  equippedAssets: Record<string, string>; // { [settingsKey]: assetId }

  // ─── Actions ───
  unlockAsset: (assetId: string) => void;
  equipAsset: (settingsKey: string, assetId: string) => void;
  unequipAsset: (settingsKey: string) => void;
  isUnlocked: (assetId: string) => boolean;
  getAssetById: (assetId: string) => PremiumAsset | undefined;
}

// ─── Store ─────────────────────────────────────────────────────────────────

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      unlockedAssetIds: [],
      equippedAssets: {},

      unlockAsset: (assetId: string) => {
        const { unlockedAssetIds } = get();
        if (unlockedAssetIds.includes(assetId)) return; // already owned
        set({ unlockedAssetIds: [...unlockedAssetIds, assetId] });
      },

      equipAsset: (settingsKey: string, assetId: string) => {
        const { unlockedAssetIds } = get();
        if (!unlockedAssetIds.includes(assetId)) return; // not owned
        set((state) => ({
          equippedAssets: { ...state.equippedAssets, [settingsKey]: assetId },
        }));
      },

      unequipAsset: (settingsKey: string) => {
        set((state) => {
          const { [settingsKey]: _removed, ...rest } = state.equippedAssets;
          return { equippedAssets: rest };
        });
      },

      isUnlocked: (assetId: string): boolean => {
        return get().unlockedAssetIds.includes(assetId);
      },

      getAssetById: (assetId: string): PremiumAsset | undefined => {
        return PREMIUM_ASSETS.find((a) => a.id === assetId);
      },
    }),
    {
      name: 'uca-shop-storage',
      partialize: (state) => ({
        unlockedAssetIds: state.unlockedAssetIds,
        equippedAssets: state.equippedAssets,
      }),
    },
  ),
);