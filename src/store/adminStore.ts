import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ────────────────────────────────────────────────────────────────────

/** A flagged piece of content awaiting moderation */
export interface FlaggedContent {
  id: string;
  type: 'post' | 'story';
  reportedById: string;
  reportedByName: string;
  contentPreview: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'dismissed' | 'deleted';
}

/** A user or item complaint in the report queue */
export interface Report {
  id: string;
  category: 'user' | 'item' | 'spam' | 'harassment' | 'other';
  targetId: string;
  targetName: string;
  reportedById: string;
  reportedByName: string;
  description: string;
  createdAt: string;
  status: 'open' | 'resolved' | 'dismissed';
}

/** A pending club signup awaiting admin approval */
export interface ClubApproval {
  id: string;
  clubName: string;
  clubDescription: string;
  ownerId: string;
  ownerName: string;
  logoUrl: string;
  category: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

/** A muted or banned/suspended user entry */
export interface BannedMutedUser {
  userId: string;
  userName: string;
  userEmail: string;
  type: 'banned' | 'suspended' | 'muted';
  reason: string;
  actionedById: string;
  actionedByName: string;
  createdAt: string;
  expiresAt: string | null; // null = permanent
}

/** A limited-edition badge configuration */
export interface LimitedBadge {
  id: string;
  badgeName: string;
  badgeId: string;
  description: string;
  imageUrl: string;
  isFree: boolean;
  createdAt: string;
  expiresAt: string;
  createdBy: string;
}

// ─── Admin Store Interface ───────────────────────────────────────────────────

export interface AdminState {
  // ─── Queues ──────────────────────────────────────────────────────────────
  flaggedContent: FlaggedContent[];
  reports: Report[];
  clubApprovals: ClubApproval[];
  bannedMutedUsers: BannedMutedUser[];
  limitedBadges: LimitedBadge[];

  // ─── Loading & errors ────────────────────────────────────────────────────
  isLoading: boolean;
  error: string | null;

  // ─── Actions: Content Moderation ─────────────────────────────────────────
  deleteFlaggedContent: (contentId: string) => void;
  dismissFlaggedContent: (contentId: string) => void;

  // ─── Actions: Reports ────────────────────────────────────────────────────
  resolveReport: (reportId: string) => void;
  dismissReport: (reportId: string) => void;

  // ─── Actions: Club Approvals ─────────────────────────────────────────────
  approveClub: (clubId: string) => void;
  rejectClub: (clubId: string) => void;

  // ─── Actions: Ban / Mute / Unban ─────────────────────────────────────────
  banUser: (
    userId: string,
    userName: string,
    userEmail: string,
    reason: string,
    actionedById: string,
    actionedByName: string,
    permanent?: boolean,
    durationDays?: number,
  ) => void;
  suspendUser: (
    userId: string,
    userName: string,
    userEmail: string,
    reason: string,
    actionedById: string,
    actionedByName: string,
    durationDays: number,
  ) => void;
  muteUser: (
    userId: string,
    userName: string,
    userEmail: string,
    reason: string,
    actionedById: string,
    actionedByName: string,
    durationDays: number,
  ) => void;
  unbanUser: (userId: string) => void;
  unmuteUser: (userId: string) => void;

  // ─── Actions: Limited Edition Badges ─────────────────────────────────────
  generateLimitedBadge: (badge: Omit<LimitedBadge, 'id' | 'createdAt'>) => void;
  revokeLimitedBadge: (badgeId: string) => void;

  // ─── Bulk state management ───────────────────────────────────────────────
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetQueue: () => void;

