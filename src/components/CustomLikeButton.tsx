import React from 'react';
import { useSettingsStore, type ButtonStyle } from '../store/settingsStore';
import { useShopStore } from '../store/shopStore';

// ─── Props ──────────────────────────────────────────────────────────────────

export type LikeButtonStyleVariant =
  | 'standard'
  | 'heart-burst'
  | 'neon-glow'
  | 'cosmic-warp';

export interface CustomLikeButtonProps {
  /** Override the rendered style variant (defaults to store's buttonStyle mapping) */
  variant?: LikeButtonStyleVariant;
  /** If true, renders a small preview suitable for shop cards */
  preview?: boolean;
  /** Active/liked state */
  liked?: boolean;
  /** Like count to display */
  count?: number;
  /** Click handler */
  onToggle?: () => void;
  /** Additional CSS classes */
  className?: string;
  /** Disable interaction */
  disabled?: boolean;
}

// ─── Style maps ─────────────────────────────────────────────────────────────

const VARIANT_TO_ASSET_ID: Record<LikeButtonStyleVariant, string> = {
  standard: 'like-standard',
  'heart-burst': 'like-heart-burst',
  'neon-glow': 'like-neon-glow',
  'cosmic-warp': 'like-cosmic-warp',
};

const VARIANT_TO_BUTTON_STYLE: Record<LikeButtonStyleVariant, ButtonStyle> = {
  standard: 'pill',
  'heart-burst': 'neon',
  'neon-glow': 'glow',
  'cosmic-warp': 'gradient',
};

function resolveActiveVariant(
  variant?: LikeButtonStyleVariant,
): LikeButtonStyleVariant {
  if (variant) return variant;

  // Read from settings store to determine which variant is currently equipped
  const buttonStyle = useSettingsStore.getState().buttonStyle;

  const styleMap: Record<ButtonStyle, LikeButtonStyleVariant> = {
    pill: 'standard',
    square: 'standard',
    rounded: 'standard',
    underlined: 'standard',
    gradient: 'cosmic-warp',
    glow: 'neon-glow',
    neon: 'heart-burst',
    glass: 'standard',
    solid: 'standard',
    outlined: 'standard',
    ghost: 'standard',
    light: 'standard',
    dark: 'standard',
    shadowed: 'standard',
    '3d': 'standard',
    'icon-only': 'standard',
    'text-only': 'standard',
    'full-width': 'standard',
    compact: 'standard',
    elevated: 'standard',
    flat: 'standard',
    embossed: 'standard',
    metallic: 'standard',
    soft: 'standard',
    bold: 'standard',
    skeuomorphic: 'standard',
    minimal: 'standard',
    premium: 'cosmic-warp',
  };

  return styleMap[buttonStyle] ?? 'standard';
}

function isAssetUnlocked(variant: LikeButtonStyleVariant): boolean {
  const assetId = VARIANT_TO_ASSET_ID[variant];
  if (!assetId) return true; // free tier always unlocked
  if (assetId === 'like-standard') return true; // standard is always free
  return useShopStore.getState().isUnlocked(assetId);
}

// ─── Variant renderers ──────────────────────────────────────────────────────

