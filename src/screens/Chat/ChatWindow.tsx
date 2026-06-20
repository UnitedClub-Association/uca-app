import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonAvatar,
  IonText,
  IonInput,
  IonIcon,
  IonFooter,
} from '@ionic/react';
import {
  sendSharp,
  lockClosedOutline,
  checkmarkCircle,
  ellipsisHorizontal,
} from 'ionicons/icons';
import { useChatStore } from '../../store/chatStore';
import type { ChatMessage } from '../../store/chatStore';

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Format an ISO timestamp into a human-readable time string (e.g. "10:30 AM").
 */
function formatTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  const m = minutes.toString().padStart(2, '0');
  return `${h}:${m} ${ampm}`;
}

/**
 * Format an ISO timestamp into a day label for date separators.
 */
function formatDateSeparator(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor(
    (today.getTime() - msgDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Format a read-receipt timestamp relative to now.
 */
function formatReadTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) return 'Just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatTime(isoString);
}

// ─── Bubble Component ──────────────────────────────────────────────────────────

interface MessageBubbleProps {
  message: ChatMessage;
  showSender: boolean;
  previousMessageIsOwn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = React.memo(
  ({ message, showSender, previousMessageIsOwn }) => {
    const isOwn = message.isOwn;
    const isSystem = message.type === 'system';

    // System messages (e.g. encryption notices)
    if (isSystem) {
      return (
        <div className="flex justify-center my-3 px-4">
          <span className="text-xs text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full">
            {message.content}
          </span>
        </div>
      );
    }

    const showHeader = showSender || !previousMessageIsOwn;

    return (
      <div
        className={`flex ${isOwn ? 'justify-end' : 'justify-start'} px-3 mb-0.5`}
      >
        <div
          className={`max-w-[80%] sm:max-w-[70%] ${
            isOwn ? 'items-end' : 'items-start'
          }`}
        >
          {/* Sender name (only for group chats, not own messages) */}
          {!isOwn && showHeader && (
            <p className="text-xs text-neutral-400 font-medium mb-0.5 ml-1">
              {message.senderName}
            </p>
          )}

          {/* Bubble */}
          <div
            className={`relative rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
              isOwn
                ? 'bg-[var(--ion-color-primary)] text-white rounded-br-md'
                : 'bg-neutral-100 dark:bg-neutral-800 text-[var(--ion-text-color)] rounded-bl-md'
            }`}
          >
            <p className="whitespace-pre-wrap break-words">{message.content}</p>

            {/* Timestamp + read receipt */}
            <div
              className={`flex items-center gap-1 mt-1 ${
                isOwn ? 'justify-end' : 'justify-start'
              }`}
            >
              <span
                className={`text-[10px] ${
                  isOwn ? 'text-white/70' : 'text-neutral-400'
                }`}
              >
                {formatTime(message.createdAt)}
              </span>

              {/* Read receipt for own messages */}
              {isOwn && message.readAt && (
                <IonIcon
                  icon={checkmarkCircle}
                  className="text-[10px] text-white/70"
                  title={`Read ${formatReadTime(message.readAt)}`}
                />
              )}

              {/* Encryption indicator on own messages */}
              {isOwn && message.isEncrypted && (
                <IonIcon
                  icon={lockClosedOutline}
                  className="text-[10px] text-white/50"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

MessageBubble.displayName = 'MessageBubble';

// ─── Date Separator ────────────────────────────────────────────────────────────

interface DateSeparatorProps {
  date: string;
}

const DateSeparator: React.FC<DateSeparatorProps> = React.memo(({ date }) => (
  <div className="flex justify-center my-3 px-4">
    <span className="text-xs text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full font-medium">
      {date}
    </span>
  </div>
));

DateSeparator.displayName = 'DateSeparator';

// ─── Main Component ───────────────────────────────────────────────────────────

const ChatWindow: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const contentRef = useRef<HTMLIonContentElement>(null);
  const inputRef = useRef<HTMLIonInputElement>(null);

  const { conversationId } = useParams<{ conversationId: string }>();

  // Store state
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const conversations = useChatStore((s) => s.conversations);
  const messages = useChatStore((s) => s.messages);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const setTyping = useChatStore((s) => s.setTyping);
  const simulateIncomingMessage = useChatStore((s) => s.simulateIncomingMessage);

  // Set the active conversation from route param
  useEffect(() => {
    if (conversationId) {
      setActiveConversation(conversationId);
    }
    // Cleanup: clear active conversation on unmount
    return () => {
      setActiveConversation(null);
    };
  }, [conversationId, setActiveConversation]);

  // Get the active conversation from the store based on route param
  // (the store's activeConversationId will be set by the navigator route)
  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );

  const convMessages = useMemo(
    () => (activeConversationId ? messages[activeConversationId] ?? [] : []),
    [messages, activeConversationId],
  );

  // Scroll to bottom when messages change
  const scrollToBottom = useCallback(
    (smooth = true) => {
      setTimeout(() => {
        contentRef.current?.scrollToBottom(smooth ? 300 : 0);
      }, 50);
    },
    [],
  );

  useEffect(() => {
    if (convMessages.length > 0) {
      scrollToBottom(true);
    }
  }, [convMessages.length, scrollToBottom]);

  // Simulate incoming messages for demo purposes
  useEffect(() => {
    if (!activeConversationId) return;

    const interval = setInterval(() => {
      const demoResponses = [
        'That sounds great!',
        'I agree with that plan.',
        'Let me check and get back to you.',
        '👍',
        'Perfect timing!',
        'Can we discuss this at the meeting?',
        'Sure, no problem!',
      ];
      const randomMsg =
        demoResponses[Math.floor(Math.random() * demoResponses.length)];
      simulateIncomingMessage(activeConversationId, randomMsg);
    }, 30000); // every 30 seconds

    return () => clearInterval(interval);
  }, [activeConversationId, simulateIncomingMessage]);

  // ─── Send handler ─────────────────────────────────────────────────────

  const handleSend = useCallback(() => {
    const trimmed = inputText.trim();
    if (!trimmed || !activeConversationId) return;

    sendMessage(activeConversationId, trimmed);
    setInputText('');
    scrollToBottom(true);
  }, [inputText, activeConversationId, sendMessage, scrollToBottom]);

  // Enter key handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // Typing indicator
  const handleInputChange = useCallback(
    (e: CustomEvent) => {
      const value = (e.detail.value ?? '') as string;
      setInputText(value);

      if (activeConversationId) {
        setTyping(activeConversationId, value.length > 0);
        // Auto-stop typing after 3 seconds of no input
        if (value.length > 0) {
          clearTimeout((window as any).__typingTimeout);
          (window as any).__typingTimeout = setTimeout(() => {
            if (activeConversationId) {
              setTyping(activeConversationId, false);
            }
          }, 3000);
        }
      }
    },
    [activeConversationId, setTyping],
  );

  // Build grouped messages with date separators
  const renderMessages = useCallback(() => {
    if (convMessages.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <IonIcon
            icon={lockClosedOutline}
            className="text-4xl text-neutral-300 mb-2"
          />
          <p className="text-sm text-neutral-400">
            Messages are end-to-end encrypted. No one outside this chat can read
            them.
          </p>
        </div>
      );
    }

    const elements: React.ReactNode[] = [];
    let lastDateStr = '';

    for (let i = 0; i < convMessages.length; i++) {
      const msg = convMessages[i];
      const msgDate = formatDateSeparator(msg.createdAt);

      // Insert date separator if the day changed
      if (msgDate !== lastDateStr) {
        lastDateStr = msgDate;
        elements.push(<DateSeparator key={`date-${msg.id}`} date={msgDate} />);
      }

      // Determine if we should show the sender name/avatar
      const prevMsg = i > 0 ? convMessages[i - 1] : null;
      const showSender =
        !msg.isOwn &&
        (!prevMsg ||
          prevMsg.senderId !== msg.senderId ||
          formatDateSeparator(prevMsg.createdAt) !== msgDate);
      const previousMessageIsOwn = prevMsg ? prevMsg.isOwn : false;

      elements.push(
        <MessageBubble
          key={msg.id}
          message={msg}
          showSender={showSender}
          previousMessageIsOwn={previousMessageIsOwn}
        />,
      );
    }

    return elements;
  }, [convMessages]);

  // Active typing users (excluding local user)
  const remoteTypingUsers = useMemo(
    () =>
      activeConversation?.typingUsers.filter((t) => t.userId !== 'user-local') ??
      [],
    [activeConversation],
  );

  // Online status text
  const onlineParticipants = useMemo(
    () =>
      activeConversation?.participants.filter(
        (p) => p.isOnline && p.userId !== 'user-local',
      ) ?? [],
    [activeConversation],
  );

  // If no conversation is active
  if (!activeConversation) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/Chat" />
            </IonButtons>
            <IonTitle>Chat</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div className="flex flex-col items-center justify-center h-full text-center">
            <IonText className="text-lg text-neutral-500">
              Select a conversation
            </IonText>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      {/* ─── Header ───────────────────────────────────────────────────── */}
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/Chat" />
          </IonButtons>

          <IonAvatar slot="start" className="ml-2 w-9 h-9">
            <img
              src={activeConversation.avatar}
              alt={activeConversation.title}
            />
          </IonAvatar>

          <IonTitle className="text-sm pl-1">
            <div className="flex flex-col items-start leading-tight">
              <span className="text-sm font-semibold truncate max-w-[160px]">
                {activeConversation.title}
              </span>
              {remoteTypingUsers.length > 0 ? (
                <span className="text-[10px] text-[var(--ion-color-primary)] italic">
                  typing...
                </span>
              ) : onlineParticipants.length > 0 ? (
                <span className="text-[10px] text-green-500">
                  ● Online
                </span>
              ) : (
                <span className="text-[10px] text-neutral-400">
                  Offline
                </span>
              )}
            </div>
          </IonTitle>

          <IonButtons slot="end">
            <IonIcon
              icon={ellipsisHorizontal}
              className="text-xl px-2"
            />
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      {/* ─── Message Content ──────────────────────────────────────────── */}
      <IonContent ref={contentRef} className="ion-padding-top">
        {/* Encryption safety badge */}
        <div className="flex justify-center mb-2 px-4">
          <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 bg-neutral-50 dark:bg-neutral-900 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-700">
            <IonIcon icon={lockClosedOutline} className="text-xs" />
            🔒 End-to-End Encrypted
          </span>
        </div>

        {/* Message stream */}
        <div className="pb-2">{renderMessages()}</div>

        {/* Bottom padding for typing indicator */}
        <div className="h-4" />
      </IonContent>

      {/* ─── Typing Indicator ──────────────────────────────────────────── */}
      {remoteTypingUsers.length > 0 && (
        <div className="px-4 py-1 text-xs text-[var(--ion-color-primary)] italic bg-white dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-800">
          {remoteTypingUsers
            .map((t) => t.userName)
            .join(', ')}{' '}
          {remoteTypingUsers.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {/* ─── Footer Input ─────────────────────────────────────────────── */}
      <IonFooter>
        <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800">
          {/* Safety badge on input area */}
          <div className="flex items-center gap-1 text-[10px] text-neutral-400 shrink-0">
            <IonIcon icon={lockClosedOutline} className="text-xs" />
          </div>

          <IonInput
            ref={inputRef}
            placeholder="Message..."
            value={inputText}
            onIonInput={handleInputChange}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-neutral-100 dark:bg-neutral-800 rounded-full px-4 py-1 text-sm"
            clearInput={false}
          />

          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--ion-color-primary)] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            aria-label="Send message"
          >
            <IonIcon icon={sendSharp} className="text-lg" />
          </button>
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default ChatWindow;