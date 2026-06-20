import { create } from 'zustand';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Community group visibility */
export type GroupVisibility = 'public' | 'private' | 'secret';

/** Marketplace listing category */
export type MarketplaceCategory =
  | 'electronics'
  | 'fashion'
  | 'books'
  | 'sports'
  | 'services'
  | 'housing'
  | 'tickets'
  | 'other';

/** Community group */
export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  avatarUrl: string;
  coverUrl: string;
  visibility: GroupVisibility;
  memberCount: number;
  isMember: boolean;
  tags: string[];
  createdAt: string;
}

/** Marketplace product listing */
export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  photos: string[];
  category: MarketplaceCategory;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  location: string;
  isSold: boolean;
  createdAt: string;
}

/** AI-recommended user */
export interface RecommendedUser {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  bio: string;
  mutualConnections: number;
  rankName: string;
  rankNumber: number;
  tierName: string;
}

/** Search query filters */
export interface SearchFilters {
  query: string;
  scope: 'users' | 'communities' | 'marketplace' | 'all';
  categoryFilter: MarketplaceCategory | null;
  sortBy: 'relevance' | 'newest' | 'price-asc' | 'price-desc' | 'members';
  priceRange: [number, number] | null;
  visibilityFilter: GroupVisibility | null;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreAlice',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreBob',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreCharlie',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreDiana',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreEthan',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreFiona',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreGeorge',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=ExploreHannah',
];

const MOCK_COVERS = [
  'https://images.unsplash.com/photo-1526976668912-1a811878dd37?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=640&h=360&fit=crop',
];

const MOCK_PRODUCT_PHOTOS = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1546868871-af0de0ae72a1?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
];

// ─── Mock Generators ──────────────────────────────────────────────────────────

function generateMockGroups(): CommunityGroup[] {
  const now = new Date();
  const groupData: Array<{
    name: string;
    desc: string;
    visibility: GroupVisibility;
    members: number;
    tags: string[];
  }> = [
    { name: 'UCA Tech Innovators', desc: 'Discussing the latest in tech, coding, and innovation within UCA.', visibility: 'public', members: 342, tags: ['tech', 'coding', 'innovation'] },
    { name: 'Creative Arts Collective', desc: 'A space for artists, designers, and creatives to share and collaborate.', visibility: 'public', members: 218, tags: ['art', 'design', 'creative'] },
    { name: 'Entrepreneurs Hub', desc: 'Network with fellow entrepreneurs, share ideas, and grow your business.', visibility: 'public', members: 156, tags: ['business', 'startup', 'networking'] },
    { name: 'Wellness & Mindfulness', desc: 'Focusing on mental health, meditation, and physical well-being.', visibility: 'public', members: 189, tags: ['wellness', 'mental-health', 'meditation'] },
    { name: 'Book Lovers Circle', desc: 'Monthly book discussions and reading recommendations.', visibility: 'public', members: 97, tags: ['books', 'reading', 'discussion'] },
    { name: 'Photography Club', desc: 'Share your shots, get feedback, and learn photography techniques.', visibility: 'public', members: 134, tags: ['photography', 'editing', 'gear'] },
    { name: 'Leadership Guild', desc: 'Exclusive leadership development group for club officers.', visibility: 'private', members: 45, tags: ['leadership', 'management', 'exclusive'] },
    { name: 'Secret Project Alpha', desc: 'Stealth-mode collaboration on an upcoming UCA feature.', visibility: 'secret', members: 12, tags: ['stealth', 'development', 'alpha'] },
    { name: 'Music & Beats', desc: 'For musicians, producers, and music lovers to share creations.', visibility: 'public', members: 203, tags: ['music', 'production', 'instruments'] },
    { name: 'Travel & Adventure', desc: 'Share travel stories, tips, and organize group trips.', visibility: 'public', members: 167, tags: ['travel', 'adventure', 'culture'] },
    { name: 'Debate & Discourse', desc: 'Civil discussion on current events, philosophy, and ideas.', visibility: 'private', members: 78, tags: ['debate', 'philosophy', 'current-events'] },
    { name: 'Gaming Squad', desc: 'Casual and competitive gaming — find teammates!', visibility: 'public', members: 256, tags: ['gaming', 'esports', 'streaming'] },
  ];

  return groupData.map((g, i) => ({
    id: `group-${i + 1}`,
    name: g.name,
    description: g.desc,
    avatarUrl: MOCK_AVATARS[i % MOCK_AVATARS.length],
    coverUrl: MOCK_COVERS[i % MOCK_COVERS.length],
    visibility: g.visibility,
    memberCount: g.members,
    isMember: i < 3,
    tags: g.tags,
    createdAt: new Date(now.getTime() - Math.random() * 90 * 86400000).toISOString(),
  }));
}