const StandardHeart: React.FC<{ liked: boolean; preview: boolean }> = ({
  liked,
  preview,
}) => (
  <span
    className={`inline-flex items-center justify-center transition-all duration-200 ${
      liked ? 'scale-110 text-rose-500' : 'scale-100 text-neutral-400'
    } ${preview ? 'text-2xl' : 'text-xl'}`}
    aria-label={liked ? 'Liked' : 'Not liked'}
  >
    <svg
      viewBox="0 0 24 24"
      fill={liked ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      className="h-6 w-6"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  </span>
);

const HeartBurstEffect: React.FC<{ liked: boolean; preview: boolean }> = ({
  liked,
  preview,
}) => (
  <span
    className={`relative inline-flex items-center justify-center transition-all duration-300 ${
      liked
        ? 'scale-125 text-pink-400 drop-shadow-[0_0_10px_rgba(236,72,153,0.6)]'
        : 'scale-100 text-neutral-400'
    } ${preview ? 'text-2xl' : 'text-xl'}`}
  >
    <svg
      viewBox="0 0 24 24"
      fill={liked ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      className="h-6 w-6"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
    {/* Mini burst particles (visible when liked) */}
    {liked && (
      <>
        <span className="absolute -left-1 -top-1 h-1.5 w-1.5 animate-ping rounded-full bg-pink-300" />
        <span className="absolute -right-1 -top-0.5 h-1 w-1 animate-ping rounded-full bg-rose-400" style={{ animationDelay: '150ms' }} />
        <span className="absolute -bottom-0.5 left-1 h-1 w-1 animate-ping rounded-full bg-fuchsia-400" style={{ animationDelay: '300ms' }} />
      </>
    )}
  </span>
);

const NeonGlowEffect: React.FC<{ liked: boolean; preview: boolean }> = ({
  liked,
  preview,
}) => (
  <span
    className={`relative inline-flex items-center justify-center transition-all duration-200 ${
      liked
        ? 'scale-110 text-cyan-300'
        : 'scale-100 text-neutral-400'
    } ${preview ? 'text-2xl' : 'text-xl'}`}
  >
    {/* Outer glow ring */}
    <span
      className={`absolute inset-0 rounded-full transition-all duration-300 ${
        liked
          ? 'border-2 border-cyan-400 opacity-100 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
          : 'border-2 border-transparent opacity-0'
      }`}
    />
    <svg
      viewBox="0 0 24 24"
      fill={liked ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      className="relative h-6 w-6"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  </span>
);

const CosmicWarpEffect: React.FC<{ liked: boolean; preview: boolean }> = ({
  liked,
  preview,
}) => (
  <span
    className={`relative inline-flex items-center justify-center transition-all duration-500 ${
      liked
        ? 'scale-125 text-fuchsia-400'
        : 'scale-100 text-neutral-400'
    } ${preview ? 'text-2xl' : 'text-xl'}`}
  >
    {/* Galaxy swirl behind */}
    {liked && (
      <span className="absolute inset-0 animate-spin rounded-full bg-gradient-to-br from-indigo-500/30 via-purple-500/20 to-fuchsia-500/30 blur-sm" style={{ animationDuration: '3s' }} />
    )}
    <svg
      viewBox="0 0 24 24"
      fill={liked ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      className="relative h-6 w-6"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
    {/* Star sparkles */}
    {liked && (
      <>
        <span className="absolute -left-2 top-0 h-0.5 w-0.5 rounded-full bg-white" />
        <span className="absolute -right-1.5 bottom-1 h-0.5 w-0.5 rounded-full bg-fuchsia-300" />
        <span className="absolute -top-1 left-1 h-0.5 w-0.5 rounded-full bg-indigo-300" />
      </>
    )}
  </span>
);

// ─── Component ──────────────────────────────────────────────────────────────

const CustomLikeButton: React.FC<CustomLikeButtonProps> = ({
  variant,
  preview = false,
  liked = false,
  count,
  onToggle,
  className = '',
  disabled = false,
}) => {
  const resolvedVariant = resolveActiveVariant(variant);
  const unlocked = isAssetUnlocked(resolvedVariant);

  // If the asset is locked, render a locked preview indicator
  if (!unlocked) {
    return (
      <div
        className={`relative inline-flex items-center gap-1.5 rounded-lg border border-dashed border-neutral-700 bg-neutral-900/60 px-3 py-1.5 ${className}`}
        title="This style is locked. Visit the Premium Store to unlock."
      >
        <span className="text-neutral-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </span>
        <span className="text-xs text-neutral-500">Locked</span>
      </div>
    );
  }

  const renderVariant = () => {
    switch (resolvedVariant) {
      case 'standard':
        return <StandardHeart liked={liked} preview={preview} />;
      case 'heart-burst':
        return <HeartBurstEffect liked={liked} preview={preview} />;
      case 'neon-glow':
        return <NeonGlowEffect liked={liked} preview={preview} />;
      case 'cosmic-warp':
        return <CosmicWarpEffect liked={liked} preview={preview} />;
      default:
        return <StandardHeart liked={liked} preview={preview} />;
    }
  };

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition-all duration-200 ${
        liked
          ? 'bg-rose-500/10 text-rose-400'
          : 'bg-neutral-800/50 text-neutral-400 hover:bg-neutral-800'
      } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${className}`}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike' : 'Like'}
    >
      {renderVariant()}
      {count !== undefined && (
        <span className={`text-xs font-semibold tabular-nums ${liked ? 'text-rose-400' : 'text-neutral-400'}`}>
          {count.toLocaleString()}
        </span>
      )}
    </button>
  );
};

export default CustomLikeButton;