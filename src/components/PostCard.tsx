import React, { useState } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonAvatar,
  IonLabel,
  IonButton,
  IonIcon,
  IonText,
  IonBadge,
  IonChip,
  IonSkeletonText,
} from '@ionic/react';
import {
  chatbubbleOutline,
  chatbubble,
  shareOutline,
  bookmarkOutline,
  bookmark,
  ellipsisHorizontal,
  flagOutline,
  heartOutline,
  heart,
} from 'ionicons/icons';
import CustomLikeButton from './CustomLikeButton';
import { useFeedStore, type FeedPost } from '../store/feedStore';

// ─── Props ──────────────────────────────────────────────────────────────────

export interface PostCardProps {
  post: FeedPost;
  onCommentPress?: (postId: string) => void;
  onSharePress?: (postId: string) => void;
  onProfilePress?: (authorId: string) => void;
  onReportPress?: (postId: string) => void;
  showSkeleton?: boolean;
}

// ─── Time formatting helper ─────────────────────────────────────────────────

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: timestamp < now - 31536000000 ? 'numeric' : undefined,
  });
}

// ─── Skeleton loader ────────────────────────────────────────────────────────

const PostCardSkeleton: React.FC = () => (
  <IonCard className="mb-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 shadow-lg backdrop-blur-sm">
    <IonCardHeader className="pb-2">
      <IonItem lines="none" className="[--ion-item-background:transparent]">
        <IonAvatar slot="start" className="h-10 w-10">
          <IonSkeletonText animated className="h-full w-full rounded-full" />
        </IonAvatar>
        <IonLabel>
          <IonSkeletonText animated className="h-4 w-28 rounded" />
          <IonSkeletonText animated className="mt-1 h-3 w-16 rounded" />
        </IonLabel>
      </IonItem>
    </IonCardHeader>
    <IonCardContent className="pt-0">
      <IonSkeletonText animated className="mb-2 h-4 w-full rounded" />
      <IonSkeletonText animated className="mb-2 h-4 w-11/12 rounded" />
      <IonSkeletonText animated className="h-4 w-3/4 rounded" />
      <div className="mt-3 flex items-center gap-4">
        <IonSkeletonText animated className="h-8 w-16 rounded-full" />
        <IonSkeletonText animated className="h-8 w-16 rounded-full" />
        <IonSkeletonText animated className="h-8 w-16 rounded-full" />
      </div>
    </IonCardContent>
  </IonCard>
);

// ─── Media content renderer ─────────────────────────────────────────────────

