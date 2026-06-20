import React from 'react';
import { TIER_DEFINITIONS, useRankStore, type MembershipTierId } from '../store/rankStore';

// ─── Props ──────────────────────────────────────────────────────────────────────

export interface TierBadgeProps {
  /** Numeric tier ID (1-5). Falls back to store's membershipTierId if omitted. */
  tierId?: MembershipTierId;
  /** If true, shows price details below the tier name */
  showPrice?: boolean;
  /** Optional CSS class name override */
  className?: string;
  /** If true, renders in compact (small) chip form */
  compact?: boolean;
}

// ─── Tier accent & background maps ─────────────────────────────────────────────

interface TierStyle {
  border: string;
  text: string;
  bg: string;
  badgeBg: string;
  label: string;
}

const TIER_STYLES: Record<MembershipTierId, TierStyle> = {
  1: {
    border: 'border-neutral-600',
    text: 'text-neutral-300',
    bg: 'bg-neutral-900/70',
    badgeBg: 'bg-neutral-700',
    label: 'FREE',
  },
  2: {
    border: 'border-zinc-500',
    text: 'text-zinc-300',
    bg: 'bg-gradient-to-br from-zinc-900/80 via-zinc-800/40 to-zinc-900/80',
    badgeBg: 'bg-zinc-600',
    label: 'SILVER',
  },
  3: {
    border: 'border-amber-500/70',
    text: 'text-amber-300',
    bg: 'bg-gradient-to-br from-amber-950/60 via-amber-900/30 to-amber-950/60',
    badgeBg: 'bg-amber-600',
    label: 'GOLD',
  },
  4: {
    border: 'border-sky-400/70',
    text: 'text-sky-300',
    bg: 'bg-gradient-to-br from-sky-950/60 via-sky-900/30 to-indigo-950/60',
    badgeBg: 'bg-sky-600',
    label: 'PLATINUM',
  },
  5: {
    border: 'border-purple-400/70',
    text: 'text-purple-300',
    bg: 'bg-gradient-to-br from-purple-950/60 via-fuchsia-900/30 to-rose-950/60',
    badgeBg: 'bg-purple-600',
    label: 'DIAMOND',
  },
};

// ─── Component ──────────────────────────────────────────────────────────────────

const TierBadge: React.FC<TierBadgeProps> = ({
  tierId: propTierId,
  showPrice = false,
  className = '',
  compact = false,
}) => {
  const storeTierId = useRankStore((s) => s.membershipTierId);
  const effectiveTierId: MembershipTierId = propTierId ?? storeTierId;

  const clampedTier = Math.max(1, Math.min(5, effectiveTierId)) as MembershipTierId;
  const tierInfo = TIER_DEFINITIONS[clampedTier];
  const style = TIER_STYLES[clampedTier];

  // ── Compact chip ─────────────────────────────────────────────────────────
  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${style.border} ${style.text} ${style.bg} ${className}`}
        title={`Tier ${clampedTier} — ${tierInfo.name}`}
      >
        <span
          className={`inline-block h-2 w-2 rounded-full ${style.badgeBg}`}
          aria-hidden="true"
        />
        {style.label}
      </span>
    );
  }

  // ── Full premium badge ──────────────────────────────────────────────────
  return (
    <div
      className={`relative flex items-center gap-3 rounded-xl border-2 p-3 ${style.border} ${style.bg} ${className}`}
      role="status"
      aria-label={`Tier ${clampedTier}: ${tierInfo.name}`}
    >
      {/* Tier numeral block */}
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 text-xl font-black ${style.border} ${style.text} bg-neutral-950/60`}
      >
        T{clampedTier}
      </div>

      {/* Info block */}
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] font-medium uppercase tracking-widest text-neutral-500">
          Membership Tier
        </span>
        <span className="truncate text-lg font-bold leading-tight">{tierInfo.name}</span>

        {/* Price row */}
        {showPrice && (
          <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-neutral-400">
            {tierInfo.priceMonthly > 0 && (
              <span>${tierInfo.priceMonthly}/mo</span>
            )}
            {tierInfo.priceWeekly != null && tierInfo.priceWeekly > 0 && (
              <span>${tierInfo.priceWeekly}/wk</span>
            )}
            {tierInfo.priceYearly != null && tierInfo.priceYearly > 0 && (
              <span>${tierInfo.priceYearly}/yr</span>
            )}
          </div>
        )}

        {/* Given-by badge */}
        {clampedTier === 1 && (
          <span className="mt-0.5 text-[10px] text-neutral-500">Auto-assigned</span>
        )}
        {clampedTier >= 2 && (
          <span className="mt-0.5 text-[10px] capitalize text-neutral-500">
            Requires {tierInfo.givenBy} approval
          </span>
        )}

        {/* Min-achievement requirement */}
        {tierInfo.minAchievementPoints > 0 && (
          <span className="mt-0.5 text-[10px] text-neutral-500">
            {tierInfo.minAchievementPoints.toLocaleString()} achievement pts required
          </span>
        )}
      </div>

      {/* T5 crown ornament */}
      {clampedTier >= 5 && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-purple-500 text-[10px] text-white shadow-lg shadow-purple-500/40">
          👑
        </span>
      )}
    </div>
  );
};

export default TierBadge;