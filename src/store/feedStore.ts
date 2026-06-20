import { create } from 'zustand';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  mediaUrls: string[];
  mediaType: 'none' | 'image' | 'video' | 'carousel';
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  savedCount: number;
  isLiked: boolean;
  isSaved: boolean;
  collaborators: string[];
  tags: string[];
  mentions: string[];
  isSponsored: boolean;
  isSensitive: boolean;
  createdAt: number; // timestamp ms
  updatedAt: number;
}

export interface UserStory {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  viewed: boolean;
  expiresAt: number; // timestamp ms
  createdAt: number;
}

export interface CompositionDraft {
  id: string;
  content: string;
  mediaUrls: string[];
  collaboratorIds: string[];
  tagIds: string[];
  scheduledAt: number | null;
  isSensitive: boolean;
  savedAt: number;
}

export interface UploadProcessingParams {
  isUploading: boolean;
  uploadProgress: number;        // 0–100
  uploadedUrls: string[];
  currentFileIndex: number;
  totalFiles: number;
}

// ─── Dummy data generators ──────────────────────────────────────────────────

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Max',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Sofia',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Raj',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
];

const NAMES = [
  'Alex Rivera',
  'Morgan Chen',
  'Jordan Kim',
  'Taylor Smith',
  'Sam Wilson',
  'Casey Patel',
];

const SAMPLE_CONTENTS = [
  'Just finished setting up the new community garden! 🌱 So excited to see this space grow. Who else wants to join the green team?',
  'Great discussion at today\'s club meeting. We voted on the new event format — stay tuned for the announcement! 🎉',
  'Sharing my latest photography project: "Urban Nights" — a collection of cityscapes captured during golden hour. 📸',
  'Does anyone have recommendations for good collaborative tools for our upcoming hackathon? Looking for something real-time and free.',
  'Proud to announce our club has reached 500 members! Thank you all for your support and engagement. 🏆',
  'Looking for 2-3 volunteers to help organize the charity run next month. DM me if interested!',
  'Just published a thread on sustainable practices for student organizations. Check it out! 📝',
  'Throwback to last year\'s cultural fest — can\'t wait for this year\'s edition! Who\'s performing? 🎭',
];

function generateMockPosts(count: number, startFrom = 0): FeedPost[] {
  return Array.from({ length: count }, (_, i) => {
    const idx = (startFrom + i) % NAMES.length;
    const contentIdx = (startFrom + i) % SAMPLE_CONTENTS.length;
    return {
      id: `post-mock-${startFrom + i}`,
      authorId: `user-${idx}`,
      authorName: NAMES[idx],
      authorAvatar: AVATARS[idx],
      content: SAMPLE_CONTENTS[contentIdx],
      mediaUrls: [],
      mediaType: 'none' as const,
      likesCount: Math.floor(Math.random() * 250),
      commentsCount: Math.floor(Math.random() * 40),
      sharesCount: Math.floor(Math.random() * 15),
      savedCount: Math.floor(Math.random() * 30),
      isLiked: Math.random() > 0.7,
      isSaved: Math.random() > 0.85,
      collaborators: [],
      tags: [],
      mentions: [],
      isSponsored: Math.random() > 0.92,
      isSensitive: false,
      createdAt: Date.now() - Math.floor(Math.random() * 86400000 * 7),
      updatedAt: Date.now(),
    };
  });
}

function generateMockStories(): UserStory[] {
  return NAMES.map((name, i) => ({
    id: `story-${i}`,
    userId: `user-${i}`,
    userName: name,
    userAvatar: AVATARS[i],
    mediaUrl: `https://picsum.photos/seed/story${i}/400/600`,
    mediaType: 'image' as const,
    viewed: Math.random() > 0.5,
    expiresAt: Date.now() + 86400000 - Math.floor(Math.random() * 3600000),
    createdAt: Date.now() - Math.floor(Math.random() * 86400000),
  }));
}

// ─── Store Interface ────────────────────────────────────────────────────────

export interface FeedState {
  // Data
  feedPosts: FeedPost[];
  activeUserStories: UserStory[];
  localCompositionDrafts: CompositionDraft[];
  uploadProcessingParams: UploadProcessingParams;

  // Pagination
  currentPage: number;
  hasMorePosts: boolean;
  isLoadingMore: boolean;

  // ─── Actions ───
  setPosts: (posts: FeedPost[]) => void;
  appendPosts: (posts: FeedPost[]) => void;
  addPost: (post: FeedPost) => void;
  removePost: (postId: string) => void;
  toggleLike: (postId: string) => void;
  setLikeStatus: (postId: string, liked: boolean) => void;
  incrementCommentCount: (postId: string) => void;
  toggleSave: (postId: string) => void;
  updatePost: (postId: string, updates: Partial<FeedPost>) => void;

  // Stories
  setStories: (stories: UserStory[]) => void;
  addStory: (story: UserStory) => void;
  removeStory: (storyId: string) => void;
  markStoryViewed: (storyId: string) => void;

  // Drafts
  saveDraft: (draft: CompositionDraft) => void;
  deleteDraft: (draftId: string) => void;
  updateDraft: (draftId: string, updates: Partial<CompositionDraft>) => void;