function generateMockMarketplace(): MarketplaceListing[] {
  const now = new Date();
  const listingData: Array<{
    title: string;
    desc: string;
    price: number;
    category: MarketplaceCategory;
    seller: string;
    location: string;
  }> = [
    { title: 'MacBook Pro M3 — 14"', desc: 'Like new condition, 16GB RAM, 512GB SSD. Includes charger and box.', price: 1799, category: 'electronics', seller: 'Alice Rivera', location: 'San Francisco, CA' },
    { title: 'Vintage Leather Jacket', desc: 'Authentic vintage brown leather jacket, size M. Worn twice.', price: 120, category: 'fashion', seller: 'Bob Chen', location: 'Los Angeles, CA' },
    { title: 'Calculus Textbook (Like New)', desc: 'Stewart Calculus 9th Edition. No highlights or markings.', price: 45, category: 'books', seller: 'Charlie Kim', location: 'New York, NY' },
    { title: 'Yoga Mat Premium', desc: 'Eco-friendly non-slip yoga mat, 6mm thick. Only used 3 times.', price: 25, category: 'sports', seller: 'Diana Patel', location: 'Austin, TX' },
    { title: 'Photography Session', desc: 'Professional portrait or event photography. 2-hour session.', price: 150, category: 'services', seller: 'Ethan Walker', location: 'Seattle, WA' },
    { title: 'Studio Apartment Sublet', desc: 'Fully furnished studio in downtown. Available June-August.', price: 1200, category: 'housing', seller: 'Fiona Lopez', location: 'Chicago, IL' },
    { title: 'Concert Tickets — Coldplay', desc: '2 tickets for July 15 show. Section 102, row 8.', price: 180, category: 'tickets', seller: 'George Martin', location: 'Miami, FL' },
    { title: 'Wireless Headphones Sony', desc: 'Sony WH-1000XM5, black. Excellent battery life.', price: 280, category: 'electronics', seller: 'Hannah Lee', location: 'Denver, CO' },
    { title: 'Handmade Ceramic Mug Set', desc: 'Set of 4 hand-thrown ceramic mugs. Dishwasher safe.', price: 55, category: 'other', seller: 'Alice Rivera', location: 'Portland, OR' },
    { title: 'Gaming Chair — Secretlab', desc: 'Titan Evo 2022, XL size. Charcoal blue color.', price: 450, category: 'fashion', seller: 'Bob Chen', location: 'Dallas, TX' },
    { title: 'Graphic Design Service', desc: 'Logo, branding, social media graphics. 3 revisions included.', price: 85, category: 'services', seller: 'Charlie Kim', location: 'Remote' },
    { title: 'Road Bike — Trek Domane', desc: 'Carbon frame, disc brakes, Ultegra groupset. Size 56.', price: 2200, category: 'sports', seller: 'Diana Patel', location: 'Boulder, CO' },
  ];

  return listingData.map((l, i) => ({
    id: `listing-${i + 1}`,
    title: l.title,
    description: l.desc,
    price: l.price,
    currency: 'USD',
    photos: [MOCK_PRODUCT_PHOTOS[i % MOCK_PRODUCT_PHOTOS.length]],
    category: l.category,
    sellerId: `seller-${i + 1}`,
    sellerName: l.seller,
    sellerAvatar: MOCK_AVATARS[i % MOCK_AVATARS.length],
    location: l.location,
    isSold: false,
    createdAt: new Date(now.getTime() - Math.random() * 30 * 86400000).toISOString(),
  }));
}

function generateMockRecommendedUsers(): RecommendedUser[] {
  const userData: Array<{ name: string; username: string; bio: string; rank: number; rankName: string; tier: string; mutual: number }> = [
    { name: 'Alex Thompson', username: '@alex_t', bio: 'Full-stack developer & UCA Tech lead. Building the future!', rank: 12, rankName: 'Leader', tier: 'T3', mutual: 14 },
    { name: 'Maria Garcia', username: '@maria_g', bio: 'Event coordinator and creative director. Let\'s collaborate!', rank: 8, rankName: 'Advocate', tier: 'T2', mutual: 8 },
    { name: 'James Wilson', username: '@jwilson', bio: 'Photography enthusiast. Capturing moments that matter.', rank: 15, rankName: 'Trailblazer', tier: 'T4', mutual: 22 },
    { name: 'Sarah Kim', username: '@sarahk', bio: 'Wellness coach & mindfulness practitioner. DM for sessions.', rank: 6, rankName: 'Regular', tier: 'T1', mutual: 5 },
    { name: 'David Lee', username: '@david_lee', bio: 'Entrepreneur | Startup advisor | Coffee addict ☕', rank: 10, rankName: 'Loyalist', tier: 'T3', mutual: 18 },
    { name: 'Emily Chen', username: '@emily_c', bio: 'UX designer passionate about inclusive design.', rank: 7, rankName: 'Enthusiast', tier: 'T2', mutual: 11 },
  ];

  return userData.map((u, i) => ({
    id: `recommended-${i + 1}`,
    name: u.name,
    username: u.username,
    avatarUrl: MOCK_AVATARS[i + 2],
    bio: u.bio,
    mutualConnections: u.mutual,
    rankName: u.rankName,
    rankNumber: u.rank,
    tierName: u.tier,
  }));
}

