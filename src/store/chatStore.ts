import { create } from 'zustand';

// ─── Types ────────────────────────────────────────────────────────────────────

export type MessageType = 'text' | 'image' | 'system' | 'share';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  type: MessageType;
  /** ISO timestamp of when the message was sent */
  createdAt: string;
  /** ISO timestamp of when the message was read (null if unread) */
  readAt: string | null;
  /** Whether the message was sent by the current (local) user */
  isOwn: boolean;
  /** Whether this message has been self-destruct scheduled */
  isSelfDestructing: boolean;
  /** Whether the payload is E2EE-encrypted */
  isEncrypted: boolean;
}

export interface TypingUser {
  userId: string;
  userName: string;
  /** ISO timestamp of the last typing burst */
  lastTypingAt: string;
}

export interface ChatParticipant {
  userId: string;
  userName: string;
  userAvatar: string;
  isOnline: boolean;
  lastSeenAt: string | null;
}

export interface ChatConversation {
  id: string;
  /** Human-readable conversation title (user name for DMs, group name for groups) */
  title: string;
  /** Avatar url for the conversation */
  avatar: string;
  /** Participants in this conversation */
  participants: ChatParticipant[];
  /** Most recent message snippet for preview */
  lastMessage: string;
  /** ISO timestamp of the most recent activity */
  lastActivityAt: string;
  /** Number of unread messages */
  unreadCount: number;
  /** Whether the conversation is a group chat */
  isGroup: boolean;
  /** Typing indicator state per user in this conversation */
  typingUsers: TypingUser[];
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────

const MOCK_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Ethan',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Fiona',
];

