import React from 'react';
import {
  homeOutline,
  searchOutline,
  storefrontOutline,
  calendarOutline,
  chatbubblesOutline,
  gridOutline,
  personOutline,
} from 'ionicons/icons';
import { IonRouterOutlet, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/react';
import { Route, Redirect, Switch } from 'react-router-dom';
import { ThemeProvider } from '../theme/ThemeContext';
import FeedMain from '../screens/Feed/FeedMain';
import CreatePost from '../screens/Feed/CreatePost';
import StoryViewer from '../screens/Feed/StoryViewer';
import LiveBroadcast from '../screens/Feed/LiveBroadcast';

/* ==========================================================================
   Auth Screen Imports
   ========================================================================== */

import WelcomeScreen from '../screens/Auth/Welcome';
import LoginScreen from '../screens/Auth/Login';
import RegisterScreen from '../screens/Auth/Register';
import DashboardMain from '../screens/Dashboard/DashboardMain';
import EventsMain from '../screens/Events/EventsMain';
import CreateEvent from '../screens/Events/CreateEvent';

/* ==========================================================================
   Placeholder Screen for screens not yet built
   ========================================================================== */

import ChatList from '../screens/Chat/ChatList';
import ChatWindow from '../screens/Chat/ChatWindow';
import ExploreMain from '../screens/Explore/ExploreMain';
import MarketplaceMain from '../screens/Marketplace/MarketplaceMain';
import AdminPanel from '../screens/Admin/AdminPanel';
import AchievementsMain from '../screens/Badges/AchievementsMain';
import ProfileMain from '../screens/Profile/ProfileMain';

const PlaceholderScreen: React.FC<{ name: string }> = ({ name }) => (
  <div className="flex h-full w-full items-center justify-center">
    <p className="text-lg text-neutral-500">{name} — Coming Soon</p>
  </div>
);

const ForgotPasswordScreen: React.FC = () => <PlaceholderScreen name="Forgot Password" />;
const VerifyOTPScreen: React.FC = () => <PlaceholderScreen name="Verify OTP" />;
const LegalScreen: React.FC = () => <PlaceholderScreen name="Legal" />;

const FeedScreen: React.FC = () => <FeedMain />;
const ChatScreen: React.FC = () => <ChatList />;
const ExploreScreen: React.FC = () => <ExploreMain />;
const MarketplaceScreen: React.FC = () => <MarketplaceMain />;

const DashboardScreen: React.FC = () => <DashboardMain />;
const AdminPanelScreen: React.FC = () => <AdminPanel />;
const ProfileScreen: React.FC = () => <ProfileMain />;
const AchievementsScreen: React.FC = () => <AchievementsMain />;

/* ==========================================================================
   Tabs Layout — rendered inside the /tabs route via render-prop
   ========================================================================== */

const TabsLayout: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Switch>
        {/* ── Feed channels ──────────────────────────────────────────────── */}
        <Route exact path="/tabs/feed" component={FeedScreen} />
        <Route exact path="/tabs/feed/create-post" component={CreatePost} />
        <Route exact path="/tabs/feed/story-viewer" component={StoryViewer} />
        <Route exact path="/tabs/feed/live-broadcast" component={LiveBroadcast} />

        {/* ── Explore ────────────────────────────────────────────────────── */}
        <Route exact path="/tabs/explore" component={ExploreScreen} />

        {/* ── Marketplace ────────────────────────────────────────────────── */}
        <Route exact path="/tabs/marketplace" component={MarketplaceScreen} />

        {/* ── Events ─────────────────────────────────────────────────────── */}
        <Route exact path="/tabs/events" component={EventsMain} />
        <Route exact path="/tabs/events/create" component={CreateEvent} />

        {/* ── Dashboard ──────────────────────────────────────────────────── */}
        <Route exact path="/tabs/dashboard" component={DashboardScreen} />
        <Route exact path="/tabs/admin" component={AdminPanelScreen} />

        {/* ── Chat ───────────────────────────────────────────────────────── */}
        <Route exact path="/tabs/chat" component={ChatScreen} />
        <Route exact path="/tabs/chat/:conversationId" component={ChatWindow} />

        {/* ── Profile ────────────────────────────────────────────────────── */}
        <Route exact path="/tabs/profile" component={ProfileScreen} />
        <Route exact path="/tabs/profile/achievements" component={AchievementsScreen} />

        {/* ── Fallback inside tabs ───────────────────────────────────────── */}
        <Redirect exact from="/tabs" to="/tabs/feed" />
        <Redirect to="/tabs/feed" />
      </Switch>
    </IonRouterOutlet>

    {/* ── Tab Bar ──────────────────────────────────────────────────────────── */}
    <IonTabBar slot="bottom">
      <IonTabButton tab="feed" href="/tabs/feed">
        <IonIcon icon={homeOutline} />
        <IonLabel>Feed</IonLabel>
      </IonTabButton>

      <IonTabButton tab="explore" href="/tabs/explore">
        <IonIcon icon={searchOutline} />
        <IonLabel>Explore</IonLabel>
      </IonTabButton>

      <IonTabButton tab="marketplace" href="/tabs/marketplace">
        <IonIcon icon={storefrontOutline} />
        <IonLabel>Marketplace</IonLabel>
      </IonTabButton>

      <IonTabButton tab="events" href="/tabs/events">
        <IonIcon icon={calendarOutline} />
        <IonLabel>Events</IonLabel>
      </IonTabButton>

      <IonTabButton tab="dashboard" href="/tabs/dashboard">
        <IonIcon icon={gridOutline} />
        <IonLabel>Dashboard</IonLabel>
      </IonTabButton>

      <IonTabButton tab="chat" href="/tabs/chat">
        <IonIcon icon={chatbubblesOutline} />
        <IonLabel>Chat</IonLabel>
      </IonTabButton>

      <IonTabButton tab="profile" href="/tabs/profile">
        <IonIcon icon={personOutline} />
        <IonLabel>Profile</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

/* ==========================================================================
   Root Navigator — clean multi-stack architecture
   ========================================================================== */

const RootNavigator: React.FC = () => {
  return (
    <ThemeProvider>
      <Switch>
        {/* Strict root redirect */}
        <Route exact path="/" render={() => <Redirect to="/welcome" />} />

        {/* Standalone auth routes (outer level, no tabs) */}
        <Route exact path="/welcome" component={WelcomeScreen} />
        <Route exact path="/login" component={LoginScreen} />
        <Route exact path="/register" component={RegisterScreen} />
        <Route exact path="/forgot-password" component={ForgotPasswordScreen} />
        <Route exact path="/verify-otp" component={VerifyOTPScreen} />
        <Route exact path="/legal" component={LegalScreen} />

        {/* Main app shell — tabs rendered inside a render-prop Route */}
        <Route path="/tabs" render={() => <TabsLayout />} />

        {/* Catch-all fallback */}
        <Redirect to="/welcome" />
      </Switch>
    </ThemeProvider>
  );
};

export default RootNavigator;