// ─── Initial Filters ──────────────────────────────────────────────────────────

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  scope: 'all',
  categoryFilter: null,
  sortBy: 'relevance',
  priceRange: null,
  visibilityFilter: null,
};

// ─── Store Interface ──────────────────────────────────────────────────────────

export interface ExploreState {
  /** Community groups */
  groups: CommunityGroup[];
  /** Marketplace product listings */
  marketplaceListings: MarketplaceListing[];
  /** AI-recommended users */
  recommendedUsers: RecommendedUser[];
  /** Current search filters */
  filters: SearchFilters;
  /** Whether data is loading */
  isLoading: boolean;
  /** Error state */
  error: string | null;

  // ─── Actions ───

  /** Seed the store with initial mock data */
  seedMockData: () => void;

  /** Update search query */
  setSearchQuery: (query: string) => void;

  /** Update search scope */
  setSearchScope: (scope: SearchFilters['scope']) => void;

  /** Set marketplace category filter */
  setCategoryFilter: (category: MarketplaceCategory | null) => void;

  /** Set sort method */
  setSortBy: (sortBy: SearchFilters['sortBy']) => void;

  /** Set price range filter */
  setPriceRange: (range: [number, number] | null) => void;

  /** Set group visibility filter */
  setVisibilityFilter: (visibility: GroupVisibility | null) => void;

  /** Reset all filters to defaults */
  resetFilters: () => void;

  /** Toggle membership on a group */
  toggleGroupMembership: (groupId: string) => void;

  /** Mark a listing as sold */
  markListingSold: (listingId: string) => void;

  /** Get recommended users list */
  getRecommendedUsers: () => RecommendedUser[];

  /** Get filtered groups based on current search */
  getFilteredGroups: () => CommunityGroup[];

  /** Get filtered marketplace listings based on current search */
  getFilteredListings: () => MarketplaceListing[];
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useExploreStore = create<ExploreState>()((set, get) => ({
  groups: [],
  marketplaceListings: [],
  recommendedUsers: [],
  filters: { ...DEFAULT_FILTERS },
  isLoading: false,
  error: null,

  // ─── Seed ─────────────────────────────────────────────────────────────

  seedMockData: () => {
    set({
      groups: generateMockGroups(),
      marketplaceListings: generateMockMarketplace(),
      recommendedUsers: generateMockRecommendedUsers(),
      isLoading: false,
      error: null,
    });
  },

  // ─── Search / Filter Actions ─────────────────────────────────────────

  setSearchQuery: (query) => {
    set((state) => ({
      filters: { ...state.filters, query },
    }));
  },

  setSearchScope: (scope) => {
    set((state) => ({
      filters: { ...state.filters, scope },
    }));
  },

  setCategoryFilter: (category) => {
    set((state) => ({
      filters: { ...state.filters, categoryFilter: category },
    }));
  },

  setSortBy: (sortBy) => {
    set((state) => ({
      filters: { ...state.filters, sortBy },
    }));
  },

  setPriceRange: (range) => {
    set((state) => ({
      filters: { ...state.filters, priceRange: range },
    }));
  },

  setVisibilityFilter: (visibility) => {
    set((state) => ({
      filters: { ...state.filters, visibilityFilter: visibility },
    }));
  },

  resetFilters: () => {
    set({ filters: { ...DEFAULT_FILTERS } });
  },

  // ─── Mutations ───────────────────────────────────────────────────────

  toggleGroupMembership: (groupId) => {
    set((state) => ({
      groups: state.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              isMember: !g.isMember,
              memberCount: g.isMember
                ? g.memberCount - 1
                : g.memberCount + 1,
            }
          : g,
      ),
    }));
  },

  markListingSold: (listingId) => {
    set((state) => ({
      marketplaceListings: state.marketplaceListings.map((l) =>
        l.id === listingId ? { ...l, isSold: true } : l,
      ),
    }));
  },

  // ─── Derived Data ───────────────────────────────────────────────────

  getRecommendedUsers: () => {
    return get().recommendedUsers;
  },

  getFilteredGroups: () => {
    const { groups, filters } = get();
    let result = [...groups];

    // Text search
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      result = result.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    // Visibility filter
    if (filters.visibilityFilter) {
      result = result.filter((g) => g.visibility === filters.visibilityFilter);
    }

    // Sort
    if (filters.sortBy === 'members') {
      result.sort((a, b) => b.memberCount - a.memberCount);
    } else if (filters.sortBy === 'newest') {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    // 'relevance' is default — no re-sort

    return result;
  },

  getFilteredListings: () => {
    const { marketplaceListings, filters } = get();
    let result = [...marketplaceListings];

    // Text search
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.sellerName.toLowerCase().includes(q),
      );
    }

    // Category filter
    if (filters.categoryFilter) {
      result = result.filter((l) => l.category === filters.categoryFilter);
    }

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange;
      result = result.filter((l) => l.price >= min && l.price <= max);
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        break;
      // 'relevance' is default — no re-sort
    }

    return result;
  },
}));