function generateMockConversations(): ChatConversation[] {
  const now = new Date();

  const convos: ChatConversation[] = [
    {
      id: 'conv-dm-1',
      title: 'Alice Rivera',
      avatar: MOCK_AVATARS[0],
      participants: [
        {
          userId: 'user-alice',
          userName: 'Alice Rivera',
          userAvatar: MOCK_AVATARS[0],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
      ],
      lastMessage: 'Hey, are you coming to the club meeting tomorrow?',
      lastActivityAt: new Date(now.getTime() - 2 * 60000).toISOString(),
      unreadCount: 2,
      isGroup: false,
      typingUsers: [
        {
          userId: 'user-alice',
          userName: 'Alice Rivera',
          lastTypingAt: new Date(now.getTime() - 30000).toISOString(),
        },
      ],
    },
    {
      id: 'conv-dm-2',
      title: 'Bob Chen',
      avatar: MOCK_AVATARS[1],
      participants: [
        {
          userId: 'user-bob',
          userName: 'Bob Chen',
          userAvatar: MOCK_AVATARS[1],
          isOnline: false,
          lastSeenAt: new Date(now.getTime() - 3600000).toISOString(),
        },
      ],
      lastMessage: 'Sure, I\'ll send you the photos from the event 📸',
      lastActivityAt: new Date(now.getTime() - 45 * 60000).toISOString(),
      unreadCount: 0,
      isGroup: false,
      typingUsers: [],
    },
    {
      id: 'conv-dm-3',
      title: 'Charlie Kim',
      avatar: MOCK_AVATARS[2],
      participants: [
        {
          userId: 'user-charlie',
          userName: 'Charlie Kim',
          userAvatar: MOCK_AVATARS[2],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
      ],
      lastMessage: 'The draft looks great! Just a few minor edits needed.',
      lastActivityAt: new Date(now.getTime() - 10 * 60000).toISOString(),
      unreadCount: 1,
      isGroup: false,
      typingUsers: [],
    },
    {
      id: 'conv-dm-4',
      title: 'Diana Patel',
      avatar: MOCK_AVATARS[3],
      participants: [
        {
          userId: 'user-diana',
          userName: 'Diana Patel',
          userAvatar: MOCK_AVATARS[3],
          isOnline: false,
          lastSeenAt: new Date(now.getTime() - 7200000).toISOString(),
        },
      ],
      lastMessage: 'Thanks for the invite! I\'ll RSVP right now.',
      lastActivityAt: new Date(now.getTime() - 120 * 60000).toISOString(),
      unreadCount: 0,
      isGroup: false,
      typingUsers: [],
    },
    {
      id: 'conv-dm-5',
      title: 'Ethan Walker',
      avatar: MOCK_AVATARS[4],
      participants: [
        {
          userId: 'user-ethan',
          userName: 'Ethan Walker',
          userAvatar: MOCK_AVATARS[4],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
      ],
      lastMessage: 'Absolutely! Count me in for the volunteer day.',
      lastActivityAt: new Date(now.getTime() - 5 * 60000).toISOString(),
      unreadCount: 3,
      isGroup: false,
      typingUsers: [],
    },
    {
      id: 'conv-group-1',
      title: 'UCA Events Committee',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GroupEvent',
      participants: [
        {
          userId: 'user-alice',
          userName: 'Alice Rivera',
          userAvatar: MOCK_AVATARS[0],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
        {
          userId: 'user-bob',
          userName: 'Bob Chen',
          userAvatar: MOCK_AVATARS[1],
          isOnline: false,
          lastSeenAt: new Date(now.getTime() - 3600000).toISOString(),
        },
        {
          userId: 'user-charlie',
          userName: 'Charlie Kim',
          userAvatar: MOCK_AVATARS[2],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
        {
          userId: 'user-diana',
          userName: 'Diana Patel',
          userAvatar: MOCK_AVATARS[3],
          isOnline: false,
          lastSeenAt: new Date(now.getTime() - 7200000).toISOString(),
        },
        {
          userId: 'user-local',
          userName: 'Me',
          userAvatar: MOCK_AVATARS[5],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
      ],
      lastMessage: 'Alice: The venue is confirmed for Saturday! 🎉',
      lastActivityAt: new Date(now.getTime() - 1 * 60000).toISOString(),
      unreadCount: 5,
      isGroup: true,
      typingUsers: [
        {
          userId: 'user-charlie',
          userName: 'Charlie Kim',
          lastTypingAt: new Date(now.getTime() - 10000).toISOString(),
        },
      ],
    },
    {
      id: 'conv-group-2',
      title: 'Tech Club Devs',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GroupTech',
      participants: [
        {
          userId: 'user-ethan',
          userName: 'Ethan Walker',
          userAvatar: MOCK_AVATARS[4],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
        {
          userId: 'user-fiona',
          userName: 'Fiona Lopez',
          userAvatar: MOCK_AVATARS[5],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
        {
          userId: 'user-local',
          userName: 'Me',
          userAvatar: MOCK_AVATARS[5],
          isOnline: true,
          lastSeenAt: now.toISOString(),
        },
      ],
      lastMessage: 'Fiona: I just pushed the new branch. PR is ready for review.',
      lastActivityAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      unreadCount: 0,
      isGroup: true,
      typingUsers: [],
    },
  ];

  return convos;
}

function generateMockMessages(
  conversationId: string,
  participantNames: string[],
  participantAvatars: string[],
): ChatMessage[] {
  const now = Date.now();
  const baseMessages: Array<{
    content: string;
    isOwn: boolean;
    senderIndex: number;
    minsAgo: number;
    isEncrypted: boolean;
    type?: MessageType;
  }> = [
    { content: 'Hey everyone! Just checking in on this group.', isOwn: true, senderIndex: 0, minsAgo: 120, isEncrypted: true },
    { content: 'I\'ve been working on the proposal draft. Let me share it here.', isOwn: false, senderIndex: 1, minsAgo: 115, isEncrypted: true },
    { content: 'Sounds great! Looking forward to seeing it.', isOwn: true, senderIndex: 0, minsAgo: 110, isEncrypted: true },
    { content: 'Here\'s the link to the document: [DOCUMENT] 📄', isOwn: false, senderIndex: 1, minsAgo: 100, isEncrypted: true },
    { content: 'I\'ve reviewed it — great work! A few suggestions in the comments.', isOwn: false, senderIndex: 2, minsAgo: 80, isEncrypted: true },
    { content: 'Thanks for the feedback! I\'ll incorporate those changes.', isOwn: false, senderIndex: 1, minsAgo: 75, isEncrypted: true },
    { content: 'Also, should we schedule a sync meeting this week?', isOwn: true, senderIndex: 0, minsAgo: 60, isEncrypted: true },
    { content: 'Good idea. How about Thursday at 3 PM?', isOwn: false, senderIndex: 2, minsAgo: 55, isEncrypted: true },
    { content: 'Thursday 3 PM works for me! 👍', isOwn: false, senderIndex: 1, minsAgo: 50, isEncrypted: true },
    { content: 'Perfect, I\'ll send out the calendar invite.', isOwn: true, senderIndex: 0, minsAgo: 45, isEncrypted: true },
    { content: '🔒 End-to-End Encrypted Chat', isOwn: true, senderIndex: 0, minsAgo: 30, isEncrypted: true, type: 'system' },
    { content: 'Don\'t forget to bring the printed flyers to the meeting!', isOwn: false, senderIndex: 1, minsAgo: 15, isEncrypted: true },
    { content: 'Got it! I\'ll print them tomorrow morning.', isOwn: true, senderIndex: 0, minsAgo: 10, isEncrypted: true },
    { content: 'Has anyone seen the latest update on the event page?', isOwn: false, senderIndex: 2, minsAgo: 5, isEncrypted: true },
    { content: 'Yes, the RSVP count is looking strong! Already 50+ confirmed.', isOwn: false, senderIndex: 1, minsAgo: 1, isEncrypted: true },
  ];

  return baseMessages.map((m, i) => ({
    id: `msg-${conversationId}-${i}`,
    conversationId,
    senderId: m.isOwn ? 'user-local' : `user-${participantNames[m.senderIndex]?.toLowerCase() ?? 'unknown'}`,
    senderName: m.isOwn ? 'Me' : (participantNames[m.senderIndex] ?? 'Unknown'),
    senderAvatar: m.isOwn ? participantAvatars[0] : (participantAvatars[m.senderIndex] ?? participantAvatars[0]),
    content: m.content,
    type: m.type ?? 'text',
    createdAt: new Date(now - m.minsAgo * 60000).toISOString(),
    readAt: m.isOwn ? new Date(now - m.minsAgo * 60000 + 1000).toISOString() : null,
    isOwn: m.isOwn,
    isSelfDestructing: false,
    isEncrypted: m.isEncrypted,
  }));
}

// ─── Default DM / group messages lookup ────────────────────────────────────────

function buildMessageMap(
  conversations: ChatConversation[],
): Record<string, ChatMessage[]> {
  const map: Record<string, ChatMessage[]> = {};

  for (const conv of conversations) {
    const names = conv.participants.map((p) => p.userName);
    const avatars = conv.participants.map((p) => p.userAvatar);
    if (conv.isGroup) {
      map[conv.id] = generateMockMessages(conv.id, names.slice(0, 3), avatars);
    } else {
      // DM: simpler 2-person exchange
      map[conv.id] = generateMockMessages(conv.id, names.slice(0, 1), avatars).slice(0, 8);
    }
  }

  return map;
}

// ─── Store Interface ──────────────────────────────────────────────────────────

export interface ChatState {
  /** All active conversations */
  conversations: ChatConversation[];
  /** Messages grouped by conversation id */
  messages: Record<string, ChatMessage[]>;
  /** Currently active/focused conversation id */
  activeConversationId: string | null;
  /** Whether the chat list is loading */
  isLoading: boolean;
  /** Error state */
  error: string | null;

  // ─── Actions ───

  /** Seed the store with initial mock data */
  seedMockData: () => void;

  /** Set the active conversation */
  setActiveConversation: (conversationId: string | null) => void;

  /** Send a new text message to a conversation */
  sendMessage: (conversationId: string, content: string) => void;

  /** Mark all messages in a conversation as read */
  markConversationRead: (conversationId: string) => void;

  /** Set / clear typing indicator for the local user in a conversation */
  setTyping: (conversationId: string, isTyping: boolean) => void;

  /** Simulate receiving an incoming message from a remote user */
  simulateIncomingMessage: (conversationId: string, content: string) => void;

  /** Update a conversation's lastMessage snippet */
  updateConversationPreview: (conversationId: string, snippet: string) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useChatStore = create<ChatState>()((set, get) => ({
  conversations: [],
  messages: {},
  activeConversationId: null,
  isLoading: false,
  error: null,

  // ─── Seed ─────────────────────────────────────────────────────────────

  seedMockData: () => {
    const conversations = generateMockConversations();
    const messages = buildMessageMap(conversations);
    set({
      conversations,
      messages,
      isLoading: false,
      error: null,
    });
  },

  // ─── Active conversation ──────────────────────────────────────────────

  setActiveConversation: (conversationId) => {
    set({ activeConversationId: conversationId });

    // Auto-mark as read when opening a conversation
    if (conversationId) {
      get().markConversationRead(conversationId);
    }
  },

  // ─── Send message ────────────────────────────────────────────────────

  sendMessage: (conversationId, content) => {
    const { conversations, messages } = get();
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    const now = new Date();
    const newMessage: ChatMessage = {
      id: `msg-${conversationId}-${now.getTime()}`,
      conversationId,
      senderId: 'user-local',
      senderName: 'Me',
      senderAvatar: MOCK_AVATARS[5],
      content: `[ENCRYPTED]\n${content}`,
      type: 'text',
      createdAt: now.toISOString(),
      readAt: now.toISOString(),
      isOwn: true,
      isSelfDestructing: false,
      isEncrypted: true,
    };

    const existing = messages[conversationId] ?? [];
    const updatedMessages = [...existing, newMessage];

    // Update the conversation's lastMessage snippet and timestamp
    const updatedConversations = conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            lastMessage: content.length > 60 ? `${content.slice(0, 57)}...` : content,
            lastActivityAt: now.toISOString(),
            unreadCount: 0, // Own messages don't count as unread
          }
        : c,
    );

    set({
      messages: { ...messages, [conversationId]: updatedMessages },
      conversations: updatedConversations,
    });
  },

  // ─── Mark read ────────────────────────────────────────────────────────

  markConversationRead: (conversationId) => {
    const { conversations, messages } = get();

    // Reset unread count
    const updatedConvos = conversations.map((c) =>
      c.id === conversationId ? { ...c, unreadCount: 0 } : c,
    );

    // Stamp readAt on all messages that don't have it
    const convMessages = messages[conversationId];
    if (convMessages) {
      const now = new Date().toISOString();
      const updatedMsgs = convMessages.map((m) =>
        !m.isOwn && m.readAt === null ? { ...m, readAt: now } : m,
      );
      set({
        conversations: updatedConvos,
        messages: { ...messages, [conversationId]: updatedMsgs },
      });
    } else {
      set({ conversations: updatedConvos });
    }
  },

  // ─── Typing indicator ─────────────────────────────────────────────────

  setTyping: (conversationId, isTyping) => {
    const { conversations } = get();
    const now = new Date().toISOString();

    const updatedConvos = conversations.map((c) => {
      if (c.id !== conversationId) return c;

      if (isTyping) {
        // Add/update local user's typing indicator
        const existingIndex = c.typingUsers.findIndex(
          (t) => t.userId === 'user-local',
        );
        const typingUser: TypingUser = {
          userId: 'user-local',
          userName: 'Me',
          lastTypingAt: now,
        };

        let updatedTypingUsers: TypingUser[];
        if (existingIndex >= 0) {
          updatedTypingUsers = [...c.typingUsers];
          updatedTypingUsers[existingIndex] = typingUser;
        } else {
          updatedTypingUsers = [...c.typingUsers, typingUser];
        }

        return { ...c, typingUsers: updatedTypingUsers };
      } else {
        // Remove local user's typing indicator
        return {
          ...c,
          typingUsers: c.typingUsers.filter((t) => t.userId !== 'user-local'),
        };
      }
    });

    set({ conversations: updatedConvos });
  },

  // ─── Simulate incoming message ────────────────────────────────────────

  simulateIncomingMessage: (conversationId, content) => {
    const { conversations, messages } = get();
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    // Pick a random remote participant as the sender
    const remoteParticipants = conv.participants.filter(
      (p) => p.userId !== 'user-local',
    );
    if (remoteParticipants.length === 0) return;
    const sender =
      remoteParticipants[Math.floor(Math.random() * remoteParticipants.length)];

    const now = new Date();
    const newMessage: ChatMessage = {
      id: `msg-${conversationId}-incoming-${now.getTime()}`,
      conversationId,
      senderId: sender.userId,
      senderName: sender.userName,
      senderAvatar: sender.userAvatar,
      content: `[ENCRYPTED]\n${content}`,
      type: 'text',
      createdAt: now.toISOString(),
      readAt: null,
      isOwn: false,
      isSelfDestructing: false,
      isEncrypted: true,
    };

    const existing = messages[conversationId] ?? [];
    const updatedMessages = [...existing, newMessage];

    const updatedConvos = conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            lastMessage:
              content.length > 60 ? `${content.slice(0, 57)}...` : content,
            lastActivityAt: now.toISOString(),
            unreadCount:
              conversationId === get().activeConversationId
                ? c.unreadCount
                : c.unreadCount + 1,
          }
        : c,
    );

    set({
      messages: { ...messages, [conversationId]: updatedMessages },
      conversations: updatedConvos,
    });
  },

  // ─── Update conversation preview ──────────────────────────────────────

  updateConversationPreview: (conversationId, snippet) => {
    const { conversations } = get();
    set({
      conversations: conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessage:
                snippet.length > 60 ? `${snippet.slice(0, 57)}...` : snippet,
              lastActivityAt: new Date().toISOString(),
            }
          : c,
      ),
    });
  },
}));