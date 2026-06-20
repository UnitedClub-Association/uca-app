// ─── Auth Stack ──────────────────────────────────────────────────────────────

export type AuthStackParamList = {
  /** Landing / welcome screen */
  Welcome: undefined;
  /** Login with email/password */
  Login: undefined;
  /** Registration form */
  Register: undefined;
  /** Forgot password flow */
  ForgotPassword: undefined;
  /** OTP / 2FA verification */
  VerifyOTP: { email: string; verificationId: string };
  /** T&Cs and privacy policy */
  Legal: undefined;
};

// ─── Main Dashboard Tabs ─────────────────────────────────────────────────────

export type MainTabParamList = {
  /** Social feed / content stream */
  Feed: undefined;
  /** Story viewer (full-screen overlay) */
  StoryViewer: undefined;
  /** Live broadcast panel / streamer view */
  LiveBroadcast: undefined;
  /** Explore / search / discovery hub */
  Explore: undefined;
  /** Marketplace classified listings */
  Marketplace: undefined;
  /** Main dashboard / analytics overview */
  Dashboard: undefined;
  /** Admin panel (admin/superadmin only) */
  AdminPanel: undefined;
  /** User profile page */
  Profile: { userId?: string };
  /** Direct / group messaging */
  Chat: { conversationId?: string };
};

// ─── Profiles Stack (nested under Profile tab) ───────────────────────────────

export type ProfileStackParamList = {
  /** My own profile */
  MyProfile: undefined;
  /** Another user's public profile */
  UserProfile: { userId: string };
  /** Edit own profile */
  EditProfile: undefined;
  /** Achievements / badges display */
  Achievements: { userId?: string };
  /** Rank progress / leaderboard */
  RankProgress: undefined;
};

// ─── Settings Stack ──────────────────────────────────────────────────────────

export type SettingsStackParamList = {
  /** Main settings menu */
  SettingsMain: undefined;
  /** Appearance / theme configuration */
  Appearance: undefined;
  /** Notification preferences */
  Notifications: undefined;
  /** Privacy & security settings */
  Privacy: undefined;
  /** Account management */
  Account: undefined;
  /** Language & region */
  Language: undefined;
  /** About app / credits */
  About: undefined;
  /** Help & support */
  Help: undefined;
};

// ─── Events Stack ────────────────────────────────────────────────────────────

export type EventsStackParamList = {
  /** Event hub / dashboard with highlighted and filtered events */
  EventsMain: undefined;
  /** Create a new club event */
  CreateEvent: undefined;
  /** View a single event detail */
  EventDetail: { eventId: string };
};

// ─── Root navigator ──────────────────────────────────────────────────────────

export type RootStackParamList = {
  /** Auth flow (shown when not authenticated) */
  Auth: undefined;
  /** Main app shell with tabs */
  Main: undefined;
  /** Settings (presented modally or as a stack) */
  Settings: undefined;
  /** Events hub (presented modally or stacked) */
  Events: undefined;
};

// ─── Screen names as const literals for safety ───────────────────────────────

export const AuthRoutes: Record<keyof AuthStackParamList, keyof AuthStackParamList> = {
  Welcome: 'Welcome',
  Login: 'Login',
  Register: 'Register',
  ForgotPassword: 'ForgotPassword',
  VerifyOTP: 'VerifyOTP',
  Legal: 'Legal',
};

export const MainTabRoutes: Record<keyof MainTabParamList, keyof MainTabParamList> = {
  Feed: 'Feed',
  StoryViewer: 'StoryViewer',
  LiveBroadcast: 'LiveBroadcast',
  Explore: 'Explore',
  Marketplace: 'Marketplace',
  Dashboard: 'Dashboard',
  AdminPanel: 'AdminPanel',
  Profile: 'Profile',
  Chat: 'Chat',
};

export const ProfileRoutes: Record<keyof ProfileStackParamList, keyof ProfileStackParamList> = {
  MyProfile: 'MyProfile',
  UserProfile: 'UserProfile',
  EditProfile: 'EditProfile',
  Achievements: 'Achievements',
  RankProgress: 'RankProgress',
};

export const SettingsRoutes: Record<keyof SettingsStackParamList, keyof SettingsStackParamList> = {
  SettingsMain: 'SettingsMain',
  Appearance: 'Appearance',
  Notifications: 'Notifications',
  Privacy: 'Privacy',
  Account: 'Account',
  Language: 'Language',
  About: 'About',
  Help: 'Help',
};

export const EventsRoutes: Record<keyof EventsStackParamList, keyof EventsStackParamList> = {
  EventsMain: 'EventsMain',
  CreateEvent: 'CreateEvent',
  EventDetail: 'EventDetail',
};

export const RootRoutes: Record<keyof RootStackParamList, keyof RootStackParamList> = {
  Auth: 'Auth',
  Main: 'Main',
  Settings: 'Settings',
  Events: 'Events',
};