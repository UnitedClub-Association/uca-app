import React, { useState, useEffect } from 'react';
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
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonIcon,
  IonSearchbar,
  IonBadge,
  IonInput,
  IonToggle,
  IonTextarea,
  IonDatetime,
  IonDatetimeButton,
} from '@ionic/react';
import {
  shieldCheckmarkOutline,
  flagOutline,
  peopleOutline,
  addCircleOutline,
  trashOutline,
  closeCircleOutline,
  checkmarkCircleOutline,
  banOutline,
  volumeMuteOutline,
  ribbonOutline,
  timeOutline,
  reloadOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAdminStore } from '../../store/adminStore';
import { useAuthStore } from '../../store/authStore';

// ─── Segment values ───────────────────────────────────────────────────────────

type AdminSegment = 'moderation' | 'users' | 'clubs' | 'badges';

// ─── Helper: format a date string into a readable relative label ──────────────

const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

// ─── AdminPanel ───────────────────────────────────────────────────────────────

const AdminPanel: React.FC = () => {
  const history = useHistory();

  // ── Auth guard ──────────────────────────────────────────────────────────
  const user = useAuthStore((s) => s.user);
  const adminRole = user?.adminRole ?? 'none';
  const isAuthorized = adminRole === 'admin' || adminRole === 'superadmin';

  // ── Admin store ─────────────────────────────────────────────────────────
  const flaggedContent = useAdminStore((s) => s.flaggedContent);
  const reports = useAdminStore((s) => s.reports);
  const clubApprovals = useAdminStore((s) => s.clubApprovals);
  const bannedMutedUsers = useAdminStore((s) => s.bannedMutedUsers);
  const limitedBadges = useAdminStore((s) => s.limitedBadges);

  const deleteFlaggedContent = useAdminStore((s) => s.deleteFlaggedContent);
  const dismissFlaggedContent = useAdminStore((s) => s.dismissFlaggedContent);
  const resolveReport = useAdminStore((s) => s.resolveReport);
  const dismissReport = useAdminStore((s) => s.dismissReport);
  const approveClub = useAdminStore((s) => s.approveClub);
  const rejectClub = useAdminStore((s) => s.rejectClub);
  const banUser = useAdminStore((s) => s.banUser);
  const muteUser = useAdminStore((s) => s.muteUser);
  const unbanUser = useAdminStore((s) => s.unbanUser);
  const unmuteUser = useAdminStore((s) => s.unmuteUser);
  const generateLimitedBadgeAction = useAdminStore((s) => s.generateLimitedBadge);
  const revokeLimitedBadge = useAdminStore((s) => s.revokeLimitedBadge);
  const seedMockData = useAdminStore((s) => s.seedMockData);

  // ── Local UI state ──────────────────────────────────────────────────────
  const [activeSegment, setActiveSegment] = useState<AdminSegment>('moderation');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Badge creation form
  const [badgeName, setBadgeName] = useState('');
  const [badgeIdInput, setBadgeIdInput] = useState('');
  const [badgeDescription, setBadgeDescription] = useState('');
  const [badgeImageUrl, setBadgeImageUrl] = useState('');
  const [badgeIsFree, setBadgeIsFree] = useState(true);
  const [badgeExpiresAt, setBadgeExpiresAt] = useState(() =>
    new Date(Date.now() + 30 * 86400000).toISOString(),
  );

  // Searchable users (mock list combined from reports + banned)
  const allKnownUsers = React.useMemo(() => {
    const map = new Map<string, { id: string; name: string; email: string }>();
    // Add entries from banned/muted
    bannedMutedUsers.forEach((u) =>
      map.set(u.userId, { id: u.userId, name: u.userName, email: u.userEmail }),
    );
    // Flagged content reporters
    flaggedContent.forEach((fc) =>
      map.set(fc.reportedById, { id: fc.reportedById, name: fc.reportedByName, email: '' }),
    );
    // Report targets + reporters
    reports.forEach((r) => {
      map.set(r.targetId, { id: r.targetId, name: r.targetName, email: '' });
      map.set(r.reportedById, { id: r.reportedById, name: r.reportedByName, email: '' });
    });
    // Club owners
    clubApprovals.forEach((c) =>
      map.set(c.ownerId, { id: c.ownerId, name: c.ownerName, email: '' }),
    );
    return Array.from(map.values());
  }, [bannedMutedUsers, flaggedContent, reports, clubApprovals]);

  const filteredUsers = userSearchQuery
    ? allKnownUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
          u.id.toLowerCase().includes(userSearchQuery.toLowerCase()),
      )
    : allKnownUsers;

  // ── Check if user is banned/muted ───────────────────────────────────────
  const isUserBannedOrSuspended = (userId: string): boolean =>
    bannedMutedUsers.some((u) => u.userId === userId && (u.type === 'banned' || u.type === 'suspended'));
  const isUserMuted = (userId: string): boolean =>
    bannedMutedUsers.some((u) => u.userId === userId && u.type === 'muted');

  // ── Seed mock data on first load if queues are empty ────────────────────
  useEffect(() => {
    if (
      flaggedContent.length === 0 &&
      reports.length === 0 &&
      clubApprovals.length === 0 &&
      bannedMutedUsers.length <= 1
    ) {
      seedMockData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Guard: redirect if not authorized ───────────────────────────────────
  if (!isAuthorized) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div className="flex h-full flex-col items-center justify-center text-center">
            <IonIcon icon={shieldCheckmarkOutline} className="mb-4 text-6xl text-neutral-600" />
            <IonText>
              <h2 className="text-xl font-bold text-neutral-300">Access Denied</h2>
              <p className="mt-2 text-sm text-neutral-500">
                You do not have the required permissions to access this panel.
                <br />
                Only users with <strong className="text-neutral-400">Admin</strong> or{' '}
                <strong className="text-neutral-400">Superadmin</strong> roles can view this page.
              </p>
            </IonText>
            <IonButton className="mt-6" fill="clear" onClick={() => history.goBack()}>
              Go Back
            </IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ── Segment badge counts ────────────────────────────────────────────────
  const pendingFlags = flaggedContent.filter((f) => f.status === 'pending').length;
  const openReports = reports.filter((r) => r.status === 'open').length;
  const pendingClubs = clubApprovals.filter((c) => c.status === 'pending').length;

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonContent className="ion-padding">
        <IonGrid className="mx-auto max-w-4xl">
          {/* ── Header ────────────────────────────────────────────────────── */}
          <IonRow className="mb-4">
            <IonCol>
              <div className="flex items-center justify-between">
                <div>
                  <IonText>
                    <h1 className="text-2xl font-bold">Admin Panel</h1>
                  </IonText>
                  <IonText color="medium">
                    <p className="mt-0.5 text-sm capitalize">
                      Logged in as{' '}
                      <span className="font-semibold text-neutral-300">{adminRole}</span>
                    </p>
                  </IonText>
                </div>
                <IonButton
                  fill="outline"
                  size="small"
                  color="medium"
                  onClick={() => seedMockData()}
                >
                  <IonIcon icon={reloadOutline} slot="start" />
                  Seed Data
                </IonButton>
              </div>
            </IonCol>
          </IonRow>

          {/* ── Segments ────────────────────────────────────────────────── */}
          <IonRow className="mb-6">
            <IonCol size="12">
              <IonSegment
                value={activeSegment}
                onIonChange={(e) => setActiveSegment(e.detail.value as AdminSegment)}
              >
                <IonSegmentButton value="moderation">
                  <IonLabel>
                    <div className="flex items-center gap-1">
                      <IonIcon icon={flagOutline} />
                      Moderation
                      {pendingFlags > 0 && (
                        <IonBadge color="danger">{pendingFlags}</IonBadge>
                      )}
                    </div>
                  </IonLabel>
                </IonSegmentButton>

                <IonSegmentButton value="users">
                  <IonLabel>
                    <div className="flex items-center gap-1">
                      <IonIcon icon={peopleOutline} />
                      Users
                    </div>
                  </IonLabel>
                </IonSegmentButton>

                <IonSegmentButton value="clubs">
                  <IonLabel>
                    <div className="flex items-center gap-1">
                      <IonIcon icon={addCircleOutline} />
                      Clubs
                      {pendingClubs > 0 && (
                        <IonBadge color="warning">{pendingClubs}</IonBadge>
                      )}
                    </div>
                  </IonLabel>
                </IonSegmentButton>

                <IonSegmentButton value="badges">
                  <IonLabel>
                    <div className="flex items-center gap-1">
                      <IonIcon icon={ribbonOutline} />
                      Badges
                    </div>
                  </IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </IonCol>
          </IonRow>

          {/* ════════════════════════════════════════════════════════════════
              MODERATION QUEUE
              ════════════════════════════════════════════════════════════════ */}
          {activeSegment === 'moderation' && (
            <>
              {/* ── Flagged Content ──────────────────────────────────────── */}
              <IonRow className="mb-4">
                <IonCol size="12">
                  <IonText>
                    <h2 className="text-lg font-semibold text-neutral-200">
                      Content Moderation Queue
                    </h2>
                  </IonText>
                  <IonText color="medium">
                    <p className="mb-3 text-xs">
                      Reported posts and stories awaiting review.
                      {openReports > 0 && (
                        <span className="ml-2 text-rose-400">
                          ({openReports} open report{openReports !== 1 ? 's' : ''})
                        </span>
                      )}
                    </p>
                  </IonText>

                  {flaggedContent.filter((f) => f.status === 'pending').length === 0 ? (
                    <p className="py-4 text-center text-sm text-neutral-500">
                      No flagged content pending review.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {flaggedContent
                        .filter((f) => f.status === 'pending')
                        .map((fc) => (
                          <IonCard
                            key={fc.id}
                            className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg"
                          >
                            <IonCardContent>
                              <div className="flex flex-col gap-2">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 text-sm">
                                      <IonBadge color="danger">
                                        {fc.type === 'post' ? 'Post' : 'Story'}
                                      </IonBadge>
                                      <span className="font-medium text-neutral-200">
                                        {fc.reportedByName}
                                      </span>
                                      <span className="text-xs text-neutral-500">
                                        {timeAgo(fc.createdAt)}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-sm text-neutral-400">
                                      {fc.contentPreview}
                                    </p>
                                    <p className="mt-0.5 text-xs italic text-neutral-500">
                                      Reason: {fc.reason}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <IonButton
                                    size="small"
                                    color="danger"
                                    fill="solid"
                                    onClick={() => deleteFlaggedContent(fc.id)}
                                  >
                                    <IonIcon icon={trashOutline} slot="start" />
                                    Delete Post
                                  </IonButton>
                                  <IonButton
                                    size="small"
                                    color="medium"
                                    fill="outline"
                                    onClick={() => dismissFlaggedContent(fc.id)}
                                  >
                                    <IonIcon icon={closeCircleOutline} slot="start" />
                                    Dismiss Flag
                                  </IonButton>
                                </div>
                              </div>
                            </IonCardContent>
                          </IonCard>
                        ))}
                    </div>
                  )}
                </IonCol>
              </IonRow>

              {/* ── Report Queue ─────────────────────────────────────────── */}
              <IonRow>
                <IonCol size="12">
                  <IonText>
                    <h2 className="text-lg font-semibold text-neutral-200">
                      Report Queue
                    </h2>
                  </IonText>
                  <IonText color="medium">
                    <p className="mb-3 text-xs">
                      User and item complaints that need resolution.
                    </p>
                  </IonText>

                  {reports.filter((r) => r.status === 'open').length === 0 ? (
                    <p className="py-4 text-center text-sm text-neutral-500">
                      No open reports.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reports
                        .filter((r) => r.status === 'open')
                        .map((report) => (
                          <IonCard
                            key={report.id}
                            className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg"
                          >
                            <IonCardContent>
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <IonBadge color="warning">{report.category}</IonBadge>
                                  <span className="font-medium text-neutral-200">
                                    {report.targetName}
                                  </span>
                                  <span className="text-xs text-neutral-500">
                                    reported by {report.reportedByName} · {timeAgo(report.createdAt)}
                                  </span>
                                </div>
                                <p className="text-sm text-neutral-400">
                                  {report.description}
                                </p>
                                <div className="flex gap-2">
                                  <IonButton
                                    size="small"
                                    color="success"
                                    fill="solid"
                                    onClick={() => resolveReport(report.id)}
                                  >
                                    <IonIcon icon={checkmarkCircleOutline} slot="start" />
                                    Resolve
                                  </IonButton>
                                  <IonButton
                                    size="small"
                                    color="medium"
                                    fill="outline"
                                    onClick={() => dismissReport(report.id)}
                                  >
                                    <IonIcon icon={closeCircleOutline} slot="start" />
                                    Dismiss
                                  </IonButton>
                                </div>
                              </div>
                            </IonCardContent>
                          </IonCard>
                        ))}
                    </div>
                  )}
                </IonCol>
              </IonRow>
            </>
          )}

          {/* ════════════════════════════════════════════════════════════════
              USER MANAGEMENT
              ════════════════════════════════════════════════════════════════ */}
          {activeSegment === 'users' && (
            <IonRow>
              <IonCol size="12">
                <IonText>
                  <h2 className="text-lg font-semibold text-neutral-200">
                    User Management
                  </h2>
                </IonText>
                <IonText color="medium">
                  <p className="mb-3 text-xs">
                    Search for users and apply moderation actions.
                  </p>
                </IonText>

                <IonSearchbar
                  value={userSearchQuery}
                  onIonInput={(e) => setUserSearchQuery(e.detail.value ?? '')}
                  placeholder="Search users by name or ID"
                  className="mb-4"
                />

                {filteredUsers.length === 0 ? (
                  <p className="py-4 text-center text-sm text-neutral-500">
                    {userSearchQuery
                      ? 'No users match your search.'
                      : 'No users available. Seed mock data to populate the list.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredUsers.map((u) => {
                      const banned = isUserBannedOrSuspended(u.id);
                      const muted = isUserMuted(u.id);
                      return (
                        <IonCard
                          key={u.id}
                          className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg"
                        >
                          <IonCardContent>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div className="min-w-0 flex-1">
                                <p className="font-medium text-neutral-200">{u.name}</p>
                                <p className="truncate text-xs text-neutral-500">
                                  ID: {u.id}
                                  {u.email && <span> · {u.email}</span>}
                                </p>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {banned && (
                                    <IonBadge color="danger">Banned</IonBadge>
                                  )}
                                  {muted && (
                                    <IonBadge color="warning">Muted</IonBadge>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {/* Mute / Unmute toggle */}
                                {muted ? (
                                  <IonButton
                                    size="small"
                                    color="success"
                                    fill="outline"
                                    onClick={() => unmuteUser(u.id)}
                                  >
                                    <IonIcon icon={volumeMuteOutline} slot="start" />
                                    Unmute
                                  </IonButton>
                                ) : (
                                  <IonButton
                                    size="small"
                                    color="warning"
                                    fill="outline"
                                    onClick={() =>
                                      muteUser(
                                        u.id,
                                        u.name,
                                        u.email || 'unknown@email.com',
                                        'Admin action',
                                        user?.id ?? '',
                                        user?.name ?? 'Admin',
                                        7,
                                      )
                                    }
                                  >
                                    <IonIcon icon={volumeMuteOutline} slot="start" />
                                    Mute
                                  </IonButton>
                                )}

                                {/* Ban / Unban toggle */}
                                {banned ? (
                                  <IonButton
                                    size="small"
                                    color="success"
                                    fill="solid"
                                    onClick={() => unbanUser(u.id)}
                                  >
                                    <IonIcon icon={checkmarkCircleOutline} slot="start" />
                                    Unban
                                  </IonButton>
                                ) : (
                                  <IonButton
                                    size="small"
                                    color="danger"
                                    fill="solid"
                                    onClick={() =>
                                      banUser(
                                        u.id,
                                        u.name,
                                        u.email || 'unknown@email.com',
                                        'Violation of community guidelines',
                                        user?.id ?? '',
                                        user?.name ?? 'Admin',
                                        false,
                                        30,
                                      )
                                    }
                                  >
                                    <IonIcon icon={banOutline} slot="start" />
                                    Ban
                                  </IonButton>
                                )}
                              </div>
                            </div>
                          </IonCardContent>
                        </IonCard>
                      );
                    })}
                  </div>
                )}
              </IonCol>
            </IonRow>
          )}

          {/* ════════════════════════════════════════════════════════════════
              CLUB APPROVALS
              ════════════════════════════════════════════════════════════════ */}
          {activeSegment === 'clubs' && (
            <IonRow>
              <IonCol size="12">
                <IonText>
                  <h2 className="text-lg font-semibold text-neutral-200">
                    Club Approvals
                  </h2>
                </IonText>
                <IonText color="medium">
                  <p className="mb-3 text-xs">
                    Review and approve/reject pending club community signups.
                  </p>
                </IonText>

                {clubApprovals.filter((c) => c.status === 'pending').length === 0 ? (
                  <p className="py-4 text-center text-sm text-neutral-500">
                    No pending club approval requests.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {clubApprovals
                      .filter((c) => c.status === 'pending')
                      .map((club) => (
                        <IonCard
                          key={club.id}
                          className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg"
                        >
                          <IonCardContent>
                            <div className="flex flex-col gap-2">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h3 className="text-base font-semibold text-neutral-200">
                                      {club.clubName}
                                    </h3>
                                    <IonBadge color="medium">{club.category}</IonBadge>
                                  </div>
                                  <p className="mt-1 text-sm text-neutral-400">
                                    {club.clubDescription}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                                    <span>Owner: {club.ownerName}</span>
                                    <span>·</span>
                                    <span>{timeAgo(club.createdAt)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <IonButton
                                  size="small"
                                  color="success"
                                  fill="solid"
                                  onClick={() => approveClub(club.id)}
                                >
                                  <IonIcon icon={checkmarkCircleOutline} slot="start" />
                                  Approve
                                </IonButton>
                                <IonButton
                                  size="small"
                                  color="danger"
                                  fill="outline"
                                  onClick={() => rejectClub(club.id)}
                                >
                                  <IonIcon icon={closeCircleOutline} slot="start" />
                                  Reject
                                </IonButton>
                              </div>
                            </div>
                          </IonCardContent>
                        </IonCard>
                      ))}
                  </div>
                )}

                {/* Show recently processed clubs */}
                {clubApprovals.filter((c) => c.status !== 'pending').length > 0 && (
                  <div className="mt-6">
                    <IonText>
                      <h3 className="mb-2 text-sm font-semibold text-neutral-400">
                        Recently Processed
                      </h3>
                    </IonText>
                    <div className="space-y-2">
                      {clubApprovals
                        .filter((c) => c.status !== 'pending')
                        .map((club) => (
                          <IonCard
                            key={club.id}
                            className="rounded-xl border border-neutral-800 bg-neutral-900/30 shadow-sm"
                          >
                            <IonCardContent>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-neutral-300">{club.clubName}</span>
                                <IonBadge
                                  color={club.status === 'approved' ? 'success' : 'danger'}
                                >
                                  {club.status}
                                </IonBadge>
                              </div>
                            </IonCardContent>
                          </IonCard>
                        ))}
                    </div>
                  </div>
                )}
              </IonCol>
            </IonRow>
          )}

          {/* ════════════════════════════════════════════════════════════════
              LIMITED EDITION TOOLS
              ════════════════════════════════════════════════════════════════ */}
          {activeSegment === 'badges' && (
            <IonRow>
              <IonCol size="12">
                <IonText>
                  <h2 className="text-lg font-semibold text-neutral-200">
                    Limited Edition Tools
                  </h2>
                </IonText>
                <IonText color="medium">
                  <p className="mb-3 text-xs">
                    Create and manage limited-edition digital badge IDs for
                    special events, anniversaries, and promotions.
                  </p>
                </IonText>

                {/* ── Create Badge Form ──────────────────────────────────── */}
                <IonCard className="mb-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg">
                  <IonCardHeader>
                    <IonCardTitle className="text-base text-neutral-200">
                      Generate New Badge
                    </IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <div className="flex flex-col gap-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <IonLabel className="mb-1 block text-xs text-neutral-400">
                            Badge Name
                          </IonLabel>
                          <IonInput
                            value={badgeName}
                            placeholder="e.g. UCA Summer 2026"
                            className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm"
                            onIonInput={(e) => setBadgeName(e.detail.value ?? '')}
                          />
                        </div>
                        <div>
                          <IonLabel className="mb-1 block text-xs text-neutral-400">
                            Badge ID
                          </IonLabel>
                          <IonInput
                            value={badgeIdInput}
                            placeholder="e.g. SUMMER-2026-001"
                            className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm"
                            onIonInput={(e) => setBadgeIdInput(e.detail.value ?? '')}
                          />
                        </div>
                      </div>

                      <div>
                        <IonLabel className="mb-1 block text-xs text-neutral-400">
                          Description
                        </IonLabel>
                        <IonTextarea
                          value={badgeDescription}
                          placeholder="Describe the badge and its eligibility criteria..."
                          rows={3}
                          className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm"
                          onIonInput={(e) => setBadgeDescription(e.detail.value ?? '')}
                        />
                      </div>

                      <div>
                        <IonLabel className="mb-1 block text-xs text-neutral-400">
                          Image URL (optional)
                        </IonLabel>
                        <IonInput
                          value={badgeImageUrl}
                          placeholder="https://..."
                          className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm"
                          onIonInput={(e) => setBadgeImageUrl(e.detail.value ?? '')}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <IonLabel className="mb-1 block text-xs text-neutral-400">
                            Free Badge?
                          </IonLabel>
                          <div className="flex items-center gap-2">
                            <IonToggle
                              checked={badgeIsFree}
                              onIonChange={(e) => setBadgeIsFree(e.detail.checked)}
                            />
                            <span className="text-sm text-neutral-400">
                              {badgeIsFree ? 'Free for all users' : 'Premium (paid)'}
                            </span>
                          </div>
                        </div>
                        <div>
                          <IonLabel className="mb-1 block text-xs text-neutral-400">
                            Expires At
                          </IonLabel>
                          <IonDatetimeButton datetime="badge-expiry">
                            <IonDatetime
                              id="badge-expiry"
                              value={badgeExpiresAt}
                              onIonChange={(e) =>
                                setBadgeExpiresAt(
                                  typeof e.detail.value === 'string'
                                    ? e.detail.value
                                    : badgeExpiresAt,
                                )
                              }
                            />
                          </IonDatetimeButton>
                        </div>
                      </div>

                      <IonButton
                        expand="block"
                        color="primary"
                        disabled={!badgeName.trim() || !badgeIdInput.trim()}
                        onClick={() => {
                          if (!badgeName.trim() || !badgeIdInput.trim()) return;
                          generateLimitedBadgeAction({
                            badgeName: badgeName.trim(),
                            badgeId: badgeIdInput.trim(),
                            description: badgeDescription.trim(),
                            imageUrl: badgeImageUrl.trim(),
                            isFree: badgeIsFree,
                            expiresAt: badgeExpiresAt,
                            createdBy: user?.id ?? 'unknown',
                          });
                          // Reset form
                          setBadgeName('');
                          setBadgeIdInput('');
                          setBadgeDescription('');
                          setBadgeImageUrl('');
                          setBadgeIsFree(true);
                          setBadgeExpiresAt(
                            new Date(Date.now() + 30 * 86400000).toISOString(),
                          );
                        }}
                      >
                        <IonIcon icon={ribbonOutline} slot="start" />
                        Generate Badge
                      </IonButton>
                    </div>
                  </IonCardContent>
                </IonCard>

                {/* ── Active Limited Badges List ─────────────────────────── */}
                <IonCard className="rounded-2xl border border-neutral-800 bg-neutral-900/60 shadow-lg">
                  <IonCardHeader>
                    <IonCardTitle className="text-base text-neutral-200">
                      Active Limited Badges ({limitedBadges.length})
                    </IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    {limitedBadges.length === 0 ? (
                      <p className="py-4 text-center text-sm text-neutral-500">
                        No limited badges have been created yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {limitedBadges.map((badge) => (
                          <div
                            key={badge.id}
                            className="flex flex-col gap-2 rounded-xl border border-neutral-800 bg-neutral-800/40 p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <IonBadge color="tertiary">{badge.badgeId}</IonBadge>
                                <span className="font-semibold text-neutral-200">
                                  {badge.badgeName}
                                </span>
                              </div>
                              {badge.description && (
                                <p className="mt-0.5 text-xs text-neutral-400">
                                  {badge.description}
                                </p>
                              )}
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                                <span>
                                  <IonIcon icon={timeOutline} className="mr-0.5" />
                                  Expires:{' '}
                                  {new Date(badge.expiresAt).toLocaleDateString()}
                                </span>
                                <span>
                                  {badge.isFree ? (
                                    <IonBadge color="success">Free</IonBadge>
                                  ) : (
                                    <IonBadge color="warning">Premium</IonBadge>
                                  )}
                                </span>
                              </div>
                            </div>
                            <IonButton
                              size="small"
                              color="danger"
                              fill="outline"
                              onClick={() => revokeLimitedBadge(badge.id)}
                            >
                              <IonIcon icon={trashOutline} slot="start" />
                              Revoke
                            </IonButton>
                          </div>
                        ))}
                      </div>
                    )}
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>
          )}
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default AdminPanel;