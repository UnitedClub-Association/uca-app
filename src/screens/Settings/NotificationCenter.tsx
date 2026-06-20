import React, { useMemo } from 'react';
import {
  IonPage,
  IonContent,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonBadge,
  IonNote,
  IonAvatar,
  IonImg,
  IonFab,
  IonFabButton,
} from '@ionic/react';
import {
  notificationsOutline,
  checkmarkDoneOutline,
  trashOutline,
  heartOutline,
  chatbubbleOutline,
  chatbubblesOutline,
  settingsOutline,
  personAddOutline,
  trophyOutline,
  calendarOutline,
} from 'ionicons/icons';
import { useNotificationStore, type NotificationCategory } from '../../store/notificationStore';

// ─── Category icon map ────────────────────────────────────────────────────────

const CATEGORY_ICONS: Record<NotificationCategory, string> = {
  like: heartOutline,
  comment: chatbubbleOutline,
  chat: chatbubblesOutline,
  system: settingsOutline,
  follow: personAddOutline,
  achievement: trophyOutline,
  event: calendarOutline,
};

const CATEGORY_COLORS: Record<NotificationCategory, string> = {
  like: 'text-rose-400',
  comment: 'text-sky-400',
  chat: 'text-emerald-400',
  system: 'text-neutral-400',
  follow: 'text-violet-400',
  achievement: 'text-amber-400',
  event: 'text-indigo-400',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / 3_600_000);

  if (diffHours < 24) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffHours < 48) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ─── Group notifications by their timelineTag ─────────────────────────────────

interface GroupedSection {
  tag: string;
  notifications: ReturnType<typeof useNotificationStore.getState>['notifications'];
}

function groupByTag(
  notifications: ReturnType<typeof useNotificationStore.getState>['notifications'],
): GroupedSection[] {
  const map = new Map<string, typeof notifications>();
  notifications.forEach((n) => {
    const tag = n.timelineTag ?? 'Earlier';
    const existing = map.get(tag) ?? [];
    existing.push(n);
    map.set(tag, existing);
  });
  return Array.from(map.entries()).map(([tag, items]) => ({ tag, notifications: items }));
}

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationCenter: React.FC = () => {
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const dismissNotification = useNotificationStore((s) => s.dismissNotification);
  const clearNotifications = useNotificationStore((s) => s.clearNotifications);

  const grouped = useMemo(() => groupByTag(notifications), [notifications]);

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <IonPage>
      {/* ── Header toolbar ────────────────────────────────────────────── */}
      <IonToolbar>
        <IonTitle>Notifications</IonTitle>
        <IonButtons slot="end">
          {unreadCount > 0 && (
            <IonButton onClick={markAllAsRead} title="Mark all as read">
              <IonIcon icon={checkmarkDoneOutline} slot="icon-only" />
            </IonButton>
          )}
          {notifications.length > 0 && (
            <IonButton onClick={() => clearNotifications()} title="Clear all">
              <IonIcon icon={trashOutline} slot="icon-only" />
            </IonButton>
          )}
        </IonButtons>
      </IonToolbar>

      <IonContent className="ion-padding">
        {/* ── Empty state ──────────────────────────────────────────────── */}
        {notifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24">
            <IonIcon
              icon={notificationsOutline}
              className="mb-4 text-6xl text-neutral-600"
            />
            <IonText color="medium">
              <p className="text-sm">No notifications yet</p>
            </IonText>
            <IonText color="medium">
              <p className="mt-1 text-xs">
                When you get likes, comments, or system updates,
                <br />
                they will appear here.
              </p>
            </IonText>
          </div>
        )}

        {/* ── Grouped notification list ────────────────────────────────── */}
        {grouped.map((section) => (
          <div key={section.tag} className="mb-6">
            {/* Timeline tag header */}
            <IonText className="mb-2 block text-xs font-semibold uppercase tracking-widest text-neutral-500">
              {section.tag}
            </IonText>

            <IonList className="rounded-2xl bg-neutral-900/60">
              {section.notifications.map((notification) => {
                const icon = CATEGORY_ICONS[notification.category];
                const colorClass = CATEGORY_COLORS[notification.category];

                return (
                  <IonItem
                    key={notification.id}
                    className={`rounded-none border-b border-neutral-800 last:border-b-0 ${
                      !notification.read ? 'bg-neutral-800/40' : ''
                    }`}
                    onClick={() => markAsRead(notification.id)}
                    detail={false}
                  >
                    {/* Avatar / icon slot */}
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800">
                      {notification.image ? (
                        <IonAvatar className="h-10 w-10">
                          <IonImg src={notification.image} alt="" />
                        </IonAvatar>
                      ) : (
                        <IonIcon
                          icon={icon}
                          className={`text-xl ${colorClass}`}
                        />
                      )}
                    </div>

                    {/* Content */}
                    <IonLabel className="ion-text-wrap py-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {/* Title with unread dot */}
                          <div className="flex items-center gap-1.5">
                            {!notification.read && (
                              <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                            )}
                            <IonText className="text-sm font-semibold text-neutral-200">
                              {notification.title}
                            </IonText>
                          </div>

                          {/* Body */}
                          {notification.body && (
                            <IonText color="medium">
                              <p className="mt-0.5 text-xs leading-relaxed">
                                {notification.body}
                              </p>
                            </IonText>
                          )}

                          {/* Actor */}
                          {notification.actor && (
                            <IonText color="medium">
                              <p className="mt-0.5 text-xs">
                                — {notification.actor}
                              </p>
                            </IonText>
                          )}
                        </div>

                        {/* Timestamp */}
                        <IonNote className="mt-0.5 shrink-0 text-[10px] text-neutral-500">
                          {formatTimestamp(notification.createdAt)}
                        </IonNote>
                      </div>
                    </IonLabel>

                    {/* Dismiss button */}
                    <IonButton
                      slot="end"
                      fill="clear"
                      size="small"
                      color="medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismissNotification(notification.id);
                      }}
                    >
                      <IonIcon icon={trashOutline} className="text-base" />
                    </IonButton>
                  </IonItem>
                );
              })}
            </IonList>
          </div>
        ))}

        {/* ── Unread count FAB (floating badge) ─────────────────────────── */}
        {unreadCount > 0 && (
          <IonFab vertical="bottom" horizontal="end" slot="fixed">
            <IonFabButton
              size="small"
              color="primary"
              onClick={markAllAsRead}
              title="Mark all as read"
            >
              <IonIcon icon={checkmarkDoneOutline} />
            </IonFabButton>
            <IonBadge className="absolute -right-1 -top-1" color="danger">
              {unreadCount}
            </IonBadge>
          </IonFab>
        )}
      </IonContent>
    </IonPage>
  );
};

export default NotificationCenter;