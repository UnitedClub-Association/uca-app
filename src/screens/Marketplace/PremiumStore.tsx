import React, { useState, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonIcon,
  IonBadge,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  heart,
  colorPalette,
  infinite,
  rocket,
  lockClosed,
  checkmarkCircle,
  cash,
  trophy,
  cart,
  sparkles,
  flash,
  time,
} from 'ionicons/icons';
import {
  PREMIUM_ASSETS,
  useShopStore,
  type AssetCategory,
  type PremiumAsset,
} from '../../store/shopStore';
import { useRankStore } from '../../store/rankStore';
import { purchaseAsset } from '../../services/payments';
import CustomLikeButton from '../../components/CustomLikeButton';

// ─── Category metadata ──────────────────────────────────────────────────────

interface CategoryMeta {
  key: AssetCategory;
  label: string;
  icon: string;
  description: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: 'custom-like-buttons',
    label: 'Like Buttons',
    icon: heart,
    description: 'Customise your like interaction with unique visual effects',
  },
  {
    key: 'profile-themes',
    label: 'Profile Themes',
    icon: colorPalette,
    description: 'Transform your profile background with stunning themes',
  },
  {
    key: 'limited-edition-ranks',
    label: 'Limited Ranks',
    icon: infinite,
    description: 'Exclusive rank badges with limited supply',
  },
  {
    key: 'engagement-boosters',
    label: 'Boosters',
    icon: rocket,
    description: 'Amplify your engagement and earn points faster',
  },
];

// ─── Asset Card ─────────────────────────────────────────────────────────────

interface AssetCardProps {
  asset: PremiumAsset;
  isUnlocked: boolean;
  userPoints: number;
  onPurchase: (asset: PremiumAsset, method: 'usd' | 'points') => void;
}

