import React, { useEffect, useMemo } from 'react';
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
  IonCard,
  IonAvatar,
  IonText,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  IonSelect,
  IonSelectOption,
  useIonRouter,
  type RefresherEventDetail,
} from '@ionic/react';
import {
  calendarOutline,
  listOutline,
  addCircleOutline,
  peopleOutline,
  chatbubbleOutline,
  eyeOutline,
  flameOutline,
  trendingUpOutline,
  timeOutline,
  locationOutline,
  chevronForwardOutline,
  filterOutline,
} from 'ionicons/icons';
import { useEventStore, type ClubEvent, type EventsViewMode } from '../../store/eventStore';

// ─── Constants ───────────────────────────────────────────────────────────────

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'date-asc', label: 'Date ↑' },
  { value: 'date-desc', label: 'Date ↓' },
  { value: 'hotness', label: '🔥 Trending' },
  { value: 'rsvp-count', label: '🥇 Most RSVPs' },
];

const DATE_RANGE_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'this-week', label: 'This Week' },
  { value: 'this-month', label: 'This Month' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const dateStr = start.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startTime = start.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTime = end.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dateStr} · ${startTime} – ${endTime}`;
}

function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

// ─── Highlighted Event Card ──────────────────────────────────────────────────

const HighlightedEventCard: React.FC<{ event: ClubEvent; onClick: () => void }> = ({
  event,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="relative flex-shrink-0 w-64 h-44 rounded-2xl overflow-hidden mr-3 text-left focus:outline-none focus:ring-2 focus:ring-purple-500"
  >
    {/* Background image */}
    <img
      src={event.coverImageUrl}
      alt={event.title}
      className="absolute inset-0 w-full h-full object-cover"
    />

    {/* Gradient overlay */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

    {/* Hotness badge */}
    <div className="absolute top-2 right-2 flex items-center gap-1 bg-purple-600/90 backdrop-blur-sm rounded-full px-2.5 py-1">
      <IonIcon icon={flameOutline} className="text-yellow-400 text-sm" />
      <span className="text-white text-xs font-semibold">{event.hotnessScore.toFixed(0)}</span>
    </div>

    {/* Content */}
    <div className="absolute bottom-0 left-0 right-0 p-3">
      <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2 mb-1">
        {event.title}
      </h3>
      <p className="text-white/70 text-xs flex items-center gap-1">
        <IonIcon icon={timeOutline} className="text-xs" />
        {formatEventDate(event.dateTime)}
      </p>
      <div className="flex items-center gap-3 mt-1.5 text-white/60 text-xs">
        <span className="flex items-center gap-0.5">
          <IonIcon icon={peopleOutline} className="text-xs" />
          {event.totalRsvps}
        </span>
        <span className="flex items-center gap-0.5">
          <IonIcon icon={chatbubbleOutline} className="text-xs" />
          {event.commentsCount}
        </span>
        <span className="flex items-center gap-0.5">
          <IonIcon icon={eyeOutline} className="text-xs" />
          {event.viewsCount}
        </span>
      </div>
    </div>
  </button>
);

// ─── Standard Event Card (List mode) ─────────────────────────────────────────

const EventListItem: React.FC<{ event: ClubEvent; onClick: () => void }> = ({
  event,
  onClick,
}) => {
  const daysLeft = daysUntil(event.dateTime);

  return (
    <IonCard
      className="mb-3 rounded-xl overflow-hidden shadow-md"
      onClick={onClick}
      button
    >
      <div className="flex flex-col sm:flex-row">
        {/* Cover image */}
        <div className="relative w-full sm:w-32 h-28 sm:h-auto flex-shrink-0">
          <img
            src={event.coverImageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          {daysLeft >= 0 && daysLeft <= 7 && (
            <div className="absolute top-1 left-1 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm text-neutral-800 dark:text-neutral-100 line-clamp-1">
              {event.title}
            </h3>
            {(event.isHighlighted || event.isAutoHighlighted) && (
              <IonIcon
                icon={trendingUpOutline}
                className="text-purple-500 text-lg flex-shrink-0"
              />
            )}
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-1">
            {event.description}
          </p>

          <div className="flex items-center gap-3 mt-2 text-xs text-neutral-500 dark:text-neutral-400 flex-wrap">
            <span className="flex items-center gap-1">
              <IonIcon icon={timeOutline} className="text-sm" />
              {formatTimeRange(event.dateTime, event.endDateTime)}
            </span>
            <span className="flex items-center gap-1">
              <IonIcon icon={locationOutline} className="text-sm" />
              {event.location}
            </span>
          </div>

          {/* Organizer + RSVP stats */}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <IonAvatar className="w-5 h-5">
                <img src={event.organizerAvatar} alt={event.organizerName} />
              </IonAvatar>
              <span className="text-xs text-neutral-600 dark:text-neutral-300">
                {event.organizerName}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400">
                <IonIcon icon={peopleOutline} />
                {event.goingCount} going
              </span>
              {event.hotnessScore > 0 && (
                <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                  <IonIcon icon={flameOutline} />
                  {event.hotnessScore.toFixed(0)}
                </span>
              )}
            </div>
          </div>

          {/* Collaborator chips */}
          {event.collaborators.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              {event.collaborators.map((col) => (
                <IonChip key={col.id} className="h-6 text-[10px] m-0">
                  <IonAvatar className="w-4 h-4">
                    <img src={col.avatarUrl} alt={col.name} />
                  </IonAvatar>
                  <IonLabel className="text-[10px]">{col.name}</IonLabel>
                </IonChip>
              ))}
            </div>
          )}
        </div>
      </div>
    </IonCard>
  );
};

// ─── Calendar-style Event Card ───────────────────────────────────────────────

const CalendarEventCard: React.FC<{ event: ClubEvent; onClick: () => void }> = ({
  event,
  onClick,
}) => {
  const d = new Date(event.dateTime);
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const day = d.getDate();

  return (
    <div
      className="flex items-start gap-3 p-3 bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 mb-2 cursor-pointer active:scale-[0.98] transition-transform"
      onClick={onClick}
    >
      {/* Calendar date badge */}
      <div className="flex flex-col items-center justify-center w-12 h-14 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex-shrink-0">
        <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-300 uppercase leading-none">
          {month}
        </span>
        <span className="text-lg font-bold text-purple-700 dark:text-purple-200 leading-none mt-0.5">
          {day}
        </span>
      </div>

      {/* Event details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 line-clamp-1">
          {event.title}
        </h4>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-1">
          {formatTimeRange(event.dateTime, event.endDateTime)}
        </p>
        <div className="flex items-center gap-2 mt-1 text-xs text-neutral-400">
          <span className="flex items-center gap-0.5">
            <IonIcon icon={peopleOutline} className="text-xs" />
            {event.totalRsvps}
          </span>
          {event.hotnessScore > 0 && (
            <span className="flex items-center gap-0.5 text-amber-500">
              <IonIcon icon={flameOutline} className="text-xs" />
              {event.hotnessScore.toFixed(0)}
            </span>
          )}
        </div>
      </div>

      <IonIcon icon={chevronForwardOutline} className="text-neutral-400 text-lg flex-shrink-0 mt-1" />
    </div>
  );
};

// ─── Main Events Page ────────────────────────────────────────────────────────

const EventsMain: React.FC = () => {
  const router = useIonRouter();

  // ─── Store ──────────────────────────────────────────────────────────────
  const {
    clubEvents,
    viewMode,
    filters,
    isLoading,
    error,
    seedInitialData,
    setViewMode,
    setFilters,
    resetFilters,
    getHighlightedEvents,
    getFilteredEvents,
  } = useEventStore();

  // ─── Effects ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (clubEvents.length === 0) {
      seedInitialData();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Derived data ───────────────────────────────────────────────────────
  const highlightedEvents = useMemo(() => getHighlightedEvents(), [clubEvents, getHighlightedEvents]);
  const filteredEvents = useMemo(() => getFilteredEvents(), [filters, clubEvents, getFilteredEvents]);

  // ─── Handlers ───────────────────────────────────────────────────────────
  const handleRefresh = async (e: CustomEvent<RefresherEventDetail>) => {
    seedInitialData();
    e.detail.complete();
  };

  const handleCreateEvent = () => {
    router.push('/Events/CreateEvent');
  };

  const handleEventClick = (eventId: string) => {
    router.push(`/Events/EventDetail/${eventId}`);
  };

  const handleSearch = (query: string) => {
    setFilters({ searchQuery: query });
  };

  // ─── Filter Active Indicator ────────────────────────────────────────────
  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.dateRange !== 'all' ||
    filters.sortBy !== 'date-asc' ||
    filters.showHighlightedOnly ||
    filters.locationFilter.trim() !== '';

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="px-2">
          <IonTitle>Events</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => resetFilters()} disabled={!hasActiveFilters}>
              <IonIcon icon={filterOutline} slot="icon-only" />
            </IonButton>
            <IonButton routerLink="/Events/CreateEvent">
              <IonIcon icon={addCircleOutline} slot="icon-only" />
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
            value={filters.searchQuery}
            onIonInput={(e) => handleSearch(e.detail.value ?? '')}
            placeholder="Search events..."
            className="rounded-xl"
          />
        </div>

        {/* ── Filters Row ─────────────────────────────────────────────────── */}
        <div className="px-4 pb-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <IonSelect
            value={filters.sortBy}
            placeholder="Sort"
            onIonChange={(e) => setFilters({ sortBy: e.detail.value as 'date-asc' | 'date-desc' | 'hotness' | 'rsvp-count' })}
            interface="popover"
            className="text-xs min-w-[100px]"
          >
            {SORT_OPTIONS.map((opt) => (
              <IonSelectOption key={opt.value} value={opt.value}>
                {opt.label}
              </IonSelectOption>
            ))}
          </IonSelect>

          <IonSelect
            value={filters.dateRange}
            placeholder="Date"
            onIonChange={(e) => setFilters({ dateRange: e.detail.value as 'all' | 'today' | 'this-week' | 'this-month' | 'custom' })}
            interface="popover"
            className="text-xs min-w-[90px]"
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <IonSelectOption key={opt.value} value={opt.value}>
                {opt.label}
              </IonSelectOption>
            ))}
          </IonSelect>

          <IonChip
            color={filters.showHighlightedOnly ? 'primary' : 'medium'}
            onClick={() => setFilters({ showHighlightedOnly: !filters.showHighlightedOnly })}
            className="text-xs"
          >
            <IonIcon icon={trendingUpOutline} />
            <IonLabel>Highlighted</IonLabel>
          </IonChip>
        </div>

        {/* ── View Mode Toggle ────────────────────────────────────────────── */}
        <div className="px-4 pb-3">
          <IonSegment
            value={viewMode}
            onIonChange={(e) => setViewMode(e.detail.value as EventsViewMode)}
            className="rounded-xl"
          >
            <IonSegmentButton value="list">
              <IonIcon icon={listOutline} />
              <IonLabel>List</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="calendar">
              <IonIcon icon={calendarOutline} />
              <IonLabel>Calendar</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {/* ── Loading State ───────────────────────────────────────────────── */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
          </div>
        )}

        {/* ── Error State ─────────────────────────────────────────────────── */}
        {error && (
          <div className="mx-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* ── Empty State ─────────────────────────────────────────────────── */}
        {!isLoading && filteredEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <IonIcon
              icon={calendarOutline}
              className="text-6xl text-neutral-300 dark:text-neutral-600 mb-4"
            />
            <h2 className="text-lg font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
              No events found
            </h2>
            <p className="text-sm text-neutral-400 dark:text-neutral-500 mb-4">
              {hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Create the first event to get started!'}
            </p>
            {!hasActiveFilters && (
              <IonButton routerLink="/Events/CreateEvent" color="primary">
                <IonIcon icon={addCircleOutline} slot="start" />
                Create Event
              </IonButton>
            )}
          </div>
        )}

        {/* ── Highlighted Events (horizontal scroll) ──────────────────────── */}
        {highlightedEvents.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between px-4 pb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                <IonIcon icon={trendingUpOutline} className="text-purple-500" />
                Highlighted Events
              </h2>
              <IonText color="medium" className="text-xs">
                Top {highlightedEvents.length}
              </IonText>
            </div>
            <div className="flex overflow-x-auto px-4 pb-2 scrollbar-hide">
              {highlightedEvents.slice(0, 10).map((evt) => (
                <HighlightedEventCard
                  key={evt.id}
                  event={evt}
                  onClick={() => handleEventClick(evt.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── List View ───────────────────────────────────────────────────── */}
        {!isLoading && viewMode === 'list' && filteredEvents.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100">
                {hasActiveFilters ? 'Filtered Events' : 'All Events'}
              </h2>
              <span className="text-xs text-neutral-400">
                {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
              </span>
            </div>
            {filteredEvents.map((evt) => (
              <EventListItem
                key={evt.id}
                event={evt}
                onClick={() => handleEventClick(evt.id)}
              />
            ))}
          </div>
        )}

        {/* ── Calendar View ──────────────────────────────────────────────── */}
        {!isLoading && viewMode === 'calendar' && filteredEvents.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-100">
                <IonIcon icon={calendarOutline} className="mr-1" />
                Calendar View
              </h2>
              <span className="text-xs text-neutral-400">
                {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
              </span>
            </div>
            {filteredEvents.map((evt) => (
              <CalendarEventCard
                key={evt.id}
                event={evt}
                onClick={() => handleEventClick(evt.id)}
              />
            ))}
          </div>
        )}

        {/* Spacer for FAB */}
        <div className="h-20" />
      </IonContent>

      {/* ── FAB: Quick Create ─────────────────────────────────────────────── */}
      <IonFab slot="fixed" vertical="bottom" horizontal="end" className="mb-4 mr-4">
        <IonFabButton onClick={handleCreateEvent} color="primary">
          <IonIcon icon={addCircleOutline} />
        </IonFabButton>
      </IonFab>
    </IonPage>
  );
};

export default EventsMain;