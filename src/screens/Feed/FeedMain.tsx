import React, { useEffect, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  IonText,
  IonSpinner,
} from '@ionic/react';
import type { RefresherEventDetail } from '@ionic/react';
import { add, cameraOutline, peopleOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import PostCard from '../../components/PostCard';
import { useFeedStore } from '../../store/feedStore';

// ─── Feed Route Constants ───────────────────────────────────────────────────

const CREATE_POST_PATH = '/Feed/CreatePost';

// ─── Stories Ring Component ─────────────────────────────────────────────────

const StoriesRingBar: React.FC = () => {
  const stories = useFeedStore((state) => state.activeUserStories);
  const markStoryViewed = useFeedStore((state) => state.markStoryViewed);

  if (stories.length === 0) return null;

  return (
    <div className="scrollbar-hide -mx-4 mb-2 flex gap-3 overflow-x-auto px-4 py-3">
      {stories.map((story) => (
        <button
          key={story.id}
          type="button"
          className="flex shrink-0 flex-col items-center gap-1"
          onClick={() => markStoryViewed(story.id)}
          aria-label={`View ${story.userName}'s story`}
        >
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full border-2 p-0.5 ${
              story.viewed
                ? 'border-neutral-600'
                : 'border-sky-500'
            }`}
          >
            <div className="h-full w-full overflow-hidden rounded-full bg-neutral-800">
              <img
                src={story.userAvatar}
                alt={story.userName}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <span className="max-w-[64px] truncate text-[10px] text-neutral-400">
            {story.userName.split(' ')[0]}
          </span>
        </button>
      ))}
    </div>
  );
};

// ─── Empty State ────────────────────────────────────────────────────────────

const EmptyFeedState: React.FC = () => (
  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-800">
      <IonIcon icon={peopleOutline} className="text-4xl text-neutral-500" />
    </div>
    <IonText>
      <h2 className="text-xl font-semibold text-neutral-200">
        No posts yet
      </h2>
    </IonText>
    <IonText color="medium">
      <p className="mx-auto mt-1 max-w-xs text-sm">
        Your feed is empty. Follow other users or create the first post!
      </p>
    </IonText>
  </div>
);

// ─── FeedMain Component ─────────────────────────────────────────────────────

const FeedMain: React.FC = () => {
  const history = useHistory();
  const feedPosts = useFeedStore((state) => state.feedPosts);
  const hasMorePosts = useFeedStore((state) => state.hasMorePosts);
  const isLoadingMore = useFeedStore((state) => state.isLoadingMore);
  const seedInitialData = useFeedStore((state) => state.seedInitialData);
  const loadMorePosts = useFeedStore((state) => state.loadMorePosts);

  // Seed initial timeline data on mount
  useEffect(() => {
    if (feedPosts.length === 0) {
      seedInitialData();
    }
  }, [feedPosts.length, seedInitialData]);

  // ── Infinite Scroll handler ─────────────────────────────────────────────
  const handleInfiniteScroll = useCallback(
    async (event: CustomEvent<void>) => {
      loadMorePosts();

      // Wait a brief moment for the load to trigger, then complete
      setTimeout(() => {
        const target = event.target as HTMLElement;
        target?.dispatchEvent(
          new CustomEvent('ionInfiniteComplete', { bubbles: true }),
        );
      }, 1000);
    },
    [loadMorePosts],
  );

  // ── Pull-to-refresh handler ────────────────────────────────────────────
  const handleRefresh = useCallback(
    async (event: CustomEvent<RefresherEventDetail>) => {
      // Re-seed data to simulate fresh fetch
      seedInitialData();
      event.detail.complete();
    },
    [seedInitialData],
  );

  // ── Navigate to create post ────────────────────────────────────────────
  const handleCreatePost = () => {
    history.push(CREATE_POST_PATH);
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      {/* ── Header ────────────────────────────────────────────────── */}
      <IonHeader className="ion-no-border">
        <IonToolbar className="[--ion-toolbar-background:transparent]">
          <IonTitle className="text-lg font-bold text-neutral-100">
            Feed
          </IonTitle>
          <IonButtons slot="end">
            <IonButton
              fill="clear"
              className="text-neutral-400"
              onClick={handleCreatePost}
            >
              <IonIcon icon={cameraOutline} className="text-2xl" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      {/* ── Content ───────────────────────────────────────────────── */}
      <IonContent className="[--ion-background-color:#0a0a0a]">
        {/* Pull to refresh */}
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent
            pullingIcon="arrow-down"
            pullingText="Pull to refresh"
            refreshingSpinner="crescent"
          />
        </IonRefresher>

        <div className="px-1">
          {/* Stories ring */}
          <StoriesRingBar />

          {/* Feed posts */}
          {feedPosts.length === 0 && !isLoadingMore ? (
            <EmptyFeedState />
          ) : (
            <div className="space-y-0">
              {feedPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onCommentPress={(postId) => {
                    // Future: navigate to comments
                    console.log('Comment on', postId);
                  }}
                  onSharePress={(postId) => {
                    // Future: open share sheet
                    console.log('Share', postId);
                  }}
                  onProfilePress={(authorId) => {
                    // Future: navigate to user profile
                    console.log('Profile', authorId);
                  }}
                />
              ))}
            </div>
          )}

          {/* Loading more indicator */}
          {isLoadingMore && (
            <div className="flex items-center justify-center py-6">
              <IonSpinner name="crescent" className="text-neutral-400" />
              <span className="ml-2 text-sm text-neutral-500">
                Loading more posts...
              </span>
            </div>
          )}

          {/* End of feed indicator */}
          {!hasMorePosts && feedPosts.length > 0 && (
            <div className="py-6 text-center">
              <IonText color="medium">
                <p className="text-sm text-neutral-500">
                  You've reached the end of your feed
                </p>
              </IonText>
            </div>
          )}
        </div>

        {/* ── Infinite scroll trigger ─────────────────────────────── */}
        <IonInfiniteScroll
          threshold="100px"
          disabled={!hasMorePosts || isLoadingMore}
          onIonInfinite={handleInfiniteScroll}
        >
          <IonInfiniteScrollContent
            loadingSpinner="crescent"
            loadingText="Loading more posts..."
          />
        </IonInfiniteScroll>

        {/* ── FAB: Create Post ────────────────────────────────────── */}
        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton
            onClick={handleCreatePost}
            className="bg-gradient-to-br from-sky-500 to-indigo-600 shadow-lg shadow-sky-500/20"
          >
            <IonIcon icon={add} className="text-2xl text-white" />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default FeedMain;