import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { UserStory } from '../store/feedStore';
import { useFeedStore } from '../store/feedStore';
import { useTheme } from '../theme/ThemeContext';
import { useHistory } from 'react-router-dom';

// ─── Props ──────────────────────────────────────────────────────────────────

export interface StoryRingProps {
  /** Optional external stories list; falls back to feedStore */
  stories?: UserStory[];
  /** Fired when a story ring is tapped */
  onStoryPress?: (story: UserStory, index: number) => void;
}

// ─── Helper: get accent colour hex for gradient ring ────────────────────────

const ACCENT_HEX_MAP: Record<string, string> = {
  'cosmic-purple': '#a855f7',
  'nebula-blue': '#3b82f6',
  'aurora-green': '#22c55e',
  'solar-orange': '#f97316',
  'lunar-red': '#ef4444',
  'stellar-pink': '#ec4899',
  'galaxy-teal': '#14b8a6',
  'meteor-gold': '#eab308',
  'cyan': '#06b6d4',
  'lime': '#84cc16',
  'rose': '#f43f5e',
  'violet': '#8b5cf6',
  'indigo': '#6366f1',
  'amber': '#f59e0b',
  'emerald': '#10b981',
  'sky': '#0ea5e9',
  'fuchsia': '#d946ef',
  'crimson': '#dc2626',
  'ocean': '#38bdf8',
  'mint': '#6ee7b7',
  'peach': '#fdba74',
  'lavender': '#c4b5fd',
  'coral': '#fb7185',
  'turquoise': '#2dd4bf',
  'champagne': '#fde68a',
  'magenta': '#c026d3',
  'cobalt': '#2563eb',
  'jade': '#059669',
};

// ─── Ring colour logic ──────────────────────────────────────────────────────

function getRingStyle(
  viewed: boolean,
  accentKey: string,
): React.CSSProperties {
  if (viewed) return {};
  const hex = ACCENT_HEX_MAP[accentKey] ?? '#a855f7';
  return {
    borderImage: `linear-gradient(135deg, ${hex}, ${hex}88, ${hex}) 1`,
    borderRadius: '9999px',
    borderWidth: '3px',
    borderStyle: 'solid',
  };
}

// ─── StoryRing Component ────────────────────────────────────────────────────

const StoryRing: React.FC<StoryRingProps> = ({
  stories: externalStories,
  onStoryPress,
}) => {
  const history = useHistory();
  const { accentColor } = useTheme();
  const storeStories = useFeedStore((state) => state.activeUserStories);
  const markStoryViewed = useFeedStore((state) => state.markStoryViewed);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const stories = externalStories ?? storeStories;

  // ── Scroll detection ──────────────────────────────────────────────────
  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener('scroll', checkScroll, { passive: true });
    return () => el.removeEventListener('scroll', checkScroll);
  }, [checkScroll, stories]);

  // ── Scroll helpers ────────────────────────────────────────────────────
  const scrollBy = useCallback((direction: 'left' | 'right') => {
    scrollRef.current?.scrollBy({
      left: direction === 'left' ? -200 : 200,
      behavior: 'smooth',
    });
  }, []);

  // ── Handle story tap ──────────────────────────────────────────────────
  const handleStoryTap = useCallback(
    (story: UserStory, index: number) => {
      markStoryViewed(story.id);
      if (onStoryPress) {
        onStoryPress(story, index);
      } else {
        // Default: navigate to story viewer
        history.push('/Feed/StoryViewer', { storyIndex: index, stories });
      }
    },
    [markStoryViewed, onStoryPress, history, stories],
  );

  if (stories.length === 0) return null;

  return (
    <div className="relative mb-2">
      {/* Left scroll arrow */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollBy('left')}
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-neutral-900/80 p-1 text-neutral-300 shadow-lg backdrop-blur-sm"
          aria-label="Scroll left"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* Scrollable container */}
      <div
        ref={scrollRef}
        className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 py-3"
      >
        {stories.map((story, idx) => {
          const isViewed = story.viewed;
          const ringCustom = getRingStyle(isViewed, accentColor);

          return (
            <button
              key={story.id}
              type="button"
              className="flex shrink-0 flex-col items-center gap-1.5"
              onClick={() => handleStoryTap(story, idx)}
              aria-label={`${story.userName}'s story`}
            >
              {/* ── Avatar with gradient ring ───────────────────── */}
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-full p-0.5 ${
                  isViewed
                    ? 'border-2 border-neutral-600'
                    : ''
                }`}
                style={isViewed ? {} : ringCustom}
              >
                <div className="h-full w-full overflow-hidden rounded-full bg-neutral-800">
                  {story.userAvatar ? (
                    <img
                      src={story.userAvatar}
                      alt={story.userName}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white">
                      {story.userName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Username label ──────────────────────────────── */}
              <span
                className={`max-w-[68px] truncate text-[10px] font-medium ${
                  isViewed ? 'text-neutral-500' : 'text-neutral-300'
                }`}
              >
                {story.userName.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right scroll arrow */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollBy('right')}
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-neutral-900/80 p-1 text-neutral-300 shadow-lg backdrop-blur-sm"
          aria-label="Scroll right"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default StoryRing;