const MediaContainer: React.FC<{ post: FeedPost }> = ({ post }) => {
  if (post.mediaType === 'none' || post.mediaUrls.length === 0) return null;

  if (post.mediaType === 'image') {
    return (
      <div className="relative mx-3 mb-3 overflow-hidden rounded-xl">
        <img
          src={post.mediaUrls[0]}
          alt="Post media"
          className="h-auto w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  if (post.mediaType === 'carousel') {
    return (
      <div className="mx-3 mb-3 grid grid-cols-2 gap-1">
        {post.mediaUrls.slice(0, 4).map((url, idx) => (
          <div
            key={idx}
            className="relative aspect-square overflow-hidden rounded-lg"
          >
            <img
              src={url}
              alt={`Carousel ${idx + 1}`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            {idx === 3 && post.mediaUrls.length > 4 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <span className="text-lg font-bold text-white">
                  +{post.mediaUrls.length - 4}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (post.mediaType === 'video' && post.mediaUrls[0]) {
    return (
      <div className="relative mx-3 mb-3 overflow-hidden rounded-xl bg-black">
        <video
          src={post.mediaUrls[0]}
          controls
          className="h-auto w-full"
          preload="metadata"
        />
      </div>
    );
  }

  return null;
};

// ─── PostCard Component ─────────────────────────────────────────────────────

const PostCard: React.FC<PostCardProps> = ({
  post,
  onCommentPress,
  onSharePress,
  onProfilePress,
  onReportPress,
  showSkeleton = false,
}) => {
  const toggleLike = useFeedStore((state) => state.toggleLike);
  const toggleSave = useFeedStore((state) => state.toggleSave);
  const [showActions, setShowActions] = useState(false);

  if (showSkeleton) return <PostCardSkeleton />;

  const handleLikeToggle = () => {
    toggleLike(post.id);
  };

  const handleSaveToggle = () => {
    toggleSave(post.id);
  };

  const handleProfileNavigate = () => {
    onProfilePress?.(post.authorId);
  };

  const handleComment = () => {
    onCommentPress?.(post.id);
  };

  const handleShare = () => {
    onSharePress?.(post.id);
  };

  const handleReport = () => {
    onReportPress?.(post.id);
  };

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <IonCard className="mb-4 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/70 shadow-lg backdrop-blur-sm transition-all duration-200 hover:border-neutral-700">
      {/* ── Header: Author info ─────────────────────────────────────── */}
      <IonCardHeader className="pb-2">
        <IonItem
          lines="none"
          className="[--ion-item-background:transparent] [--inner-padding-end:0]"
        >
          <IonAvatar
            slot="start"
            className="h-10 w-10 cursor-pointer"
            onClick={handleProfileNavigate}
          >
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="object-cover"
            />
          </IonAvatar>
          <IonLabel className="ion-text-wrap">
            <IonText
              className="cursor-pointer font-semibold text-neutral-200 hover:text-white"
              onClick={handleProfileNavigate}
            >
              <span className="text-sm">{post.authorName}</span>
            </IonText>
            <p className="flex items-center gap-2 text-[11px] text-neutral-500">
              {formatRelativeTime(post.createdAt)}
              {post.isSponsored && (
                <IonBadge color="warning" className="text-[10px]">
                  Sponsored
                </IonBadge>
              )}
            </p>
          </IonLabel>

          <IonButton
            slot="end"
            fill="clear"
            size="small"
            className="text-neutral-500"
            onClick={() => setShowActions(!showActions)}
          >
            <IonIcon icon={ellipsisHorizontal} className="text-xl" />
          </IonButton>
        </IonItem>

        {/* Context menu */}
        {showActions && (
          <div className="mt-1 flex justify-end">
            <IonButton
              fill="clear"
              size="small"
              color="medium"
              className="text-xs"
              onClick={handleReport}
            >
              <IonIcon icon={flagOutline} slot="start" />
              Report
            </IonButton>
          </div>
        )}
      </IonCardHeader>

      {/* ── Content text ──────────────────────────────────────────── */}
      <IonCardContent className="pt-0">
        <IonText className="text-sm leading-relaxed text-neutral-300">
          <p className="whitespace-pre-line">{post.content}</p>
        </IonText>

        {/* ── Tags / mentions chips ─────────────────────────────── */}
        {(post.tags.length > 0 || post.mentions.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {post.tags.map((tag) => (
              <IonChip
                key={`tag-${tag}`}
                className="h-6 rounded-full bg-neutral-800 text-[11px] text-sky-400"
              >
                #{tag}
              </IonChip>
            ))}
            {post.mentions.map((mention) => (
              <IonChip
                key={`mention-${mention}`}
                className="h-6 rounded-full bg-neutral-800 text-[11px] text-emerald-400"
              >
                @{mention}
              </IonChip>
            ))}
          </div>
        )}

        {/* ── Collaborators ─────────────────────────────────────── */}
        {post.collaborators.length > 0 && (
          <div className="mt-2 flex items-center gap-1 text-[11px] text-neutral-500">
            <span>With:</span>
            {post.collaborators.map((collab, idx) => (
              <span key={collab} className="text-neutral-400">
                {collab}
                {idx < post.collaborators.length - 1 ? ', ' : ''}
              </span>
            ))}
          </div>
        )}
      </IonCardContent>

      {/* ── Media ─────────────────────────────────────────────────── */}
      <MediaContainer post={post} />

      {/* ── Action panels ──────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-t border-neutral-800/60 px-3 py-2">
        {/* Custom Like Button (integrated) */}
        <CustomLikeButton
          liked={post.isLiked}
          count={post.likesCount}
          onToggle={handleLikeToggle}
        />

        {/* Comment button */}
        <IonButton
          fill="clear"
          size="small"
          className="text-neutral-400"
          onClick={handleComment}
        >
          <IonIcon
            icon={post.commentsCount > 0 ? chatbubble : chatbubbleOutline}
            slot="start"
            className="text-lg"
          />
          <span className="text-xs font-semibold tabular-nums">
            {post.commentsCount}
          </span>
        </IonButton>

        {/* Share button */}
        <IonButton
          fill="clear"
          size="small"
          className="text-neutral-400"
          onClick={handleShare}
        >
          <IonIcon icon={shareOutline} slot="start" className="text-lg" />
          <span className="text-xs font-semibold tabular-nums">
            {post.sharesCount}
          </span>
        </IonButton>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Save/Bookmark */}
        <IonButton
          fill="clear"
          size="small"
          className={post.isSaved ? 'text-amber-400' : 'text-neutral-400'}
          onClick={handleSaveToggle}
        >
          <IonIcon
            icon={post.isSaved ? bookmark : bookmarkOutline}
            className="text-lg"
          />
        </IonButton>
      </div>
    </IonCard>
  );
};

export default PostCard;