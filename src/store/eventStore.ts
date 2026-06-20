import { create } from 'zustand';

// ─── Event Core Types ─────────────────────────────────────────────────────────

export type RsvpStatus = 'going' | 'maybe' | 'not-going';

export interface EventCollaborator {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface LimitedEditionReward {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  isFree: boolean;
  price: number;
  expiresAt: string; // ISO date
}

export interface ClubEvent {
  id: string;
  title: string;
  description: string;
  dateTime: string; // ISO date string
  endDateTime: string;
  location: string;
  coverImageUrl: string;
  organizerId: string;
  organizerName: string;
  organizerAvatar: string;

  // Collaborators
  collaborators: EventCollaborator[];

  // RSVP tracking
  goingCount: number;
  maybeCount: number;
  notGoingCount: number;
  totalRsvps: number;
  userRsvp: RsvpStatus | null;

  // Engagement metrics
  commentsCount: number;
  viewsCount: number;
  sharesCount: number;

  // Highlighting
  isHighlighted: boolean;
  isAutoHighlighted: boolean;
  hotnessScore: number;

  // Limited edition reward link (optional)
  linkedRewardId: string | null;

  // Timestamps
  createdAt: number; // ms
  updatedAt: number;
}

// ─── RSVP tracking metrics per user ──────────────────────────────────────────

export interface UserRsvpMetrics {
  totalEventsAttended: number;
  totalEventsMaybe: number;
  totalEventsDeclined: number;
  eventsHosted: number;
  currentMonthRsvps: number;
  streakDays: number;
}

// ─── Filter configuration ────────────────────────────────────────────────────

export interface EventFilters {
  searchQuery: string;
  dateRange: 'all' | 'today' | 'this-week' | 'this-month' | 'custom';
  customStartDate: string | null;
  customEndDate: string | null;
  sortBy: 'date-asc' | 'date-desc' | 'hotness' | 'rsvp-count';
  categoryFilter: string[]; // tags / categories to include
  organizerFilter: string[]; // specific organizers
  locationFilter: string;
  showHighlightedOnly: boolean;
}

// ─── View mode for EventsMain ────────────────────────────────────────────────

export type EventsViewMode = 'list' | 'calendar';

// ─── Hotness algorithm constants ─────────────────────────────────────────────

const HOTNESS_RSVP_WEIGHT = 3;
const HOTNESS_COMMENTS_WEIGHT = 2;
const HOTNESS_VIEWS_WEIGHT = 1;

/**
 * Calculate the collaborator multiplier based on the number of collaborators.
 * Each collaborator beyond the first adds a 0.15 multiplier boost, capped at 3.0.
 */
function getCollaboratorMultiplier(collaboratorCount: number): number {
  if (collaboratorCount <= 0) return 1.0;
  return Math.min(3.0, 1.0 + collaboratorCount * 0.15);
}

/**
 * Compute a hotness score for event highlighting.
 * Formula: (Total RSVPs * 3) + (Comments Count * 2) + (Views Count) + (Collaborator Multiplier)
 */
export function calculateHotnessScore(event: Pick<ClubEvent, 'goingCount' | 'maybeCount' | 'commentsCount' | 'viewsCount' | 'collaborators'>): number {
  const totalRsvps = event.goingCount + event.maybeCount;
  const collabMultiplier = getCollaboratorMultiplier(event.collaborators.length);

  return (
    totalRsvps * HOTNESS_RSVP_WEIGHT +
    event.commentsCount * HOTNESS_COMMENTS_WEIGHT +
    event.viewsCount * HOTNESS_VIEWS_WEIGHT +
    collabMultiplier
  );
}

// ─── Filter defaults ─────────────────────────────────────────────────────────

const DEFAULT_FILTERS: EventFilters = {
  searchQuery: '',
  dateRange: 'all',
  customStartDate: null,
  customEndDate: null,
  sortBy: 'date-asc',
  categoryFilter: [],
  organizerFilter: [],
  locationFilter: '',
  showHighlightedOnly: false,
};

const DEFAULT_RSVP_METRICS: UserRsvpMetrics = {
  totalEventsAttended: 0,
  totalEventsMaybe: 0,
  totalEventsDeclined: 0,
  eventsHosted: 0,
  currentMonthRsvps: 0,
  streakDays: 0,
};

// ─── Mock data generator ─────────────────────────────────────────────────────

const ORGANIZERS = [
  { id: 'org-1', name: 'Tech Club', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tech' },
  { id: 'org-2', name: 'Art Society', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Art' },
  { id: 'org-3', name: 'Music Collective', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Music' },
  { id: 'org-4', name: 'Sports Union', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sports' },
  { id: 'org-5', name: 'Debate League', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Debate' },
  { id: 'org-6', name: 'Photography Circle', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Photo' },
];

const COLLABORATORS_POOL: EventCollaborator[] = [
  { id: 'col-1', name: 'Alice Wang', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice' },
  { id: 'col-2', name: 'Bob Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob' },
  { id: 'col-3', name: 'Carol Davis', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol' },
  { id: 'col-4', name: 'Dan Kim', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dan' },
  { id: 'col-5', name: 'Eve Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eve' },
];

const EVENT_TITLES = [
  'Annual Hackathon 2026',
  'Watercolor Workshop',
  'Jazz Night: Open Mic',
  'Basketball Tournament',
  'Debate: AI Ethics',
  'Photography Walk: Downtown',
  'Code & Coffee Morning',
  'Art Exhibition Opening',
  'Music Production Masterclass',
  'Charity Run for Education',
  'Film Screening: Indie Night',
  'Startup Pitch Competition',
  'Yoga in the Park',
  'Book Club: Monthly Meetup',
  'Game Development Jam',
];

const EVENT_DESCRIPTIONS = [
  'Join us for an exciting 48-hour hackathon! Build innovative projects, network with fellow developers, and compete for amazing prizes.',
  'Learn watercolor painting techniques from professional artists. All materials provided. Suitable for beginners and intermediate artists.',
  'Bring your instrument or just your voice! Our monthly open mic night welcomes all genres. Sign up at the door.',
  'Annual 3v3 basketball tournament. Register as a team or as a free agent. Prizes for top 3 teams.',
  'Debate on the ethical implications of artificial intelligence in modern society. Both sides welcome.',
  'Guided photography walk through downtown. Capture urban landscapes, architecture, and street life. All camera types welcome.',
  'Casual morning coding session with coffee. Work on your projects, collaborate, or just hang out with fellow devs.',
  'Opening reception for our annual art exhibition featuring works from local emerging artists.',
  'Learn music production techniques from industry professionals. Covers beat-making, mixing, and mastering.',
  '5K charity run supporting education initiatives. All fitness levels welcome. Medals for all participants.',
  'Independent film screening followed by Q&A with the directors. Popcorn and drinks provided.',
  'Pitch your startup idea to a panel of investors and mentors. Top pitch wins a mentorship package.',
  'Outdoor yoga session suitable for all levels. Bring your own mat. Morning session with refreshments.',
  'Discuss this month\'s selected book with fellow readers. Snacks and coffee provided.',
  'Collaborative game development over two days. Form teams, design, and build a playable game prototype.',
];

function generateMockEvents(count: number): ClubEvent[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const orgIdx = i % ORGANIZERS.length;
    const organizers = ORGANIZERS[orgIdx];
    const daysOffset = Math.floor(Math.random() * 30) - 5; // -5 to +25 days
    const collabCount = Math.floor(Math.random() * 4);
    const collaborators = COLLABORATORS_POOL.slice(0, collabCount);
    const going = Math.floor(Math.random() * 200);
    const maybe = Math.floor(Math.random() * 80);
    const comments = Math.floor(Math.random() * 50);
    const views = Math.floor(Math.random() * 1000);

    const event: ClubEvent = {
      id: `event-mock-${i}`,
      title: EVENT_TITLES[i % EVENT_TITLES.length],
      description: EVENT_DESCRIPTIONS[i % EVENT_DESCRIPTIONS.length],
      dateTime: new Date(now + daysOffset * 86400000).toISOString(),
      endDateTime: new Date(now + daysOffset * 86400000 + 2 * 3600000).toISOString(),
      location: ['Auditorium A', 'Room 301', 'Main Hall', 'Online (Zoom)', 'Campus Green'][Math.floor(Math.random() * 5)],
      coverImageUrl: `https://picsum.photos/seed/event${i}/800/400`,
      organizerId: organizers.id,
      organizerName: organizers.name,
      organizerAvatar: organizers.avatar,
      collaborators,
      goingCount: going,
      maybeCount: maybe,
      notGoingCount: Math.floor(Math.random() * 30),
      totalRsvps: going + maybe,
      userRsvp: null,
      commentsCount: comments,
      viewsCount: views,
      sharesCount: Math.floor(Math.random() * 20),
      isHighlighted: Math.random() > 0.85,
      isAutoHighlighted: Math.random() > 0.92,
      hotnessScore: 0, // calculated below
      linkedRewardId: Math.random() > 0.9 ? `reward-mock-${i}` : null,
      createdAt: now - Math.floor(Math.random() * 7 * 86400000),
      updatedAt: now,
    };

    // Calculate hotness
    event.hotnessScore = calculateHotnessScore(event);
    return event;
  });
}

// ─── Limited Edition Rewards (mock catalog) ──────────────────────────────────

export const MOCK_REWARDS: LimitedEditionReward[] = [
  {
    id: 'reward-1',
    title: 'Hackathon Champion Frame',
    description: 'Exclusive PFP frame for hackathon winners',
    imageUrl: 'https://picsum.photos/seed/reward1/200/200',
    isFree: true,
    price: 0,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
  },
  {
    id: 'reward-2',
    title: 'Art Exhibition Badge',
    description: 'Limited edition art exhibition badge',
    imageUrl: 'https://picsum.photos/seed/reward2/200/200',
    isFree: false,
    price: 1.99,
    expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
  },
  {
    id: 'reward-3',
    title: 'Music Festival Frame',
    description: 'Vibrant music festival profile frame',
    imageUrl: 'https://picsum.photos/seed/reward3/200/200',
    isFree: true,
    price: 0,
    expiresAt: new Date(Date.now() + 21 * 86400000).toISOString(),
  },
  {
    id: 'reward-4',
    title: 'Sports Champion Pack',
    description: 'Exclusive sports-themed customization pack',
    imageUrl: 'https://picsum.photos/seed/reward4/200/200',
    isFree: false,
    price: 2.99,
    expiresAt: new Date(Date.now() + 45 * 86400000).toISOString(),
  },
  {
    id: 'reward-5',
    title: 'Debate Elite Overlay',
    description: 'Premium debate champion icon overlay',
    imageUrl: 'https://picsum.photos/seed/reward5/200/200',
    isFree: true,
    price: 0,
    expiresAt: new Date(Date.now() + 10 * 86400000).toISOString(),
  },
];

// ─── Store Interface ─────────────────────────────────────────────────────────

export interface EventState {
  // Data
  clubEvents: ClubEvent[];
  userRsvpMetrics: UserRsvpMetrics;

  // Highlighted score cache (event id → hotness score)
  highlightedScoreCache: Record<string, number>;

  // Filter configuration
  filters: EventFilters;

  // View mode
  viewMode: EventsViewMode;

  // Loading
  isLoading: boolean;
  error: string | null;

  // Available rewards catalog
  availableRewards: LimitedEditionReward[];

  // ─── Event Actions ───
  setEvents: (events: ClubEvent[]) => void;
  addEvent: (event: ClubEvent) => void;
  updateEvent: (eventId: string, updates: Partial<ClubEvent>) => void;
  removeEvent: (eventId: string) => void;

  // ─── RSVP Actions ───
  setRsvp: (eventId: string, status: RsvpStatus | null) => void;
  updateRsvpMetrics: (metrics: Partial<UserRsvpMetrics>) => void;
  incrementRsvpStreak: () => void;

  // ─── Highlighting ───
  recalculateHotnessScores: () => void;
  getHighlightedEvents: () => ClubEvent[];
  getTopHighlightedEvents: (count: number) => ClubEvent[];

  // ─── Filter Actions ───
  setFilters: (filters: Partial<EventFilters>) => void;
  resetFilters: () => void;
  getFilteredEvents: () => ClubEvent[];

  // ─── View Mode ───
  setViewMode: (mode: EventsViewMode) => void;

  // ─── Loading ───
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // ─── Seed ───
  seedInitialData: () => void;
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useEventStore = create<EventState>()((set, get) => ({
  // Initial state
  clubEvents: [],
  userRsvpMetrics: { ...DEFAULT_RSVP_METRICS },
  highlightedScoreCache: {},
  filters: { ...DEFAULT_FILTERS },
  viewMode: 'list',
  isLoading: false,
  error: null,
  availableRewards: [...MOCK_REWARDS],

  // ─── Event CRUD ───────────────────────────────────────────────────────

  setEvents: (events) => {
    const scoreCache: Record<string, number> = {};
    for (const evt of events) {
      scoreCache[evt.id] = evt.hotnessScore;
    }
    set({ clubEvents: events, highlightedScoreCache: scoreCache });
  },

  addEvent: (event) =>
    set((state) => ({
      clubEvents: [event, ...state.clubEvents],
      highlightedScoreCache: {
        ...state.highlightedScoreCache,
        [event.id]: event.hotnessScore,
      },
    })),

  updateEvent: (eventId, updates) =>
    set((state) => {
      const updatedEvents = state.clubEvents.map((evt) =>
        evt.id === eventId ? { ...evt, ...updates } : evt,
      );
      // Recalculate hotness for the updated event if relevant fields changed
      const target = updatedEvents.find((e) => e.id === eventId);
      const scoreCache = { ...state.highlightedScoreCache };
      if (target) {
        const newScore = calculateHotnessScore(target);
        target.hotnessScore = newScore;
        scoreCache[eventId] = newScore;
      }
      return { clubEvents: updatedEvents, highlightedScoreCache: scoreCache };
    }),

  removeEvent: (eventId) =>
    set((state) => {
      const { [eventId]: _removed, ...remainingCache } = state.highlightedScoreCache;
      return {
        clubEvents: state.clubEvents.filter((e) => e.id !== eventId),
        highlightedScoreCache: remainingCache,
      };
    }),

  // ─── RSVP ─────────────────────────────────────────────────────────────

  setRsvp: (eventId, status) =>
    set((state) => {
      const updatedEvents = state.clubEvents.map((evt) => {
        if (evt.id !== eventId) return evt;

        // Decrement old RSVP counts
        let { goingCount, maybeCount, notGoingCount, totalRsvps } = evt;
        if (evt.userRsvp === 'going') {
          goingCount = Math.max(0, goingCount - 1);
          totalRsvps = Math.max(0, totalRsvps - 1);
        } else if (evt.userRsvp === 'maybe') {
          maybeCount = Math.max(0, maybeCount - 1);
          totalRsvps = Math.max(0, totalRsvps - 1);
        } else if (evt.userRsvp === 'not-going') {
          notGoingCount = Math.max(0, notGoingCount - 1);
        }

        // Increment new RSVP counts
        if (status === 'going') {
          goingCount += 1;
          totalRsvps += 1;
        } else if (status === 'maybe') {
          maybeCount += 1;
          totalRsvps += 1;
        } else if (status === 'not-going') {
          notGoingCount += 1;
        }

        // Recalculate hotness score
        const updated = {
          ...evt,
          userRsvp: status,
          goingCount,
          maybeCount,
          notGoingCount,
          totalRsvps,
        };
        updated.hotnessScore = calculateHotnessScore(updated);
        return updated;
      });

      // Update score cache
      const scoreCache = { ...state.highlightedScoreCache };
      const target = updatedEvents.find((e) => e.id === eventId);
      if (target) scoreCache[eventId] = target.hotnessScore;

      return { clubEvents: updatedEvents, highlightedScoreCache: scoreCache };
    }),

  updateRsvpMetrics: (metrics) =>
    set((state) => ({
      userRsvpMetrics: { ...state.userRsvpMetrics, ...metrics },
    })),

  incrementRsvpStreak: () =>
    set((state) => ({
      userRsvpMetrics: {
        ...state.userRsvpMetrics,
        streakDays: state.userRsvpMetrics.streakDays + 1,
      },
    })),

  // ─── Highlighting Engine ─────────────────────────────────────────────

  recalculateHotnessScores: () =>
    set((state) => {
      const updatedEvents = state.clubEvents.map((evt) => {
        const score = calculateHotnessScore(evt);
        return { ...evt, hotnessScore: score };
      });
      const scoreCache: Record<string, number> = {};
      for (const evt of updatedEvents) {
        scoreCache[evt.id] = evt.hotnessScore;
      }
      return {
        clubEvents: updatedEvents,
        highlightedScoreCache: scoreCache,
      };
    }),

  getHighlightedEvents: () => {
    const { clubEvents } = get();
    return clubEvents
      .filter((e) => e.isHighlighted || e.isAutoHighlighted)
      .sort((a, b) => b.hotnessScore - a.hotnessScore);
  },

  getTopHighlightedEvents: (count) => {
    const highlighted = get().getHighlightedEvents();
    return highlighted.slice(0, count);
  },

  // ─── Filters ─────────────────────────────────────────────────────────

  setFilters: (partial) =>
    set((state) => ({
      filters: { ...state.filters, ...partial },
    })),

  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  getFilteredEvents: () => {
    const { clubEvents, filters } = get();
    let filtered = [...clubEvents];

    // Search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q),
      );
    }

    // Date range
    const now = Date.now();
    if (filters.dateRange === 'today') {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);
      filtered = filtered.filter((e) => {
        const d = new Date(e.dateTime).getTime();
        return d >= todayStart.getTime() && d <= todayEnd.getTime();
      });
    } else if (filters.dateRange === 'this-week') {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      filtered = filtered.filter((e) => {
        const d = new Date(e.dateTime).getTime();
        return d >= weekStart.getTime() && d <= weekEnd.getTime();
      });
    } else if (filters.dateRange === 'this-month') {
      const monthStart = new Date(now);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      filtered = filtered.filter((e) => {
        const d = new Date(e.dateTime).getTime();
        return d >= monthStart.getTime() && d <= monthEnd.getTime();
      });
    } else if (filters.dateRange === 'custom') {
      if (filters.customStartDate) {
        filtered = filtered.filter((e) => new Date(e.dateTime).getTime() >= new Date(filters.customStartDate!).getTime());
      }
      if (filters.customEndDate) {
        filtered = filtered.filter((e) => new Date(e.dateTime).getTime() <= new Date(filters.customEndDate!).getTime());
      }
    }

    // Highlighted only
    if (filters.showHighlightedOnly) {
      filtered = filtered.filter((e) => e.isHighlighted || e.isAutoHighlighted);
    }

    // Location filter
    if (filters.locationFilter.trim()) {
      const loc = filters.locationFilter.toLowerCase();
      filtered = filtered.filter((e) => e.location.toLowerCase().includes(loc));
    }

    // Organizer filter
    if (filters.organizerFilter.length > 0) {
      filtered = filtered.filter((e) => filters.organizerFilter.includes(e.organizerId));
    }

    // Sort
    if (filters.sortBy === 'date-asc') {
      filtered.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    } else if (filters.sortBy === 'date-desc') {
      filtered.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
    } else if (filters.sortBy === 'hotness') {
      filtered.sort((a, b) => b.hotnessScore - a.hotnessScore);
    } else if (filters.sortBy === 'rsvp-count') {
      filtered.sort((a, b) => b.totalRsvps - a.totalRsvps);
    }

    return filtered;
  },

  // ─── View Mode ───────────────────────────────────────────────────────

  setViewMode: (mode) => set({ viewMode: mode }),

  // ─── Loading ─────────────────────────────────────────────────────────

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // ─── Seed ────────────────────────────────────────────────────────────

  seedInitialData: () => {
    const events = generateMockEvents(20);
    const scoreCache: Record<string, number> = {};
    for (const evt of events) {
      scoreCache[evt.id] = evt.hotnessScore;
    }
    set({
      clubEvents: events,
      highlightedScoreCache: scoreCache,
      userRsvpMetrics: { ...DEFAULT_RSVP_METRICS },
      isLoading: false,
      error: null,
    });
  },
}));