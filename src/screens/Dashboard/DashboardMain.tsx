import React from 'react';
import {
  IonPage,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { shieldCheckmarkOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import RankBadge from '../../components/RankBadge';
import TierBadge from '../../components/TierBadge';
import { useRankStore, RANK_THRESHOLDS, calculateRankPoints, type EngagementCounts } from '../../store/rankStore';
import { useAuthStore } from '../../store/authStore';
import { MainTabRoutes } from '../../navigation/types';

// ─── Engagement label map ───────────────────────────────────────────────────────

const ENGAGEMENT_LABELS: Record<keyof EngagementCounts, string> = {
  postsCreated: 'Posts Created',
  commentsWritten: 'Comments',
  likesGiven: 'Likes Given',
  likesReceived: 'Likes Received',
  followersGained: 'Followers',
  eventsRSVPed: 'Events RSVP\'d',
  eventsHosted: 'Events Hosted',
  loginStreakDays: 'Login Streak (days)',
  shares: 'Shares',
  savedByOthers: 'Saved by Others',
};

// ─── Points multiplier per engagement type ──────────────────────────────────────

const ENGAGEMENT_POINTS: Record<keyof EngagementCounts, number> = {
  postsCreated: 10,
  commentsWritten: 3,
  likesGiven: 1,
  likesReceived: 2,
  followersGained: 5,
  eventsRSVPed: 8,
  eventsHosted: 25,
  loginStreakDays: 2,
  shares: 4,
  savedByOthers: 3,
};

// ─── DashboardMain ──────────────────────────────────────────────────────────────

const DashboardMain: React.FC = () => {
  // ── Pull all reactive state from the rank store ──────────────────────────
  const currentRank = useRankStore((s) => s.currentRank);
  const currentPoints = useRankStore((s) => s.currentPoints);
  const pointsToNextRank = useRankStore((s) => s.pointsToNextRank);
  const progressPercent = useRankStore((s) => s.progressPercent);
  const engagement = useRankStore((s) => s.engagement);
  const boost = useRankStore((s) => s.boost);
  const category = useRankStore((s) => s.category);
  const membershipTierId = useRankStore((s) => s.membershipTierId);
  const tierAchievementPoints = useRankStore((s) => s.tierAchievementPoints);

  // ── Auth check for admin panel visibility ───────────────────────────────
  const user = useAuthStore((s) => s.user);
  const adminRole = user?.adminRole ?? 'none';
  const isAdminOrSuperadmin = adminRole === 'admin' || adminRole === 'superadmin';
  const history = useHistory();

  const isMaxRank = currentRank >= 20;
  const nextThreshold = isMaxRank ? null : RANK_THRESHOLDS[currentRank];

  // ── Build engagement breakdown ──────────────────────────────────────────
  const engagementEntries = (Object.keys(engagement) as (keyof EngagementCounts)[])
    .filter((key) => engagement[key] > 0)
    .map((key) => ({
      label: ENGAGEMENT_LABELS[key],
      count: engagement[key],
      points: engagement[key] * ENGAGEMENT_POINTS[key],
    }));

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonContent className="ion-padding">
        <IonGrid className="mx-auto max-w-2xl">
          {/* ── Admin Panel Access Button (admin/superadmin only) ───────── */}
          {isAdminOrSuperadmin && (
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonButton
                  expand="block"
                  color="primary"
                  fill="solid"
                  className="rounded-2xl"
                  onClick={() => history.push(`/${MainTabRoutes.AdminPanel}`)}
                >
                  <IonIcon icon={shieldCheckmarkOutline} slot="start" />
                  Admin Panel Access
                </IonButton>
              </IonCol>
            </IonRow>
          )}

          {/* ── Page title ──────────────────────────────────────────────── */}
          <IonRow className="mb-6">
            <IonCol>
              <IonText>
                <h1 className="text-2xl font-bold">Dashboard</h1>
              </IonText>
              <IonText color="medium">
                <p className="mt-0.5 text-sm">
                  Track your rank progression and membership status
                </p>
              </IonText>
            </IonCol>
          </IonRow>

          {/* ── Badges row — RankBadge + TierBadge side-by-side ────────── */}
          <IonRow className="mb-6">
            <IonCol size="12" sizeMd="6" className="mb-3 md:mb-0">
              <RankBadge />
            </IonCol>
            <IonCol size="12" sizeMd="6">
              <TierBadge showPrice />
            </IonCol>
          </IonRow>

          {/* ── Progress bar card ──────────────────────────────────────── */}
          <IonRow className="mb-6">
            <IonCol size="12">
              <IonCard className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg">
                <IonCardHeader>
                  <IonCardTitle className="text-base text-neutral-200">
                    Rank Progress
                  </IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  {/* Progress stats */}
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-neutral-400">
                      Current:{' '}
                      <span className="font-semibold text-neutral-200">
                        {currentPoints.toLocaleString()} pts
                      </span>
                    </span>
                    {!isMaxRank && nextThreshold !== null && (
                      <span className="text-neutral-400">
                        Next rank:{' '}
                        <span className="font-semibold text-neutral-200">
                          {nextThreshold.toLocaleString()} pts
                        </span>
                      </span>
                    )}
                    {isMaxRank && (
                      <span className="font-semibold text-rose-400">
                        MAX RANK
                      </span>
                    )}
                  </div>

                  {/* Visual progress bar */}
                  <div className="mb-1 h-4 w-full overflow-hidden rounded-full bg-neutral-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400 transition-all duration-500 ease-out"
                      style={{ width: `${Math.min(100, progressPercent)}%` }}
                    />
                  </div>

                  {/* Percent + remaining points */}
                  <div className="mt-2 flex items-center justify-between text-xs text-neutral-500">
                    <span>{progressPercent}% complete</span>
                    {!isMaxRank && (
                      <span>
                        {pointsToNextRank.toLocaleString()} pts remaining
                      </span>
                    )}
                  </div>

                  {/* Boost indicator */}
                  {boost.isActive && (
                    <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-xs text-amber-400">
                      ⚡ Boost active — {boost.multiplier}x points multiplier
                      {boost.expiresAt && (
                        <span>
                          {' '}(expires{' '}
                          {new Date(boost.expiresAt).toLocaleDateString()})
                        </span>
                      )}
                    </div>
                  )}
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>

          {/* ── Points breakdown table ─────────────────────────────────── */}
          <IonRow className="mb-6">
            <IonCol size="12">
              <IonCard className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg">
                <IonCardHeader>
                  <IonCardTitle className="text-base text-neutral-200">
                    Points Breakdown
                  </IonCardTitle>
                  <IonText color="medium">
                    <p className="text-xs">
                      Total:{' '}
                      <span className="font-semibold text-neutral-200">
                        {calculateRankPoints(engagement).toLocaleString()} pts
                      </span>
                    </p>
                  </IonText>
                </IonCardHeader>
                <IonCardContent>
                  {engagementEntries.length === 0 ? (
                    <p className="py-4 text-center text-sm text-neutral-500">
                      No engagement data yet. Start posting, commenting, and
                      interacting to earn points!
                    </p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-neutral-800 text-[11px] font-medium uppercase tracking-widest text-neutral-500">
                          <th className="pb-2 pr-2">Activity</th>
                          <th className="pb-2 pr-2 text-right">Count</th>
                          <th className="pb-2 text-right">Points Earned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {engagementEntries.map((entry) => (
                          <tr
                            key={entry.label}
                            className="border-b border-neutral-800/50 last:border-0"
                          >
                            <td className="py-2 pr-2 text-neutral-300">
                              {entry.label}
                            </td>
                            <td className="py-2 pr-2 text-right text-neutral-400">
                              {entry.count.toLocaleString()}
                            </td>
                            <td className="py-2 text-right font-semibold text-neutral-200">
                              +{entry.points.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>

          {/* ── Tier info row ──────────────────────────────────────────── */}
          <IonRow className="mb-6">
            <IonCol size="12">
              <IonCard className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg">
                <IonCardHeader>
                  <IonCardTitle className="text-base text-neutral-200">
                    Membership Status
                  </IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="text-neutral-400">
                      Current Tier:{' '}
                      <span className="font-semibold text-neutral-200">
                        T{membershipTierId}
                      </span>
                    </span>
                    <span className="text-neutral-400">
                      Achievement Points:{' '}
                      <span className="font-semibold text-neutral-200">
                        {tierAchievementPoints.toLocaleString()}
                      </span>
                    </span>
                    <span className="text-neutral-400">
                      Account:{' '}
                      <span className="font-semibold capitalize text-neutral-200">
                        {category}
                      </span>
                    </span>
                  </div>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default DashboardMain;