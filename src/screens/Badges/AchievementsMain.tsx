import React, { useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon,
} from '@ionic/react';
import { lockClosedOutline } from 'ionicons/icons';
import { useBadgeStore, subscribeBadgeStore } from '../../store/badgeStore';
import type { BadgeDefinition, AchievementCategory } from '../../store/badgeStore';

// ─── Color ring map per category ─────────────────────────────────────────────

const CATEGORY_RING_COLORS: Record<AchievementCategory, string> = {
  'Content Creation': 'from-cyan-400 via-blue-500 to-indigo-500',
  Social: 'from-pink-400 via-rose-500 to-red-500',
  Exploration: 'from-emerald-400 via-teal-500 to-green-500',
  Premium: 'from-amber-400 via-yellow-500 to-orange-500',
  Milestone: 'from-fuchsia-400 via-purple-500 to-violet-500',
};

const CATEGORY_GLOW_BORDER: Record<AchievementCategory, string> = {
  'Content Creation': 'shadow-[0_0_20px_rgba(59,130,246,0.5)] border-blue-400',
  Social: 'shadow-[0_0_20px_rgba(244,63,94,0.5)] border-rose-400',
  Exploration: 'shadow-[0_0_20px_rgba(16,185,129,0.5)] border-emerald-400',
  Premium: 'shadow-[0_0_20px_rgba(245,158,11,0.5)] border-amber-400',
  Milestone: 'shadow-[0_0_20px_rgba(168,85,247,0.5)] border-fuchsia-400',
};

// ─── Badge Circle Component ──────────────────────────────────────────────────

interface BadgeCircleProps {
  badge: BadgeDefinition;
  progress: number;
  unlocked: boolean;
}

const BadgeCircle: React.FC<BadgeCircleProps> = ({ badge, progress, unlocked }) => {
  const progressPercent = Math.min(100, Math.round((progress / badge.targetValue) * 100));
  const ringGradient = CATEGORY_RING_COLORS[badge.category];
  const glowBorder = CATEGORY_GLOW_BORDER[badge.category];

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Circular badge slot */}
      <div
        className={`
          relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center
          transition-all duration-300 ease-in-out
          ${
            unlocked
              ? `bg-gradient-to-br ${ringGradient} border-2 ${glowBorder} animate-pulse-slow`
              : 'bg-gray-800/60 border-2 border-gray-600/40 opacity-60'
          }
        `}
      >
        {/* Inner icon area */}
        <div
          className={`
            w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center
            bg-gray-900/40 backdrop-blur-sm
          `}
        >
          {unlocked ? (
            <IonIcon icon={badge.icon} className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
          ) : (
            <div className="relative flex items-center justify-center">
              <IonIcon icon={badge.icon} className="text-3xl sm:text-4xl text-gray-500" />
              {/* Lock emblem overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <IonIcon
                  icon={lockClosedOutline}
                  className="text-lg sm:text-xl text-gray-400/80 drop-shadow"
                />
              </div>
            </div>
          )}
        </div>

        {/* Unlocked checkmark ring segment indicator */}
        {unlocked && (
          <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg shadow-yellow-500/50">
            <span className="text-xs font-black text-gray-900">✓</span>
          </div>
        )}
      </div>

      {/* Badge name */}
      <h3
        className={`mt-3 text-sm font-bold text-center leading-tight ${
          unlocked ? 'text-white' : 'text-gray-400'
        }`}
      >
        {badge.name}
      </h3>

      {/* Progress bar for locked badges */}
      {!unlocked && (
        <div className="mt-2 w-20 sm:w-24 h-1.5 rounded-full bg-gray-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* Progress text for locked */}
      {!unlocked && (
        <p className="mt-1 text-xs text-gray-500">
          {progress}/{badge.targetValue}
        </p>
      )}

      {/* Badge description tooltip-style on unlock */}
      {unlocked && (
        <p className="mt-1 text-xs text-gray-400 text-center max-w-[140px] leading-tight">
          {badge.description}
        </p>
      )}
    </div>
  );
};

// ─── Main Achievements Screen ────────────────────────────────────────────────

const AchievementsMain: React.FC = () => {
  const { definitions, userProgress, initializeBadges, checkAndAwardBadges, getTotalUnlockedBadgesCount } =
    useBadgeStore();

  // Initialize badges & subscribe to auto-checks on mount
  useEffect(() => {
    initializeBadges();
    subscribeBadgeStore();
    // Perform an initial check on mount
    checkAndAwardBadges();
  }, [initializeBadges, checkAndAwardBadges]);

  const totalUnlocked = getTotalUnlockedBadgesCount();
  const totalBadges = definitions.length;

  // Group badges by category
  const categorizedBadges = definitions.reduce(
    (acc, badge) => {
      if (!acc[badge.category]) {
        acc[badge.category] = [];
      }
      acc[badge.category].push(badge);
      return acc;
    },
    {} as Record<AchievementCategory, BadgeDefinition[]>,
  );

  const categoryOrder: AchievementCategory[] = [
    'Content Creation',
    'Social',
    'Exploration',
    'Milestone',
    'Premium',
  ];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="bg-gray-950">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/profile" className="text-white" />
          </IonButtons>
          <IonTitle className="text-white text-center font-bold">
            Achievements
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding bg-gray-950 text-white">
        {/* ── Stats header ──────────────────────────────────────────────── */}
        <div className="container mx-auto px-4 pt-4 pb-6">
          <div className="flex flex-col items-center mb-8">
            <h1 className="text-3xl font-extrabold text-center mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
              Badges & Achievements
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <div className="px-4 py-1.5 rounded-full bg-gray-800/70 border border-gray-700/50 text-center">
                <span className="text-2xl font-bold text-yellow-400">{totalUnlocked}</span>
                <span className="text-sm text-gray-400 ml-1">/ {totalBadges}</span>
              </div>
              <span className="text-sm text-gray-500">unlocked</span>
            </div>
          </div>

          {/* ── Category sections ────────────────────────────────────── */}
          {categoryOrder.map((category) => {
            const badges = categorizedBadges[category];
            if (!badges || badges.length === 0) return null;

            return (
              <div key={category} className="mb-10">
                <h2 className="text-lg font-bold mb-5 border-b border-gray-800 pb-2 text-gray-300 uppercase tracking-wider">
                  {category}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 justify-items-center">
                  {badges.map((badge) => {
                    const userBadgeProgress = userProgress[badge.id];
                    return (
                      <BadgeCircle
                        key={badge.id}
                        badge={badge}
                        progress={userBadgeProgress?.currentProgress ?? 0}
                        unlocked={userBadgeProgress?.unlocked ?? false}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AchievementsMain;