  // Upload
  setUploadParams: (params: Partial<UploadProcessingParams>) => void;
  resetUpload: () => void;

  // Pagination
  loadMorePosts: () => void;
  setLoadingMore: (loading: boolean) => void;
  seedInitialData: () => void;
}

// ─── Initial Upload State ───────────────────────────────────────────────────

const INITIAL_UPLOAD_STATE: UploadProcessingParams = {
  isUploading: false,
  uploadProgress: 0,
  uploadedUrls: [],
  currentFileIndex: 0,
  totalFiles: 0,
};

// ─── Store ──────────────────────────────────────────────────────────────────

export const useFeedStore = create<FeedState>()((set, get) => ({
  // Initial state
  feedPosts: [],
  activeUserStories: [],
  localCompositionDrafts: [],
  uploadProcessingParams: { ...INITIAL_UPLOAD_STATE },
  currentPage: 0,
  hasMorePosts: true,
  isLoadingMore: false,

  // ─── Post actions ────────────────────────────────────────────────────

  setPosts: (posts) => set({ feedPosts: posts }),

  appendPosts: (posts) =>
    set((state) => ({ feedPosts: [...state.feedPosts, ...posts] })),

  addPost: (post) =>
    set((state) => ({ feedPosts: [post, ...state.feedPosts] })),

  removePost: (postId) =>
    set((state) => ({
      feedPosts: state.feedPosts.filter((p) => p.id !== postId),
    })),

  toggleLike: (postId) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likesCount: p.isLiked
                ? Math.max(0, p.likesCount - 1)
                : p.likesCount + 1,
            }
          : p,
      ),
    })),

  setLikeStatus: (postId, liked) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              isLiked: liked,
              likesCount: liked
                ? p.likesCount + (p.isLiked ? 0 : 1)
                : Math.max(0, p.likesCount - (p.isLiked ? 1 : 0)),
            }
          : p,
      ),
    })),

  incrementCommentCount: (postId) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((p) =>
        p.id === postId
          ? { ...p, commentsCount: p.commentsCount + 1 }
          : p,
      ),
    })),

  toggleSave: (postId) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              isSaved: !p.isSaved,
              savedCount: p.isSaved
                ? Math.max(0, p.savedCount - 1)
                : p.savedCount + 1,
            }
          : p,
      ),
    })),

  updatePost: (postId, updates) =>
    set((state) => ({
      feedPosts: state.feedPosts.map((p) =>
        p.id === postId ? { ...p, ...updates } : p,
      ),
    })),

  // ─── Story actions ───────────────────────────────────────────────────

  setStories: (stories) => set({ activeUserStories: stories }),

  addStory: (story) =>
    set((state) => ({
      activeUserStories: [story, ...state.activeUserStories],
    })),

  removeStory: (storyId) =>
    set((state) => ({
      activeUserStories: state.activeUserStories.filter(
        (s) => s.id !== storyId,
      ),
    })),

  markStoryViewed: (storyId) =>
    set((state) => ({
      activeUserStories: state.activeUserStories.map((s) =>
        s.id === storyId ? { ...s, viewed: true } : s,
      ),
    })),

  // ─── Draft actions ───────────────────────────────────────────────────

  saveDraft: (draft) =>
    set((state) => ({
      localCompositionDrafts: [draft, ...state.localCompositionDrafts],
    })),

  deleteDraft: (draftId) =>
    set((state) => ({
      localCompositionDrafts: state.localCompositionDrafts.filter(
        (d) => d.id !== draftId,
      ),
    })),

  updateDraft: (draftId, updates) =>
    set((state) => ({
      localCompositionDrafts: state.localCompositionDrafts.map((d) =>
        d.id === draftId ? { ...d, ...updates } : d,
      ),
    })),

  // ─── Upload actions ──────────────────────────────────────────────────

  setUploadParams: (params) =>
    set((state) => ({
      uploadProcessingParams: { ...state.uploadProcessingParams, ...params },
    })),

  resetUpload: () => set({ uploadProcessingParams: { ...INITIAL_UPLOAD_STATE } }),

  // ─── Pagination ──────────────────────────────────────────────────────

  setLoadingMore: (loading) => set({ isLoadingMore: loading }),

  loadMorePosts: () => {
    const state = get();
    if (state.isLoadingMore || !state.hasMorePosts) return;

    set({ isLoadingMore: true });

    // Simulate async fetch delay
    setTimeout(() => {
      const nextPage = state.currentPage + 1;
      const newPosts = generateMockPosts(5, nextPage * 5);

      set((prev) => ({
        feedPosts: [...prev.feedPosts, ...newPosts],
        currentPage: nextPage,
        isLoadingMore: false,
        hasMorePosts: nextPage < 10, // Allow up to 10 pages (50 posts)
      }));
    }, 800);
  },

  // ─── Seed initial data ───────────────────────────────────────────────

  seedInitialData: () => {
    const posts = generateMockPosts(10, 0);
    const stories = generateMockStories();
    set({
      feedPosts: posts,
      activeUserStories: stories,
      currentPage: 0,
      hasMorePosts: true,
      isLoadingMore: false,
    });
  },
}));