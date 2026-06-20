import React, { useEffect, useMemo, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonChip,
  IonAvatar,
  IonText,
  IonRefresher,
  IonRefresherContent,
  IonBadge,
  useIonRouter,
  type RefresherEventDetail,
} from '@ionic/react';
import {
  searchOutline,
  peopleOutline,
  globeOutline,
  lockClosedOutline,
  eyeOffOutline,
  addOutline,
  checkmarkOutline,
  trendingUpOutline,
  chevronForwardOutline,
  gridOutline,
  listOutline,
  flashOutline,
  sparklesOutline,
  filterOutline,
  chatbubbleEllipsesOutline,
} from 'ionicons/icons';
import {
  useExploreStore,
  type CommunityGroup,
  type RecommendedUser,
  type GroupVisibility,
} from '../../store/exploreStore';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatMemberCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
}

const VISIBILITY_LABELS: Record<GroupVisibility, { label: string; icon: string; color: string }> = {
  public: { label: 'Public', icon: globeOutline, color: 'text-emerald-500' },
  private: { label: 'Private', icon: lockClosedOutline, color: 'text-amber-500' },
  secret: { label: 'Secret', icon: eyeOffOutline, color: 'text-rose-500' },
};

const SCOPE_OPTIONS: Array<{ value: string; label: string; icon: string }> = [
  { value: 'all', label: 'All', icon: searchOutline },
  { value: 'users', label: 'Users', icon: peopleOutline },
  { value: 'communities', label: 'Communities', icon: globeOutline },
  { value: 'marketplace', label: 'Marketplace', icon: gridOutline },
];

// ─── Community Group Card ─────────────────────────────────────────────────────