  // ─── Seed helpers (for demo / development) ───────────────────────────────
  seedMockData: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

let _counter = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${++_counter}`;

// ─── Initial defaults ─────────────────────────────────────────────────────────

const initialAdminState = {
  flaggedContent: [] as FlaggedContent[],
  reports: [] as Report[],
  clubApprovals: [] as ClubApproval[],
  bannedMutedUsers: [] as BannedMutedUser[],
  limitedBadges: [] as LimitedBadge[],
  isLoading: false,
  error: null as string | null,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAdminStore = create<AdminState>()(
  persist(
    (set, _get) => ({
      ...initialAdminState,

      // ── Content Moderation ─────────────────────────────────────────────

      deleteFlaggedContent: (contentId) =>
        set((state) => ({
          flaggedContent: state.flaggedContent.map((fc) =>
            fc.id === contentId ? { ...fc, status: 'deleted' as const } : fc,
          ),
        })),

      dismissFlaggedContent: (contentId) =>
        set((state) => ({
          flaggedContent: state.flaggedContent.map((fc) =>
            fc.id === contentId ? { ...fc, status: 'dismissed' as const } : fc,
          ),
        })),

      // ── Reports ───────────────────────────────────────────────────────

      resolveReport: (reportId) =>
        set((state) => ({
          reports: state.reports.map((r) =>
            r.id === reportId ? { ...r, status: 'resolved' as const } : r,
          ),
        })),

      dismissReport: (reportId) =>
        set((state) => ({
          reports: state.reports.map((r) =>
            r.id === reportId ? { ...r, status: 'dismissed' as const } : r,
          ),
        })),

      // ── Club Approvals ───────────────────────────────────────────────

      approveClub: (clubId) =>
        set((state) => ({
          clubApprovals: state.clubApprovals.map((c) =>
            c.id === clubId ? { ...c, status: 'approved' as const } : c,
          ),
        })),

      rejectClub: (clubId) =>
        set((state) => ({
          clubApprovals: state.clubApprovals.map((c) =>
            c.id === clubId ? { ...c, status: 'rejected' as const } : c,
          ),
        })),

      // ── Ban / Mute / Unban ───────────────────────────────────────────

      banUser: (userId, userName, userEmail, reason, actionedById, actionedByName, permanent, durationDays) =>
        set((state) => ({
          bannedMutedUsers: [
            ...state.bannedMutedUsers,
            {
              userId,
              userName,
              userEmail,
              type: 'banned',
              reason,
              actionedById,
              actionedByName,
              createdAt: new Date().toISOString(),
              expiresAt: permanent ? null : durationDays
                ? new Date(Date.now() + durationDays * 86400000).toISOString()
                : null,
            },
          ],
        })),

      suspendUser: (userId, userName, userEmail, reason, actionedById, actionedByName, durationDays) =>
        set((state) => ({
          bannedMutedUsers: [
            ...state.bannedMutedUsers,
            {
              userId,
              userName,
              userEmail,
              type: 'suspended',
              reason,
              actionedById,
              actionedByName,
              createdAt: new Date().toISOString(),
              expiresAt: durationDays
                ? new Date(Date.now() + durationDays * 86400000).toISOString()
                : new Date(Date.now() + 7 * 86400000).toISOString(),
            },
          ],
        })),

      muteUser: (userId, userName, userEmail, reason, actionedById, actionedByName, durationDays) =>
        set((state) => ({
          bannedMutedUsers: [
            ...state.bannedMutedUsers,
            {
              userId,
              userName,
              userEmail,
              type: 'muted',
              reason,
              actionedById,
              actionedByName,
              createdAt: new Date().toISOString(),
              expiresAt: durationDays
                ? new Date(Date.now() + durationDays * 86400000).toISOString()
                : new Date(Date.now() + 7 * 86400000).toISOString(),
            },
          ],
        })),

      unbanUser: (userId) =>
        set((state) => ({
          bannedMutedUsers: state.bannedMutedUsers.filter(
            (u) => !(u.userId === userId && (u.type === 'banned' || u.type === 'suspended')),
          ),
        })),

      unmuteUser: (userId) =>
        set((state) => ({
          bannedMutedUsers: state.bannedMutedUsers.filter(
            (u) => !(u.userId === userId && u.type === 'muted'),
          ),
        })),

      // ── Limited Edition Badges ────────────────────────────────────────

      generateLimitedBadge: (badge) =>
        set((state) => ({
          limitedBadges: [
            ...state.limitedBadges,
            {
              ...badge,
              id: uid('badge'),
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      revokeLimitedBadge: (badgeId) =>
        set((state) => ({
          limitedBadges: state.limitedBadges.filter((b) => b.id !== badgeId),
        })),

      // ── Bulk state management ─────────────────────────────────────────

      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),

      resetQueue: () =>
        set({
          flaggedContent: [],
          reports: [],
          clubApprovals: [],
          bannedMutedUsers: [],
          limitedBadges: [],
          error: null,
        }),

      // ── Seed helpers (mock data for demo/development) ─────────────────

      seedMockData: () =>
        set({
          flaggedContent: [
            {
              id: uid('fc'),
              type: 'post',
              reportedById: 'u-001',
              reportedByName: 'Alice W.',
              contentPreview: 'Suspicious link posted in the general chat...',
              reason: 'Spam / Phishing',
              createdAt: new Date(Date.now() - 3600000).toISOString(),
              status: 'pending',
            },
            {
              id: uid('fc'),
              type: 'story',
              reportedById: 'u-002',
              reportedByName: 'Bob K.',
              contentPreview: 'Graphic image visible in story highlight...',
              reason: 'Explicit content',
              createdAt: new Date(Date.now() - 7200000).toISOString(),
              status: 'pending',
            },
            {
              id: uid('fc'),
              type: 'post',
              reportedById: 'u-003',
              reportedByName: 'Carol M.',
              contentPreview: 'Harassing comments in event discussion...',
              reason: 'Harassment',
              createdAt: new Date(Date.now() - 86400000).toISOString(),
              status: 'pending',
            },
          ],
          reports: [
            {
              id: uid('rep'),
              category: 'user',
              targetId: 'u-010',
              targetName: 'JohnDoe99',
              reportedById: 'u-020',
              reportedByName: 'Eve S.',
              description: 'Impersonating a club admin and sending fake invites.',
              createdAt: new Date(Date.now() - 1800000).toISOString(),
              status: 'open',
            },
            {
              id: uid('rep'),
              category: 'spam',
              targetId: 'item-005',
              targetName: 'Cheap Electronics Store',
              reportedById: 'u-021',
              reportedByName: 'Frank L.',
              description: 'Repeated spam listings in the marketplace.',
              createdAt: new Date(Date.now() - 3600000).toISOString(),
              status: 'open',
            },
          ],
          clubApprovals: [
            {
              id: uid('club'),
              clubName: 'UCA Photography Club',
              clubDescription: 'A community for photography enthusiasts to share tips, organize photoshoots, and showcase their work.',
              ownerId: 'u-100',
              ownerName: 'Diana P.',
              logoUrl: '',
              category: 'Arts & Culture',
              createdAt: new Date(Date.now() - 86400000).toISOString(),
              status: 'pending',
            },
            {
              id: uid('club'),
              clubName: 'Tech Innovators Hub',
              clubDescription: 'Discuss the latest in tech, collaborate on open-source projects, and attend hackathons.',
              ownerId: 'u-101',
              ownerName: 'George T.',
              logoUrl: '',
              category: 'Technology',
              createdAt: new Date(Date.now() - 172800000).toISOString(),
              status: 'pending',
            },
          ],
          bannedMutedUsers: [
            {
              userId: 'u-999',
              userName: 'SpamBot_X',
              userEmail: 'spambot@example.com',
              type: 'banned',
              reason: 'Automated spam accounts — mass posting',
              actionedById: 'superadmin-001',
              actionedByName: 'Superadmin',
              createdAt: new Date(Date.now() - 604800000).toISOString(),
              expiresAt: null,
            },
          ],
          limitedBadges: [
            {
              id: uid('le'),
              badgeName: 'UCA Launch Celebration',
              badgeId: 'UCA-LAUNCH-2026',
              description: 'Commemorative badge for the UCA platform launch event.',
              imageUrl: '',
              isFree: true,
              createdAt: new Date(Date.now() - 86400000).toISOString(),
              expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
              createdBy: 'superadmin-001',
            },
          ],
        }),
    }),
    {
      name: 'uca-admin-storage',
      partialize: (state) => ({
        flaggedContent: state.flaggedContent,
        reports: state.reports,
        clubApprovals: state.clubApprovals,
        bannedMutedUsers: state.bannedMutedUsers,
        limitedBadges: state.limitedBadges,
      }),
    },
  ),
);