const AssetCard: React.FC<AssetCardProps> = ({
  asset,
  isUnlocked,
  userPoints,
  onPurchase,
}) => {
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseMethod, setPurchaseMethod] = useState<'usd' | 'points' | null>(null);

  const handlePurchase = async (method: 'usd' | 'points') => {
    setPurchasing(true);
    setPurchaseMethod(method);
    try {
      await onPurchase(asset, method);
    } finally {
      setPurchasing(false);
      setPurchaseMethod(null);
    }
  };

  const canAffordPoints = userPoints >= asset.pointsCost;
  const hasPointsOption = asset.pointsCost > 0;
  const isFree = asset.price === 0 && asset.pointsCost === 0;

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${
        isUnlocked
          ? 'border-emerald-500/30 bg-gradient-to-br from-emerald-900/10 via-transparent to-emerald-900/5'
          : 'border-neutral-800 bg-gradient-to-br from-neutral-900 via-neutral-900/80 to-neutral-950 hover:border-neutral-700'
      }`}
    >
      {/* Preview header gradient */}
      <div
        className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${asset.previewColor}`}
      >
        {isUnlocked ? (
          <div className="flex flex-col items-center gap-1">
            <IonIcon
              icon={checkmarkCircle}
              className="h-10 w-10 text-white drop-shadow-lg"
            />
            <span className="text-xs font-semibold text-white/80 drop-shadow">
              Unlocked
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <IonIcon
              icon={lockClosed}
              className="h-8 w-8 text-white/60 drop-shadow-lg"
            />
            <span className="text-xs font-medium text-white/50 drop-shadow">
              Premium
            </span>
          </div>
        )}

        {/* Category badge */}
        <span className="absolute left-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white/70 backdrop-blur-sm">
          {CATEGORIES.find((c) => c.key === asset.category)?.label}
        </span>

        {/* Price badge */}
        {!isUnlocked && !isFree && (
          <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2.5 py-0.5 text-xs font-bold text-amber-400 backdrop-blur-sm">
            ${asset.price.toFixed(2)}
          </span>
        )}

        {isFree && !isUnlocked && (
          <span className="absolute right-2 top-2 rounded-full bg-emerald-500/40 px-2.5 py-0.5 text-xs font-bold text-emerald-300 backdrop-blur-sm">
            Free
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="truncate text-sm font-bold text-white">
          {asset.name}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-neutral-400">
          {asset.description}
        </p>

        {/* Like button preview for the 'custom-like-buttons' category */}
        {asset.category === 'custom-like-buttons' && !isUnlocked && (
          <div className="mt-1 flex items-center justify-center rounded-lg bg-neutral-800/50 py-2">
            <CustomLikeButton
              variant={
                asset.id === 'like-heart-burst'
                  ? 'heart-burst'
                  : asset.id === 'like-neon-glow'
                    ? 'neon-glow'
                    : asset.id === 'like-cosmic-warp'
                      ? 'cosmic-warp'
                      : 'standard'
              }
              preview
              liked={false}
              disabled
            />
            <span className="ml-2 text-xs text-neutral-500">Preview</span>
          </div>
        )}

        {/* Action area */}
        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          {isUnlocked ? (
            <div className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
              <IonIcon icon={checkmarkCircle} className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">Owned</span>
            </div>
          ) : isFree ? (
            <button
              type="button"
              onClick={() => handlePurchase('usd')}
              disabled={purchasing}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
            >
              {purchasing && purchaseMethod === 'usd' ? (
                <IonSpinner className="h-3.5 w-3.5" />
              ) : (
                <>
                  <IonIcon icon={cart} className="h-3.5 w-3.5" />
                  Claim Free
                </>
              )}
            </button>
          ) : (
            <>
              {/* USD purchase */}
              <button
                type="button"
                onClick={() => handlePurchase('usd')}
                disabled={purchasing}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 px-3 py-2 text-xs font-bold text-white transition-all hover:from-amber-500 hover:to-orange-500 disabled:opacity-50"
              >
                {purchasing && purchaseMethod === 'usd' ? (
                  <IonSpinner className="h-3.5 w-3.5" />
                ) : (
                  <>
                    <IonIcon icon={cash} className="h-3.5 w-3.5" />
                    Buy ${asset.price.toFixed(2)}
                  </>
                )}
              </button>

              {/* Points purchase */}
              {hasPointsOption && (
                <button
                  type="button"
                  onClick={() => handlePurchase('points')}
                  disabled={purchasing || !canAffordPoints}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-all disabled:opacity-40 ${
                    canAffordPoints
                      ? 'border-purple-600/50 bg-purple-600/20 text-purple-300 hover:bg-purple-600/30'
                      : 'border-neutral-700 bg-neutral-800/50 text-neutral-500'
                  }`}
                >
                  {purchasing && purchaseMethod === 'points' ? (
                    <IonSpinner className="h-3.5 w-3.5" />
                  ) : (
                    <>
                      <IonIcon icon={trophy} className="h-3.5 w-3.5" />
                      {asset.pointsCost.toLocaleString()} pts
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Screen ────────────────────────────────────────────────────────────

const PremiumStore: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | 'all'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const unlockedAssetIds = useShopStore((s) => s.unlockedAssetIds);
  const userPoints = useRankStore((s) => s.currentPoints);
  const unlockAsset = useShopStore((s) => s.unlockAsset);

  // ── Filter assets ──────────────────────────────────────────────────────
  const filteredAssets = React.useMemo(() => {
    if (selectedCategory === 'all') return PREMIUM_ASSETS;
    return PREMIUM_ASSETS.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  // ── Group by category when "All" is selected ───────────────────────────
  const groupedAssets = React.useMemo(() => {
    if (selectedCategory !== 'all') {
      return [{ category: selectedCategory, assets: filteredAssets }];
    }
    return CATEGORIES.map((cat) => ({
      category: cat.key,
      assets: PREMIUM_ASSETS.filter((a) => a.category === cat.key),
    })).filter((g) => g.assets.length > 0);
  }, [selectedCategory, filteredAssets]);

  // ── Purchase handler ───────────────────────────────────────────────────
  const handlePurchase = useCallback(
    async (asset: PremiumAsset, method: 'usd' | 'points') => {
      try {
        const result = await purchaseAsset(asset, method);
        if (result.status === 'success') {
          setToastMessage(
            `🎉 ${asset.name} unlocked successfully!${
              method === 'points'
                ? ` (${asset.pointsCost.toLocaleString()} points spent)`
                : ` ($${asset.price.toFixed(2)})`
            }`,
          );
          setToastColor('success');
        } else {
          setToastMessage(result.error ?? 'Purchase failed');
          setToastColor('danger');
        }
      } catch (err) {
        setToastMessage('An unexpected error occurred. Please try again.');
        setToastColor('danger');
      }
    },
    [],
  );

  // ── Count unlocked per category ────────────────────────────────────────
  const countUnlockedInCategory = useCallback(
    (category: AssetCategory): number => {
      return PREMIUM_ASSETS.filter(
        (a) => a.category === category && unlockedAssetIds.includes(a.id),
      ).length;
    },
    [unlockedAssetIds],
  );

  const totalAssets = PREMIUM_ASSETS.length;
  const totalUnlocked = unlockedAssetIds.length;

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar className="border-b border-neutral-800 bg-neutral-950/90 backdrop-blur-xl">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/dashboard" className="text-neutral-300" />
          </IonButtons>
          <IonTitle className="text-base font-bold text-white">
            Premium Store
          </IonTitle>
          <IonButtons slot="end">
            <div className="mr-3 flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-900/80 px-3 py-1">
              <IonIcon icon={trophy} className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400 tabular-nums">
                {userPoints.toLocaleString()}
              </span>
            </div>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="bg-neutral-950">
        {/* Header gradient */}
        <div className="bg-gradient-to-b from-neutral-900 via-neutral-950 to-neutral-950 px-4 pb-2 pt-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">
                <IonIcon icon={sparkles} className="mr-1.5 inline-block h-5 w-5 text-amber-400" />
                Premium Marketplace
              </h1>
              <p className="mt-0.5 text-xs text-neutral-500">
                {totalUnlocked} of {totalAssets} assets unlocked
              </p>
            </div>
          </div>

          {/* Category segment */}
          <IonSegment
            value={selectedCategory}
            onIonChange={(e) =>
              setSelectedCategory((e.detail.value as AssetCategory | 'all') ?? 'all')
            }
            className="shop-segment min-w-0"
          >
            <IonSegmentButton value="all" className="min-w-0 shrink-0">
              <IonLabel className="text-xs">All</IonLabel>
            </IonSegmentButton>
            {CATEGORIES.map((cat) => (
              <IonSegmentButton key={cat.key} value={cat.key} className="min-w-0 shrink-0">
                <IonLabel className="flex items-center gap-1 text-xs">
                  <IonIcon icon={cat.icon} className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{cat.label}</span>
                </IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>

          {/* Ownership summary bar */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const total = PREMIUM_ASSETS.filter((a) => a.category === cat.key).length;
              const unlocked = countUnlockedInCategory(cat.key);
              return (
                <div
                  key={cat.key}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-900/60 px-2.5 py-1"
                >
                  <IonIcon icon={cat.icon} className="h-3 w-3 text-neutral-500" />
                  <span className="text-[10px] font-medium text-neutral-400">
                    {unlocked}/{total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Asset grid */}
        <div className="px-4 pb-8">
          {groupedAssets.map((group) => {
            const catMeta = CATEGORIES.find((c) => c.key === group.category);
            return (
              <div key={group.category} className="mb-6">
                {/* Category section header */}
                {selectedCategory === 'all' && catMeta && (
                  <div className="mb-3 flex items-center gap-2">
                    <IonIcon
                      icon={catMeta.icon}
                      className="h-4 w-4 text-neutral-400"
                    />
                    <h2 className="text-sm font-bold text-neutral-300">
                      {catMeta.label}
                    </h2>
                    <span className="text-[10px] text-neutral-600">
                      {catMeta.description}
                    </span>
                  </div>
                )}

                {/* Cards grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {group.assets.map((asset) => (
                    <AssetCard
                      key={asset.id}
                      asset={asset}
                      isUnlocked={unlockedAssetIds.includes(asset.id)}
                      userPoints={userPoints}
                      onPurchase={handlePurchase}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {filteredAssets.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-neutral-600">
              <IonIcon icon={sparkles} className="mb-3 h-12 w-12 opacity-30" />
              <p className="text-sm">No assets in this category yet.</p>
            </div>
          )}

          {/* Bottom spacing for safe area */}
          <div className="h-8" />
        </div>

        {/* Toast notifications */}
        <IonToast
          isOpen={toastMessage !== null}
          message={toastMessage ?? ''}
          duration={3500}
          color={toastColor}
          position="bottom"
          onDidDismiss={() => setToastMessage(null)}
        />
      </IonContent>

      {/* Inline styles for segment styling */}
      <style>{`
        .shop-segment {
          --background: rgba(255,255,255,0.05);
          --indicator-color: rgba(255,255,255,0.1);
        }
        .shop-segment::part(button) {
          color: rgba(255,255,255,0.4);
          font-size: 0.75rem;
          min-height: 32px;
        }
        .shop-segment::part(button-checked) {
          color: #fff;
          font-weight: 600;
        }
        .shop-segment::part(indicator) {
          background: linear-gradient(135deg, rgba(168,85,247,0.3), rgba(59,130,246,0.3));
          border-radius: 8px;
        }
      `}</style>
    </IonPage>
  );
};

export default PremiumStore;