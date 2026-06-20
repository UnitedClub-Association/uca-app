import React from 'react';
import { RANK_NAMES, RANK_THRESHOLDS, useRankStore, type RankCategory } from '../store/rankStore';

// ─── Props ──────────────────────────────────────────────────────────────────────

export interface RankBadgeProps {
  /**
   * Points value OR a rank number (1-20). If `rankId` is provided it takes
   * precedence; otherwise the badge resolves the rank from `points`.
   */
  points?: number;
  rankId?: number;
  /** Account category — defaults to the store's current value */
  category?: RankCategory;
  /** Optional CSS class name override for the outer container */
  className?: string;
  /** If true, renders in a compact (small) size */
  compact?: boolean;
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

function resolveRankFromPoints(points: number): number {
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (points >= RANK_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

/** Colour-coded accent per rank tier group */
function rankAccent(rank: number): string {
  if (rank <= 4) return 'border-sky-500 text-sky-400';       // Early
  if (rank <= 8) return 'border-emerald-500 text-emerald-400'; // Mid
  if (rank <= 12) return 'border-amber-500 text-amber-400';    // Upper-mid
  if (rank <= 16) return 'border-orange-500 text-orange-400';  // High
  return 'border-rose-500 text-rose-400';                       // Elite
}

/** Background glow variant for higher ranks */
function rankBg(rank: number): string {
  if (rank >= 18) return 'bg-gradient-to-br from-rose-900/30 via-transparent to-purple-900/30';
  if (rank >= 14) return 'bg-gradient-to-br from-orange-900/20 via-transparent to-amber-900/20';
  if (rank >= 10) return 'bg-gradient-to-br from-amber-900/15 via-transparent to-yellow-900/15';
  return 'bg-neutral-900/80';
}

// ─── Component ──────────────────────────────────────────────────────────────────

const RankBadge: React.FC<RankBadgeProps> = ({
  points,
  rankId,
  category: propCategory,
  className = '',
  compact = false,
}) => {
  // ── Resolve rank ──────────────────────────────────────────────────────────
  const storeCategory = useRankStore((s) => s.category);
  const storeRank = useRankStore((s) => s.currentRank);
  const storePoints = useRankStore((s) => s.currentPoints);

  const category: RankCategory = propCategory ?? storeCategory;
  const effectiveRank = rankId ?? (points !== undefined ? resolveRankFromPoints(points) : storeRank);
  const effectivePoints = points ?? storePoints;

  const clampedRank = Math.max(1, Math.min(20, effectiveRank));
  const rankName = RANK_NAMES[category][clampedRank - 1] ?? `Rank ${clampedRank}`;
  const threshold = RANK_THRESHOLDS[clampedRank - 1] ?? 0;

  const accent = rankAccent(clampedRank);
  const bg = rankBg(clampedRank);

  // ── Template helpers ──────────────────────────────────────────────────────
  const rankNum = String(clampedRank).padStart(2, '0');

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${accent} ${bg} ${className}`}
        title={`Rank ${clampedRank} — ${rankName}`}
      >
        <span className="shrink-0">#{rankNum}</span>
        <span className="truncate max-w-[120px]">{rankName}</span>
      </span>
    );
  }

  return (
    <div
      className={`relative flex items-center gap-3 rounded-xl border-2 p-3 ${accent} ${bg} ${className}`}
      role="status"
      aria-label={`Rank ${clampedRank}: ${rankName}`}
    >
      {/* Rank number (large emblem numeral) */}
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 text-lg font-black tracking-tight ${accent} bg-neutral-950/60`}
      >
        {rankNum}
      </div>

      {/* Text block */}
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] font-medium uppercase tracking-widest text-neutral-500">
          {category === 'individual' ? 'Member' : category === 'club' ? 'Club' : 'Partner'} Rank
        </span>
        <span className="truncate text-lg font-bold leading-tight">{rankName}</span>
        <span className="mt-0.5 text-xs text-neutral-400">
          {effectivePoints.toLocaleString()} pts &middot; Threshold {threshold.toLocaleString()}
        </span>
      </div>

      {/* Corner ornament for elite ranks */}
      {clampedRank >= 20 && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white shadow-lg shadow-rose-500/40">
          ★
        </span>
      )}
    </div>
  );
};

export default RankBadge;