const GroupCard: React.FC<{
  group: CommunityGroup;
  onJoin: (id: string) => void;
  onClick: (id: string) => void;
}> = ({ group, onJoin, onClick }) => {
  const vis = VISIBILITY_LABELS[group.visibility];

  return (
    <div
      className="relative flex-shrink-0 w-56 rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 cursor-pointer active:scale-[0.97] transition-transform"
      onClick={() => onClick(group.id)}
    >
      {/* Cover */}
      <div className="relative h-24 overflow-hidden">
        <img
          src={group.coverUrl}
          alt={group.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />
      </div>

      {/* Avatar overlay */}
      <div className="absolute top-12 left-3">
        <IonAvatar className="w-12 h-12 border-2 border-neutral-800 rounded-full shadow-lg">
          <img src={group.avatarUrl} alt={group.name} />
        </IonAvatar>
      </div>

      {/* Body */}
      <div className="px-3 pt-8 pb-3">
        <h3 className="text-sm font-bold text-white line-clamp-1">{group.name}</h3>
        <p className="text-xs text-neutral-400 line-clamp-2 mt-0.5 leading-relaxed">
          {group.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {group.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400"
            >
              #{t}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-2.5">
          <div className="flex items-center gap-1.5">
            <IonIcon icon={vis.icon} className={`text-sm ${vis.color}`} />
            <span className={`text-[10px] font-medium ${vis.color}`}>{vis.label}</span>
            <span className="text-xs text-neutral-500">· {formatMemberCount(group.memberCount)}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onJoin(group.id);
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
              group.isMember
                ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30'
                : 'bg-purple-600 text-white hover:bg-purple-500'
            }`}
          >
            <IonIcon icon={group.isMember ? checkmarkOutline : addOutline} className="text-xs" />
            {group.isMember ? 'Joined' : 'Join'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Recommended User Card ────────────────────────────────────────────────────

const RecommendedUserCard: React.FC<{
  user: RecommendedUser;
  onClick: (id: string) => void;
}> = ({ user, onClick }) => (
  <div
    className="flex items-center gap-3 p-3 bg-neutral-900 border border-neutral-800 rounded-xl cursor-pointer active:scale-[0.98] transition-transform"
    onClick={() => onClick(user.id)}
  >
    <IonAvatar className="w-12 h-12 flex-shrink-0">
      <img src={user.avatarUrl} alt={user.name} />
    </IonAvatar>

    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <h4 className="text-sm font-semibold text-white truncate">{user.name}</h4>
        <span className="text-[10px] font-medium text-purple-400 bg-purple-600/20 px-1.5 py-0.5 rounded">
          R{user.rankNumber}
        </span>
        <span className="text-[10px] font-medium text-amber-400 bg-amber-600/20 px-1.5 py-0.5 rounded">
          {user.tierName}
        </span>
      </div>
      <p className="text-xs text-neutral-400 truncate mt-0.5">{user.bio}</p>
      <p className="text-[10px] text-neutral-500 mt-0.5">
        {user.mutualConnections} mutual connection{user.mutualConnections !== 1 ? 's' : ''}
      </p>
    </div>

    <IonIcon icon={chevronForwardOutline} className="text-neutral-500 text-lg flex-shrink-0" />
  </div>
);

// ─── Main Explore Page ────────────────────────────────────────────────────────

const ExploreMain: React.FC = () => {
  const router = useIonRouter();

  // ─── Store ──────────────────────────────────────────────────────────────
  const {
    groups,
    recommendedUsers,
    filters,
    isLoading,
    seedMockData,
    setSearchQuery,
    setSearchScope,
    setVisibilityFilter,
    setSortBy,
    toggleGroupMembership,
    getFilteredGroups,
    getRecommendedUsers,
  } = useExploreStore();

  // ─── Effects ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (groups.length === 0) {
      seedMockData();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Derived data ───────────────────────────────────────────────────────
  const filteredGroups = useMemo(() => getFilteredGroups(), [filters, groups, getFilteredGroups]);
  const users = useMemo(() => getRecommendedUsers(), [getRecommendedUsers]);

  const hasActiveFilters =
    filters.query.trim() !== '' || filters.visibilityFilter !== null;

  // ─── Handlers ───────────────────────────────────────────────────────────
  const handleRefresh = async (e: CustomEvent<RefresherEventDetail>) => {
    seedMockData();
    e.detail.complete();
  };

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery],
  );

  const handleGroupClick = (groupId: string) => {
    // Future: navigate to group detail
    console.log('Group clicked:', groupId);
  };

  const handleUserClick = (userId: string) => {
    // Future: navigate to user profile
    router.push(`/Profile/${userId}`);
  };

  // ─── Render: Scope = all or users ───────────────────────────────────────
  const showUsersSection = filters.scope === 'all' || filters.scope === 'users';
  const showCommunitiesSection =
    filters.scope === 'all' || filters.scope === 'communities';

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="px-2">
          <IonTitle>Explore</IonTitle>
          <IonButtons slot="end">
            <IonButton
              onClick={() => useExploreStore.getState().resetFilters()}
              disabled={!hasActiveFilters}
            >
              <IonIcon icon={filterOutline} slot="icon-only" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding-bottom">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* ── Search Bar ──────────────────────────────────────────────────── */}
        <div className="px-4 pt-2 pb-1">
          <IonSearchbar
            value={filters.query}
            onIonInput={(e) => handleSearch(e.detail.value ?? '')}
            placeholder="Search users, communities, marketplace..."
            className="rounded-xl"
            debounce={300}
          />
        </div>

        {/* ── Scope Segments ──────────────────────────────────────────────── */}
        <div className="px-4 pb-3">
          <IonSegment
            value={filters.scope}
            onIonChange={(e) =>
              setSearchScope((e.detail.value as 'all' | 'users' | 'communities' | 'marketplace') ?? 'all')
            }
            className="rounded-xl"
          >
            {SCOPE_OPTIONS.map((opt) => (
              <IonSegmentButton key={opt.value} value={opt.value}>
                <IonIcon icon={opt.icon} />
                <IonLabel className="text-xs">{opt.label}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </div>

        {/* ── Community Filters Row ───────────────────────────────────────── */}
        {(showCommunitiesSection || filters.scope === 'all') && (
          <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <IonChip
              color={filters.visibilityFilter === null ? 'primary' : 'medium'}
              onClick={() => setVisibilityFilter(null)}
              className="text-xs"
            >
              <IonIcon icon={globeOutline} />
              <IonLabel>All</IonLabel>
            </IonChip>
            <IonChip
              color={filters.visibilityFilter === 'public' ? 'primary' : 'medium'}
              onClick={() => setVisibilityFilter('public')}
              className="text-xs"
            >
              <IonIcon icon={globeOutline} />
              <IonLabel>Public</IonLabel>
            </IonChip>
            <IonChip
              color={filters.visibilityFilter === 'private' ? 'primary' : 'medium'}
              onClick={() => setVisibilityFilter('private')}
              className="text-xs"
            >
              <IonIcon icon={lockClosedOutline} />
              <IonLabel>Private</IonLabel>
            </IonChip>
            <IonChip
              color={filters.visibilityFilter === 'secret' ? 'primary' : 'medium'}
              onClick={() => setVisibilityFilter('secret')}
              className="text-xs"
            >
              <IonIcon icon={eyeOffOutline} />
              <IonLabel>Secret</IonLabel>
            </IonChip>

            <IonChip
              color={filters.sortBy === 'members' ? 'primary' : 'medium'}
              onClick={() =>
                setSortBy(filters.sortBy === 'members' ? 'relevance' : 'members')
              }
              className="text-xs"
            >
              <IonIcon icon={trendingUpOutline} />
              <IonLabel>Most Members</IonLabel>
            </IonChip>
          </div>
        )}

        {/* ── Loading State ───────────────────────────────────────────────── */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
          </div>
        )}

        {/* ================================================================
            RECOMMENDED USERS SECTION
            ================================================================ */}
        {showUsersSection && users.length > 0 && !isLoading && (
          <div className="mb-5">
            <div className="flex items-center justify-between px-4 pb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                <IonIcon icon={sparklesOutline} className="text-purple-500" />
                Recommended for You
              </h2>
              <IonText color="medium" className="text-xs">
                AI-curated
              </IonText>
            </div>
            <div className="px-4 space-y-2">
              {users.map((u) => (
                <RecommendedUserCard
                  key={u.id}
                  user={u}
                  onClick={handleUserClick}
                />
              ))}
            </div>
          </div>
        )}

        {/* ================================================================
            COMMUNITIES / GROUPS SECTION (Horizontal Scroll Grid)
            ================================================================ */}
        {showCommunitiesSection && !isLoading && (
          <div className="mb-5">
            <div className="flex items-center justify-between px-4 pb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                <IonIcon icon={peopleOutline} className="text-purple-500" />
                Communities
                <span className="text-xs font-normal text-neutral-400 ml-1">
                  ({filteredGroups.length})
                </span>
              </h2>
              {filters.scope === 'communities' && filteredGroups.length > 0 && (
                <IonText color="medium" className="text-xs">
                  {filters.visibilityFilter ?? 'All'} ·{' '}
                  {filters.sortBy === 'members' ? 'Most Members' : 'Relevance'}
                </IonText>
              )}
            </div>

            {/* Empty state for communities */}
            {filteredGroups.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 px-8 text-center">
                <IonIcon
                  icon={peopleOutline}
                  className="text-5xl text-neutral-300 dark:text-neutral-600 mb-3"
                />
                <h3 className="text-sm font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                  No communities found
                </h3>
                <p className="text-xs text-neutral-400 dark:text-neutral-500">
                  {filters.query
                    ? 'Try a different search term.'
                    : 'No groups match the selected filters.'}
                </p>
              </div>
            )}

            {/* Horizontal scrolling grid */}
            {filteredGroups.length > 0 && (
              <div className="flex overflow-x-auto px-4 pb-2 gap-3 scrollbar-hide">
                {filteredGroups.map((g) => (
                  <GroupCard
                    key={g.id}
                    group={g}
                    onJoin={toggleGroupMembership}
                    onClick={handleGroupClick}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            MARKETPLACE SNIPPET (when scope is 'all')
            ================================================================ */}
        {filters.scope === 'all' && !isLoading && (
          <div className="px-4 mb-6">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                <IonIcon icon={gridOutline} className="text-purple-500" />
                Marketplace
              </h2>
              <button
                onClick={() => router.push('/Marketplace')}
                className="flex items-center gap-1 text-xs text-purple-400 font-medium"
              >
                Browse All
                <IonIcon icon={chevronForwardOutline} className="text-xs" />
              </button>
            </div>

            <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 border border-neutral-700 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-purple-600/20 flex items-center justify-center">
                  <IonIcon icon={gridOutline} className="text-2xl text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white">Buy & Sell with UCA Community</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Browse classifieds, find deals, and connect with sellers directly.
                  </p>
                </div>
                <IonIcon icon={chevronForwardOutline} className="text-neutral-500 text-lg" />
              </div>
            </div>
          </div>
        )}

        {/* ── Spacer ──────────────────────────────────────────────────────── */}
        <div className="h-8" />
      </IonContent>
    </IonPage>
  );
};

export default ExploreMain;