import React, { useEffect, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonList,
  IonItem,
  IonAvatar,
  IonLabel,
  IonNote,
  IonBadge,
  IonText,
  IonSearchbar,
  IonRefresher,
  IonRefresherContent,
  IonIcon,
  useIonRouter,
} from '@ionic/react';
import { chatbubblesOutline } from 'ionicons/icons';
import { useChatStore } from '../../store/chatStore';
import type { ChatConversation } from '../../store/chatStore';

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Format a relative timestamp (e.g. "2m", "1h", "3d") from an ISO date string.
 */
function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const date = new Date(isoString).getTime();
  const diffMs = now - date;

  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return 'now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w`;

  const months = Math.floor(days / 30);
  return `${months}mo`;
}

/**
 * Truncate a message snippet to a maximum length, appending "..." if needed.
 */
function truncateSnippet(text: string, maxLen = 55): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 3)}...`;
}

// ─── Conversation Row ──────────────────────────────────────────────────────────

interface ConversationRowProps {
  conversation: ChatConversation;
  onClick: (conversationId: string) => void;
}

const ConversationRow: React.FC<ConversationRowProps> = React.memo(
  ({ conversation, onClick }) => {
    const {
      id,
      title,
      avatar,
      lastMessage,
      lastActivityAt,
      unreadCount,
      isGroup,
      typingUsers,
    } = conversation;

    const hasUnread = unreadCount > 0;
    const hasTyping = typingUsers.length > 0;

    return (
      <IonItem
        button
        detail={false}
        className={`chat-list-item ${hasUnread ? 'ion-margin-bottom' : ''}`}
        onClick={() => onClick(id)}
      >
        {/* ─── Avatar ──────────────────────────────────────────────────── */}
        <IonAvatar slot="start" className="relative">
          <img
            src={avatar}
            alt={title}
            className={`rounded-full ${isGroup ? 'ring-2 ring-[var(--ion-color-primary)]' : ''}`}
          />
          {hasUnread && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[var(--ion-color-danger)] rounded-full border-2 border-white" />
          )}
        </IonAvatar>

        {/* ─── Content ─────────────────────────────────────────────────── */}
        <IonLabel className="ion-text-wrap">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold truncate max-w-[70%]">
              {title}
              {isGroup && (
                <span className="ml-1 text-xs text-neutral-400 font-normal">
                  (Group)
                </span>
              )}
            </h2>
            <IonNote className="text-xs">{formatRelativeTime(lastActivityAt)}</IonNote>
          </div>

          <div className="flex items-center justify-between mt-0.5">
            {hasTyping ? (
              <p className="text-sm text-[var(--ion-color-primary)] italic truncate max-w-[75%]">
                typing...
              </p>
            ) : (
              <p
                className={`text-sm truncate max-w-[75%] ${
                  hasUnread
                    ? 'font-medium text-[var(--ion-text-color)]'
                    : 'text-neutral-400'
                }`}
              >
                {truncateSnippet(lastMessage)}
              </p>
            )}

            {hasUnread && (
              <IonBadge color="danger" className="text-xs min-w-[20px] flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </IonBadge>
            )}
          </div>
        </IonLabel>
      </IonItem>
    );
  },
);

ConversationRow.displayName = 'ConversationRow';

// ─── ChatList Screen ───────────────────────────────────────────────────────────

const ChatList: React.FC = () => {
  const router = useIonRouter();

  const conversations = useChatStore((s) => s.conversations);
  const seedMockData = useChatStore((s) => s.seedMockData);

  // Seed mock data on first mount
  useEffect(() => {
    if (conversations.length === 0) {
      seedMockData();
    }
  }, [conversations.length, seedMockData]);

  // Navigate to a conversation window
  const handleConversationClick = useCallback(
    (conversationId: string) => {
      router.push(`/Chat/${conversationId}`, 'forward');
    },
    [router],
  );

  // Pull-to-refresh handler (re-seeds fresh mock data)
  const handleRefresh = useCallback(
    async (event: CustomEvent) => {
      seedMockData();
      // Simulate network delay for realistic UX
      await new Promise((resolve) => setTimeout(resolve, 600));
      event.detail.complete();
    },
    [seedMockData],
  );

  // Sort conversations by most recent activity descending
  const sortedConversations = [...conversations].sort(
    (a, b) =>
      new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime(),
  );

  return (
    <IonPage>
      {/* ─── Header ───────────────────────────────────────────────────── */}
      <IonHeader>
        <IonToolbar>
          <IonTitle>Messages</IonTitle>
        </IonToolbar>
      </IonHeader>

      {/* ─── Content ──────────────────────────────────────────────────── */}
      <IonContent className="ion-padding-bottom">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* Search bar */}
        <IonSearchbar
          placeholder="Search conversations..."
          className="px-2 pt-2"
        />

        {/* Empty state */}
        {sortedConversations.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <IonIcon
              icon={chatbubblesOutline}
              className="text-6xl text-neutral-300 mb-4"
            />
            <IonText className="text-lg font-medium text-neutral-500">
              No conversations yet
            </IonText>
            <p className="text-sm text-neutral-400 mt-2 max-w-xs">
              Start a new chat by tapping the compose button or finding someone
              to message.
            </p>
          </div>
        )}

        {/* Conversation list */}
        {sortedConversations.length > 0 && (
          <IonList lines="inset" className="mt-1">
            {sortedConversations.map((conv) => (
              <React.Fragment key={conv.id}>
                <ConversationRow
                  conversation={conv}
                  onClick={handleConversationClick}
                />
                {/* Divider between DMs and groups */}
                {!conv.isGroup &&
                  sortedConversations.findIndex(
                    (c) => c.id === conv.id,
                  ) === sortedConversations.filter((c) => !c.isGroup).length -
                    1 &&
                  sortedConversations.some((c) => c.isGroup) && (
                    <div className="px-4 py-2 text-xs uppercase tracking-wider text-neutral-400 bg-neutral-50 dark:bg-neutral-900 font-semibold">
                      Group Chats
                    </div>
                  )}
              </React.Fragment>
            ))}

            {/* Key indicator */}
            <div className="px-4 py-4 text-center">
              <span className="text-xs text-neutral-400">
                🔒 All messages are end-to-end encrypted
              </span>
            </div>
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};

export default ChatList;