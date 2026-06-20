import React from 'react';

// ─── Tailwind pulse animation helper ─────────────────────────────────────────

const pulseClass = 'animate-pulse bg-neutral-800/80 rounded';

// ─── PostCard Skeleton ───────────────────────────────────────────────────────
// Mimics the exact shape of PostCard.tsx:
//   Avatar + name/time row → content text lines → action button chips

export const PostCardSkeleton: React.FC<{ count?: number }> = ({ count = 1 }) => (
  <>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="mb-4 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 shadow-lg backdrop-blur-sm"
      >
        {/* Header: avatar + name + timestamp */}
        <div className="mb-3 flex items-center gap-3">
          <div className={`h-10 w-10 shrink-0 ${pulseClass} rounded-full`} />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className={`h-3.5 w-28 ${pulseClass}`} />
            <div className={`h-2.5 w-16 ${pulseClass}`} />
          </div>
          <div className={`h-8 w-8 ${pulseClass} rounded-full`} />
        </div>

        {/* Content text lines */}
        <div className="mb-3 space-y-2">
          <div className={`h-3.5 w-full ${pulseClass}`} />
          <div className={`h-3.5 w-11/12 ${pulseClass}`} />
          <div className={`h-3.5 w-3/4 ${pulseClass}`} />
        </div>

        {/* Media placeholder */}
        <div className={`mb-3 h-48 w-full ${pulseClass} rounded-xl`} />

        {/* Action chips: like / comment / share */}
        <div className="flex items-center gap-4">
          <div className={`h-8 w-16 ${pulseClass} rounded-full`} />
          <div className={`h-8 w-16 ${pulseClass} rounded-full`} />
          <div className={`h-8 w-16 ${pulseClass} rounded-full`} />
        </div>
      </div>
    ))}
  </>
);

// ─── DashboardMain Skeleton ──────────────────────────────────────────────────
// Mimics the shape of DashboardMain.tsx:
//   RankBadge + TierBadge row → progress bar card → points table → membership card

export const DashboardSkeleton: React.FC = () => (
  <div className="mx-auto max-w-2xl space-y-6 px-4 py-6">
    {/* Title */}
    <div className="space-y-2">
      <div className={`h-7 w-36 ${pulseClass}`} />
      <div className={`h-4 w-56 ${pulseClass}`} />
    </div>

    {/* RankBadge + TierBadge row */}
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className={`h-24 w-full rounded-xl border-2 border-neutral-800 bg-neutral-900/60 p-3 ${pulseClass}`} />
      <div className={`h-24 w-full rounded-xl border-2 border-neutral-800 bg-neutral-900/60 p-3 ${pulseClass}`} />
    </div>

    {/* Progress bar card */}
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg">
      <div className={`mb-4 h-4 w-28 ${pulseClass}`} />
      {/* Points text row */}
      <div className="mb-3 flex items-center justify-between">
        <div className={`h-3.5 w-40 ${pulseClass}`} />
        <div className={`h-3.5 w-36 ${pulseClass}`} />
      </div>
      {/* Visual progress bar track */}
      <div className={`mb-2 h-4 w-full rounded-full bg-neutral-800 ${pulseClass}`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400"
          style={{ width: '0%' }}
        />
      </div>
      {/* Percent row */}
      <div className="flex items-center justify-between">
        <div className={`h-3 w-28 ${pulseClass}`} />
        <div className={`h-3 w-32 ${pulseClass}`} />
      </div>
    </div>

    {/* Points breakdown table card */}
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg">
      <div className={`mb-4 h-4 w-36 ${pulseClass}`} />
      {/* Table header */}
      <div className="mb-3 flex items-center justify-between">
        <div className={`h-3 w-20 ${pulseClass}`} />
        <div className={`h-3 w-14 ${pulseClass}`} />
        <div className={`h-3 w-20 ${pulseClass}`} />
      </div>
      {/* Table rows */}
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="mb-2 flex items-center justify-between">
          <div className={`h-3.5 w-32 ${pulseClass}`} />
          <div className={`h-3.5 w-12 ${pulseClass}`} />
          <div className={`h-3.5 w-20 ${pulseClass}`} />
        </div>
      ))}
    </div>

    {/* Membership status card */}
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg">
      <div className={`mb-4 h-4 w-36 ${pulseClass}`} />
      <div className="flex flex-wrap items-center gap-4">
        <div className={`h-3.5 w-24 ${pulseClass}`} />
        <div className={`h-3.5 w-28 ${pulseClass}`} />
        <div className={`h-3.5 w-20 ${pulseClass}`} />
      </div>
    </div>
  </div>
);

// ─── Feed List Skeleton ──────────────────────────────────────────────────────
// Convenience wrapper that renders multiple PostCard skeletons

export const FeedSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="mx-auto max-w-2xl px-4 py-4">
    <PostCardSkeleton count={count} />
  </div>
);

// ─── Profile Skeleton ────────────────────────────────────────────────────────
// Mimics a typical profile screen: cover photo → avatar → stats row → tabs

export const ProfileSkeleton: React.FC = () => (
  <div className="mx-auto max-w-2xl">
    {/* Cover photo */}
    <div className={`h-40 w-full rounded-b-2xl ${pulseClass} md:h-52`} />

    <div className="relative px-4">
      {/* Avatar — half on cover, half below */}
      <div className={`-mt-12 h-24 w-24 rounded-full border-4 border-neutral-900 ${pulseClass}`} />

      {/* Name + bio */}
      <div className="mt-3 space-y-2">
        <div className={`h-5 w-40 ${pulseClass}`} />
        <div className={`h-3.5 w-64 ${pulseClass}`} />
        <div className={`h-3.5 w-48 ${pulseClass}`} />
      </div>

      {/* Stats row */}
      <div className="mt-5 flex items-center justify-around rounded-xl border border-neutral-800 bg-neutral-900/60 p-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1">
            <div className={`h-5 w-10 ${pulseClass}`} />
            <div className={`h-3 w-14 ${pulseClass}`} />
          </div>
        ))}
      </div>

      {/* Tab bar skeleton */}
      <div className="mt-5 flex gap-6 border-b border-neutral-800 pb-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className={`h-4 w-16 ${pulseClass}`} />
        ))}
      </div>
    </div>
  </div>
);

// ─── Generic Card Skeleton ───────────────────────────────────────────────────
// Flexible fallback: configurable rows & columns

interface GenericCardSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const GenericCardSkeleton: React.FC<GenericCardSkeletonProps> = ({
  rows = 3,
  columns = 1,
  className = '',
}) => (
  <div className={`grid grid-cols-${columns} gap-4 ${className}`}>
    {Array.from({ length: rows * columns }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 shadow-lg"
      >
        {/* Title bar */}
        <div className={`mb-4 h-4 w-3/4 ${pulseClass}`} />
        {/* Body lines */}
        <div className="space-y-2">
          <div className={`h-3 w-full ${pulseClass}`} />
          <div className={`h-3 w-11/12 ${pulseClass}`} />
          <div className={`h-3 w-2/3 ${pulseClass}`} />
        </div>
      </div>
    ))}
  </div>
);

// ─── Default export for convenience ──────────────────────────────────────────

const LoadingSkeleton = {
  PostCard: PostCardSkeleton,
  Dashboard: DashboardSkeleton,
  Feed: FeedSkeleton,
  Profile: ProfileSkeleton,
  Card: GenericCardSkeleton,
};

export default LoadingSkeleton;