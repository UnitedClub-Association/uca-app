import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  IonPage,
  IonContent,
  IonIcon,
  IonButton,
  IonText,
  IonInput,
  IonItem,
} from '@ionic/react';
import {
  close,
  heart,
  paperPlane,
  ellipsisHorizontal,
  pause,
  play,
  volumeHighOutline,
  volumeMuteOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { useFeedStore, type UserStory } from '../../store/feedStore';

// ─── Location state type ────────────────────────────────────────────────────

interface StoryViewerLocationState {
  storyIndex?: number;
  stories?: UserStory[];
}

// ─── Progress bar segment ───────────────────────────────────────────────────

interface ProgressSegmentProps {
  active: boolean;
  completed: boolean;
  progress: number; // 0–100
}

const ProgressSegment: React.FC<ProgressSegmentProps> = ({
  active,
  completed,
  progress,
}) => (
  <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
    <div
      className="h-full rounded-full bg-white transition-all duration-100 ease-linear"
      style={{
        width: completed ? '100%' : active ? `${progress}%` : '0%',
      }}
    />
  </div>
);

// ─── Story content ──────────────────────────────────────────────────────────

interface StorySlideContentProps {
  story: UserStory;
}

const StorySlideContent: React.FC<StorySlideContentProps> = ({ story }) => (
  <div className="absolute inset-0 flex items-center justify-center bg-neutral-950">
    {story.mediaType === 'video' ? (
      <video
        src={story.mediaUrl}
        className="h-full w-full object-cover"
        autoPlay
        muted
        playsInline
        loop
      />
    ) : (
      <img
        src={story.mediaUrl}
        alt={`${story.userName}'s story`}
        className="h-full w-full object-cover"
        loading="eager"
      />
    )}
    {/* Gradient overlay for readability */}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
  </div>
);

// ─── Emoji reaction overlay ─────────────────────────────────────────────────

const EMOJI_REACTIONS = ['❤️', '😂', '😮', '😢', '🔥', '👍'];

interface EmojiReactionOverlayProps {
  onReact: (emoji: string) => void;
}

const EmojiReactionOverlay: React.FC<EmojiReactionOverlayProps> = ({
  onReact,
}) => (
  <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center gap-2 px-4">
    {EMOJI_REACTIONS.map((emoji) => (
      <button
        key={emoji}
        type="button"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-lg backdrop-blur-sm transition-transform active:scale-125 hover:scale-110"
        onClick={() => onReact(emoji)}
        aria-label={`React with ${emoji}`}
      >
        {emoji}
      </button>
    ))}
  </div>
);

// ─── StoryViewer Component ──────────────────────────────────────────────────

const STORY_DURATION_MS = 5000; // 5 seconds per slide
const PROGRESS_INTERVAL_MS = 50; // update every 50ms for smooth bar

const StoryViewer: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const markStoryViewed = useFeedStore((state) => state.markStoryViewed);

  const locationState = location.state as StoryViewerLocationState | null;
  const stateStories = locationState?.stories ?? [];
  const initialIndex = locationState?.storyIndex ?? 0;

  const [stories] = useState<UserStory[]>(stateStories);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [floatingEmoji, setFloatingEmoji] = useState<string | null>(null);

  const progressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPausedRef = useRef(isPaused);
  const currentIndexRef = useRef(currentIndex);

  // Keep refs in sync
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);

  const currentStory = stories[currentIndex];
  const totalStories = stories.length;

  // ── Navigation helpers (memoized with refs to avoid stale closures) ───────
  const goToNextRef = useRef<() => void>(() => {});
  const goToPreviousRef = useRef<() => void>(() => {});
  const handleCloseRef = useRef<() => void>(() => {});

  const handleClose = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    history.goBack();
  }, [history]);

  handleCloseRef.current = handleClose;

  const goToNext = useCallback(() => {
    if (currentIndexRef.current < totalStories - 1) {
      markStoryViewed(stories[currentIndexRef.current].id);
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleCloseRef.current();
    }
  }, [totalStories, markStoryViewed, stories]);

  goToNextRef.current = goToNext;

  const goToPrevious = useCallback(() => {
    if (currentIndexRef.current > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, []);

  goToPreviousRef.current = goToPrevious;

  // ── Progress timer logic ─────────────────────────────────────────────────
  const clearProgressInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startProgress = useCallback(() => {
    clearProgressInterval();
    progressRef.current = 0;
    setProgress(0);

    intervalRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        progressRef.current += (PROGRESS_INTERVAL_MS / STORY_DURATION_MS) * 100;
        setProgress(Math.min(progressRef.current, 100));

        if (progressRef.current >= 100) {
          clearProgressInterval();
          goToNextRef.current();
        }
      }
    }, PROGRESS_INTERVAL_MS);
  }, [clearProgressInterval]);

  // ── Handle tap left/right ──────────────────────────────────────────────
  const handleTap = useCallback(
    (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
      let clientX: number;
      if ('touches' in e) {
        clientX = e.touches[0].clientX;
      } else {
        clientX = e.clientX;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const x = clientX - rect.left;
      const third = rect.width / 3;

      if (x < third) {
        goToPreviousRef.current();
      } else if (x > third * 2) {
        goToNextRef.current();
      } else {
        setIsPaused((prev) => !prev);
      }
    },
    [],
  );

  // ── Reset progress on index change ─────────────────────────────────────
  useEffect(() => {
    startProgress();
    return clearProgressInterval;
  }, [currentIndex, startProgress, clearProgressInterval]);

  // ── Handle emoji reaction ──────────────────────────────────────────────
  const handleEmojiReaction = useCallback((emoji: string) => {
    setFloatingEmoji(emoji);
    setTimeout(() => setFloatingEmoji(null), 1500);
  }, []);

  // ── Handle reply send ──────────────────────────────────────────────────
  const handleSendReply = useCallback(() => {
    if (replyText.trim().length === 0) return;
    console.log('Story reply:', replyText);
    setReplyText('');
    setShowReplyInput(false);
  }, [replyText]);

  // ── Keyboard shortcut ──────────────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          goToPreviousRef.current();
          break;
        case 'ArrowRight':
          goToNextRef.current();
          break;
        case 'Escape':
          handleCloseRef.current();
          break;
        case ' ':
          e.preventDefault();
          setIsPaused((prev) => !prev);
          break;
      }
    },
    [],
  );

  // ── Guard: no stories ──────────────────────────────────────────────────
  if (!currentStory || totalStories === 0) {
    return (
      <IonPage>
        <IonContent className="[--ion-background-color:#000]">
          <div className="flex h-full items-center justify-center">
            <IonText color="medium">
              <p>No stories available</p>
            </IonText>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonContent
        className="[--ion-background-color:#000]"
        scrollY={false}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {/* ── Main tap zone ──────────────────────────────────────── */}
        <div
          className="relative h-full w-full select-none"
          onClick={handleTap}
          onTouchStart={handleTap}
        >
          {/* Story slide content */}
          <StorySlideContent story={currentStory} />

          {/* ── Floating emoji animation ─────────────────────────── */}
          {floatingEmoji && (
            <div className="absolute left-1/2 top-1/3 z-30 animate-bounce text-5xl">
              {floatingEmoji}
            </div>
          )}

          {/* ── Top bar: progress & buttons ──────────────────────── */}
          <div className="absolute left-0 right-0 top-0 z-20 px-3 pt-3">
            {/* Progress bars */}
            <div className="mb-3 flex gap-1.5">
              {stories.map((story, idx) => (
                <ProgressSegment
                  key={story.id}
                  active={idx === currentIndex}
                  completed={idx < currentIndex}
                  progress={idx === currentIndex ? progress : 0}
                />
              ))}
            </div>

            {/* Header: user info + actions */}
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="h-9 w-9 overflow-hidden rounded-full border-2 border-white/30">
                {currentStory.userAvatar ? (
                  <img
                    src={currentStory.userAvatar}
                    alt={currentStory.userName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-500 to-indigo-600 text-xs font-bold text-white">
                    {currentStory.userName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Username + time */}
              <div className="flex-1">
                <IonText className="text-sm font-semibold text-white">
                  {currentStory.userName}
                </IonText>
                <IonText className="ml-2 text-[11px] text-white/60">
                  {new Date(currentStory.createdAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </IonText>
              </div>

              {/* Mute toggle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted((prev) => !prev);
                }}
                className="text-white/70 hover:text-white"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                <IonIcon
                  icon={isMuted ? volumeMuteOutline : volumeHighOutline}
                  className="text-xl"
                />
              </button>

              {/* Pause/Play toggle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused((prev) => !prev);
                }}
                className="text-white/70 hover:text-white"
                aria-label={isPaused ? 'Play' : 'Pause'}
              >
                <IonIcon
                  icon={isPaused ? play : pause}
                  className="text-xl"
                />
              </button>

              {/* More options */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu((prev) => !prev);
                }}
                className="text-white/70 hover:text-white"
                aria-label="More options"
              >
                <IonIcon icon={ellipsisHorizontal} className="text-xl" />
              </button>

              {/* Close */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
                className="text-white/70 hover:text-white"
                aria-label="Close story viewer"
              >
                <IonIcon icon={close} className="text-2xl" />
              </button>
            </div>

            {/* Context menu */}
            {showMenu && (
              <div className="mt-2 rounded-xl border border-white/10 bg-neutral-900/90 p-2 backdrop-blur-xl">
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-200 hover:bg-white/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                  }}
                >
                  <IonIcon icon={heart} className="text-lg" />
                  Add to highlights
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-white/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    handleClose();
                  }}
                >
                  <IonIcon icon={close} className="text-lg" />
                  Report story
                </button>
              </div>
            )}
          </div>

          {/* ── Reply input ───────────────────────────────────────── */}
          {showReplyInput ? (
            <div className="absolute bottom-20 left-0 right-0 z-20 px-3">
              <IonItem
                className="rounded-xl border border-white/20 bg-neutral-900/80 backdrop-blur-lg [--ion-item-background:transparent]"
                lines="none"
              >
                <IonInput
                  placeholder="Send a message..."
                  value={replyText}
                  onIonInput={(e) => setReplyText(e.detail.value ?? '')}
                  className="text-sm text-white placeholder:text-white/40"
                />
                <IonButton
                  slot="end"
                  fill="clear"
                  size="small"
                  disabled={replyText.trim().length === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSendReply();
                  }}
                >
                  <IonIcon icon={paperPlane} className="text-lg text-sky-400" />
                </IonButton>
              </IonItem>
            </div>
          ) : (
            <button
              type="button"
              className="absolute bottom-16 left-0 right-0 z-20 mx-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-left text-sm text-white/40 backdrop-blur-sm"
              onClick={(e) => {
                e.stopPropagation();
                setShowReplyInput(true);
              }}
            >
              Send a message...
            </button>
          )}

          {/* ── Emoji reaction bar ───────────────────────────────── */}
          <EmojiReactionOverlay onReact={handleEmojiReaction} />

          {/* ── Story index indicator ────────────────────────────── */}
          <div className="absolute bottom-2 left-0 right-0 z-20 text-center">
            <IonText className="text-[10px] text-white/30">
              {currentIndex + 1} / {totalStories}
            </IonText>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default StoryViewer;