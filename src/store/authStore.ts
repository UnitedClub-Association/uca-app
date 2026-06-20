import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ────────────────────────────────────────────────────────────────────

export type AccountType = 'member' | 'club' | 'sponsor';

export type AdminRole = 'none' | 'moderator' | 'admin' | 'superadmin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl: string;
  accountType: AccountType;
  adminRole: AdminRole;
  rankId: number;
  rankPoints: number;
  membershipTierId: number;
  tierExpiresAt: string | null;
  isVerified: boolean;
  isBanned: boolean;
  isMuted: boolean;
  isSuspended: boolean;
  twoFactorEnabled: boolean;
  lastActive: string;
  createdAt: string;
}

export interface StoredAccount {
  /** The JWT access token */
  accessToken: string;
  /** The JWT refresh token used for token rotation */
  refreshToken: string;
  /** The profile snapshot at time of login */
  profile: UserProfile;
}

export interface AuthState {
  // ─── Current session ───
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;

  // ─── Multi-account ───
  /** All stored accounts keyed by user id */
  accounts: Record<string, StoredAccount>;
  /** The id of the currently active account */
  activeAccountId: string | null;

  // ─── Loading & errors ───
  isLoading: boolean;
  error: string | null;

  // ─── Actions ───
  login: (accessToken: string, refreshToken: string, profile: UserProfile) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Multi-account actions
  switchAccount: (userId: string) => void;
  addAccount: (accessToken: string, refreshToken: string, profile: UserProfile) => void;
  removeAccount: (userId: string) => void;
  clearAccounts: () => void;
}

// ─── Initial defaults ─────────────────────────────────────────────────────────

const initialAuthState = {
  accessToken: null as string | null,
  refreshToken: null as string | null,
  user: null as UserProfile | null,
  isAuthenticated: false,
  accounts: {} as Record<string, StoredAccount>,
  activeAccountId: null as string | null,
  isLoading: false,
  error: null as string | null,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialAuthState,

      login: (accessToken, refreshToken, profile) =>
        set({
          accessToken,
          refreshToken,
          user: profile,
          isAuthenticated: true,
          activeAccountId: profile.id,
          isLoading: false,
          error: null,
        }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
          activeAccountId: null,
          isLoading: false,
          error: null,
        }),

      updateProfile: (updates) => {
        const current = get().user;
        if (!current) return;
        const updated = { ...current, ...updates };
        set({ user: updated });
        // Also sync the account entry if it exists
        const account = get().accounts[updated.id];
        if (account) {
          set({
            accounts: {
              ...get().accounts,
              [updated.id]: { ...account, profile: updated },
            },
          });
        }
      },

      setAccessToken: (token) =>
        set({ accessToken: token }),

      setRefreshToken: (token) =>
        set({ refreshToken: token }),

      setLoading: (loading) =>
        set({ isLoading: loading }),

      setError: (error) =>
        set({ error }),

      // ─── Multi-account actions ──────────────────────────────────────────────

      switchAccount: (userId) => {
        const account = get().accounts[userId];
        if (!account) return;
        set({
          accessToken: account.accessToken,
          refreshToken: account.refreshToken,
          user: account.profile,
          isAuthenticated: true,
          activeAccountId: userId,
        });
      },

      addAccount: (accessToken, refreshToken, profile) => {
        const currentAccounts = get().accounts;
        const isFirstAccount = Object.keys(currentAccounts).length === 0;
        set({
          accounts: {
            ...currentAccounts,
            [profile.id]: { accessToken, refreshToken, profile },
          },
          // Auto-login to the first added account
          ...(isFirstAccount
            ? {
                accessToken,
                refreshToken,
                user: profile,
                isAuthenticated: true,
                activeAccountId: profile.id,
              }
            : {}),
        });
      },

      removeAccount: (userId) => {
        const { [userId]: _removed, ...remaining } = get().accounts;
        const wasActive = get().activeAccountId === userId;

        // If we removed the active account, switch to the next available one
        if (wasActive) {
          const remainingIds = Object.keys(remaining);
          if (remainingIds.length > 0) {
            const nextId = remainingIds[0];
            const nextAccount = remaining[nextId];
            set({
              accounts: remaining,
              accessToken: nextAccount.accessToken,
              refreshToken: nextAccount.refreshToken,
              user: nextAccount.profile,
              isAuthenticated: true,
              activeAccountId: nextId,
            });
          } else {
            // No accounts left — log out completely
            set({
              accounts: {},
              activeAccountId: null,
              accessToken: null,
              refreshToken: null,
              user: null,
              isAuthenticated: false,
            });
          }
        } else {
          set({ accounts: remaining });
        }
      },

      clearAccounts: () =>
        set({
          accounts: {},
          activeAccountId: null,
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'uca-auth-storage',
      // Only persist tokens + profiles, not transient loading/error states
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accounts: state.accounts,
        activeAccountId: state.activeAccountId,
      }),
    },
  ),
);