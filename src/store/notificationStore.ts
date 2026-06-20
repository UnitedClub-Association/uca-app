import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationCategory =
  | 'like'
  | 'comment'
  | 'chat'
  | 'system'
  | 'follow'
  | 'achievement'
  | 'event';

export interface Notification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  /** Optional actor who triggered the notification (user name, user id, etc.) */
  actor?: string;
  /** Optional route the user should navigate to when tapped */
  actionRoute?: string;
  /** Optional image / avatar URL */
  image?: string;
  /** ISO timestamp of when this notification was created */
  createdAt: string;
  /** Whether the user has read this notification */
  read: boolean;
  /** Optional tag for UI timeline grouping (e.g. "Today", "Yesterday", "This Week") */
  timelineTag?: string;
  /** Optional metadata payload */
  payload?: Record<string, unknown>;
}

export interface NotificationState {
  /** All notifications, newest first */
  notifications: Notification[];
  /** Total number of unread notifications (derived convenience) */
  unreadCount: number;

  // Actions
  /**
   * Add one or more new notifications at the front of the list.
   * If a notification with the same `id` already exists it is skipped (upsert-safe).
   */
  addNotifications: (notifications: Notification[]) => void;
  /** Mark a single notification as read by its id */
  markAsRead: (id: string) => void;
  /** Mark all notifications as read */
  markAllAsRead: () => void;
  /** Remove a single notification by its id */
  dismissNotification: (id: string) => void;
  /** Clear all notifications (with optional category filter) */
  clearNotifications: (category?: NotificationCategory) => void;
  /** Get all unread notifications */
  getUnread: () => Notification[];
  /** Get all notifications for a specific category */
  getByCategory: (category: NotificationCategory) => Notification[];
  /** Recalculate the unread count (called internally after mutations) */
  recalculateUnreadCount: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Compute a timeline tag string based on how recent the ISO timestamp is.
 * Used by the NotificationCenter UI to group entries.
 */
export function computeTimelineTag(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffMs = now - then;
  const diffMinutes = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,

      addNotifications: (incoming: Notification[]) => {
        if (incoming.length === 0) return;
        set((state) => {
          const existingIds = new Set(state.notifications.map((n) => n.id));
          const newEntries = incoming.filter((n) => !existingIds.has(n.id));
          if (newEntries.length === 0) return {};

          const tagged = newEntries.map((n) => ({
            ...n,
            timelineTag: n.timelineTag ?? computeTimelineTag(n.createdAt),
          }));

          return {
            notifications: [...tagged, ...state.notifications],
            unreadCount:
              state.unreadCount + tagged.filter((n) => !n.read).length,
          };
        });
      },

      markAsRead: (id: string) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          if (!notification || notification.read) return {};
          return {
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n,
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      dismissNotification: (id: string) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          const wasUnread = notification && !notification.read;
          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: wasUnread
              ? Math.max(0, state.unreadCount - 1)
              : state.unreadCount,
          };
        });
      },

      clearNotifications: (category?: NotificationCategory) => {
        set((state) => {
          if (!category) {
            return { notifications: [], unreadCount: 0 };
          }
          const remaining = state.notifications.filter(
            (n) => n.category !== category,
          );
          const removedUnread = state.notifications.filter(
            (n) => n.category === category && !n.read,
          ).length;
          return {
            notifications: remaining,
            unreadCount: Math.max(0, state.unreadCount - removedUnread),
          };
        });
      },

      getUnread: () => get().notifications.filter((n) => !n.read),

      getByCategory: (category: NotificationCategory) =>
        get().notifications.filter((n) => n.category === category),

      recalculateUnreadCount: () => {
        set((state) => ({
          unreadCount: state.notifications.filter((n) => !n.read).length,
        }));
      },
    }),
    {
      name: 'uca-notification-storage',
      partialize: (state) => ({
        notifications: state.notifications,
        unreadCount: state.unreadCount,
      }),
    },
  ),
);