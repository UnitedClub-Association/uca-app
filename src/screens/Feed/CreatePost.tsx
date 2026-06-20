import React, { useState, useCallback, useRef } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonTextarea,
  IonItem,
  IonLabel,
  IonChip,
  IonAvatar,
  IonText,
  IonSpinner,
  IonProgressBar,
  IonToast,
  IonBackButton,
} from '@ionic/react';
import {
  imageOutline,
  videocamOutline,
  closeCircle,
  add,
  peopleOutline,
  alertCircleOutline,
  timeOutline,
  cameraOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useFeedStore, type CompositionDraft } from '../../store/feedStore';

// ─── Types ──────────────────────────────────────────────────────────────────

interface CollaboratorEntry {
  id: string;
  name: string;
  avatar: string;
}

// ─── Mock data for collaborator search ──────────────────────────────────────

const MOCK_USERS: CollaboratorEntry[] = [
  { id: 'user-1', name: 'Alex Rivera', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  { id: 'user-2', name: 'Morgan Chen', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka' },
  { id: 'user-3', name: 'Jordan Kim', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Max' },
  { id: 'user-4', name: 'Taylor Smith', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sofia' },
  { id: 'user-5', name: 'Sam Wilson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Raj' },
  { id: 'user-6', name: 'Casey Patel', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna' },
];

// ─── Mock Camera / Gallery Hook ─────────────────────────────────────────────

interface MockCameraHookReturn {
  capturedMedia: string[];
  isCapturing: boolean;
  simulateCapture: () => void;
  removeMedia: (index: number) => void;
  resetMedia: () => void;
}

function useMockCameraCapture(): MockCameraHookReturn {
  const [capturedMedia, setCapturedMedia] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  const simulateCapture = useCallback(() => {
    setIsCapturing(true);
    // Simulate async capture delay
    setTimeout(() => {
      const newImg = `https://picsum.photos/seed/capture-${Date.now()}/800/600`;
      setCapturedMedia((prev) => [...prev, newImg]);
      setIsCapturing(false);
    }, 1200);
  }, []);

  const removeMedia = useCallback((index: number) => {
    setCapturedMedia((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const resetMedia = useCallback(() => {
    setCapturedMedia([]);
  }, []);

  return { capturedMedia, isCapturing, simulateCapture, removeMedia, resetMedia };
}

// ─── Collaborator Tagging Component ─────────────────────────────────────────

const CollaboratorTagging: React.FC<{
  selected: CollaboratorEntry[];
  onAdd: (user: CollaboratorEntry) => void;
  onRemove: (userId: string) => void;
}> = ({ selected, onAdd, onRemove }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredUsers = MOCK_USERS.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !selected.find((s) => s.id === u.id),
  );

  return (
    <div className="relative">
      {/* Selected collaborators as chips */}
      {selected.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {selected.map((user) => (
            <IonChip
              key={user.id}
              className="h-7 rounded-full bg-neutral-800 text-xs text-neutral-200"
            >
              <IonAvatar className="h-5 w-5">
                <img src={user.avatar} alt={user.name} />
              </IonAvatar>
              <span>{user.name.split(' ')[0]}</span>
              <IonIcon
                icon={closeCircle}
                className="ml-0.5 cursor-pointer text-neutral-500"
                onClick={() => onRemove(user.id)}
              />
            </IonChip>
          ))}
        </div>
      )}

      {/* Search / add interface */}
      <IonItem
        lines="none"
        className="rounded-xl border border-neutral-700 bg-neutral-800/50 [--ion-item-background:transparent]"
      >
        <IonIcon
          icon={peopleOutline}
          slot="start"
          className="text-neutral-500"
        />
        <input
          type="text"
          placeholder="Add collaborators..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowDropdown(e.target.value.length > 0);
          }}
          onFocus={() => setShowDropdown(searchTerm.length > 0)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          className="w-full bg-transparent py-2.5 text-sm text-neutral-200 placeholder-neutral-500 outline-none"
        />
      </IonItem>

      {/* Dropdown results */}
      {showDropdown && filteredUsers.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-900 shadow-xl">
          {filteredUsers.map((user) => (
            <button
              key={user.id}
              type="button"
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-neutral-300 hover:bg-neutral-800"
              onMouseDown={() => {
                onAdd(user);
                setSearchTerm('');
                setShowDropdown(false);
              }}
            >
              <IonAvatar className="h-7 w-7">
                <img src={user.avatar} alt={user.name} />
              </IonAvatar>
              <span>{user.name}</span>
              <IonIcon icon={add} className="ml-auto text-neutral-500" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main CreatePost Component ──────────────────────────────────────────────

const CreatePost: React.FC = () => {
  const history = useHistory();
  const addPost = useFeedStore((state) => state.addPost);
  const saveDraft = useFeedStore((state) => state.saveDraft);
  const uploadProcessingParams = useFeedStore((state) => state.uploadProcessingParams);

  const { capturedMedia, isCapturing, simulateCapture, removeMedia, resetMedia } =
    useMockCameraCapture();

  // ── Local state ────────────────────────────────────────────────────────
  const [content, setContent] = useState('');
  const [collaborators, setCollaborators] = useState<CollaboratorEntry[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [scheduledDate, setScheduledDate] = useState<string>('');

  // ── Derivations ────────────────────────────────────────────────────────
  const characterCount = content.length;
  const isOverLimit = characterCount > 2000;
  const canSubmit = content.trim().length > 0 && !isOverLimit && !isSubmitting;

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleAddTag = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter' || tagInput.trim() === '') return;
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^#/, '');
      if (!tags.includes(newTag)) {
        setTags((prev) => [...prev, newTag]);
      }
      setTagInput('');
    },
    [tagInput, tags],
  );

  const handleRemoveTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleAddCollaborator = useCallback((user: CollaboratorEntry) => {
    setCollaborators((prev) => [...prev, user]);
  }, []);

  const handleRemoveCollaborator = useCallback((userId: string) => {
    setCollaborators((prev) => prev.filter((c) => c.id !== userId));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;

    setIsSubmitting(true);

    // Simulate post creation delay
    setTimeout(() => {
      const newPost = {
        id: `post-${Date.now()}`,
        authorId: 'current-user',
        authorName: 'You',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
        content: content.trim(),
        mediaUrls: capturedMedia,
        mediaType: capturedMedia.length > 1
          ? ('carousel' as const)
          : capturedMedia.length === 1
            ? ('image' as const)
            : ('none' as const),
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        savedCount: 0,
        isLiked: false,
        isSaved: false,
        collaborators: collaborators.map((c) => c.name),
        tags,
        mentions: [],
        isSponsored: false,
        isSensitive,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      addPost(newPost);

      // Save as draft for recovery if needed
      if (content.trim().length > 0) {
        const draft: CompositionDraft = {
          id: `draft-${Date.now()}`,
          content: content.trim(),
          mediaUrls: capturedMedia,
          collaboratorIds: collaborators.map((c) => c.id),
          tagIds: tags,
          scheduledAt: scheduledDate ? new Date(scheduledDate).getTime() : null,
          isSensitive,
          savedAt: Date.now(),
        };
        saveDraft(draft);
      }

      setIsSubmitting(false);
      setToastMessage('Post created successfully!');
      setShowToast(true);

      // Navigate back after brief delay
      setTimeout(() => {
        history.goBack();
      }, 1200);
    }, 1500);
  }, [
    canSubmit,
    content,
    capturedMedia,
    collaborators,
    tags,
    isSensitive,
    scheduledDate,
    addPost,
    saveDraft,
    history,
  ]);

  const handleSaveDraftOnly = useCallback(() => {
    if (content.trim().length === 0) {
      setToastMessage('Write something before saving a draft');
      setShowToast(true);
      return;
    }

    const draft: CompositionDraft = {
      id: `draft-${Date.now()}`,
      content: content.trim(),
      mediaUrls: capturedMedia,
      collaboratorIds: collaborators.map((c) => c.id),
      tagIds: tags,
      scheduledAt: scheduledDate ? new Date(scheduledDate).getTime() : null,
      isSensitive,
      savedAt: Date.now(),
    };
    saveDraft(draft);
    setToastMessage('Draft saved!');
    setShowToast(true);
    history.goBack();
  }, [
    content,
    capturedMedia,
    collaborators,
    tags,
    scheduledDate,
    isSensitive,
    saveDraft,
    history,
  ]);

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      {/* ── Header ────────────────────────────────────────────────── */}
      <IonHeader className="ion-no-border">
        <IonToolbar className="[--ion-toolbar-background:transparent]">
          <IonButtons slot="start">
            <IonBackButton
              defaultHref="/Feed"
              className="text-neutral-400"
            />
          </IonButtons>
          <IonTitle className="text-base font-bold text-neutral-100">
            Create Post
          </IonTitle>
          <IonButtons slot="end">
            <IonButton
              fill="clear"
              size="small"
              className="text-xs text-neutral-500"
              onClick={handleSaveDraftOnly}
            >
              Save Draft
            </IonButton>
            <IonButton
              fill="solid"
              size="small"
              disabled={!canSubmit}
              className={`rounded-full px-4 text-xs font-semibold ${
                canSubmit
                  ? 'bg-sky-500 text-white'
                  : 'bg-neutral-700 text-neutral-500'
              }`}
              onClick={handleSubmit}
            >
              {isSubmitting ? (
                <IonSpinner name="crescent" className="h-4 w-4" />
              ) : (
                'Post'
              )}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      {/* ── Upload progress bar ────────────────────────────────────── */}
      {uploadProcessingParams.isUploading && (
        <div className="px-4">
          <IonProgressBar
            value={uploadProcessingParams.uploadProgress / 100}
            className="rounded-full"
            color="primary"
          />
          <p className="mt-1 text-[10px] text-neutral-500">
            Uploading {uploadProcessingParams.currentFileIndex + 1} of{' '}
            {uploadProcessingParams.totalFiles}...
          </p>
        </div>
      )}

      {/* ── Content ───────────────────────────────────────────────── */}
      <IonContent className="[--ion-background-color:#0a0a0a]">
        <div className="flex flex-col px-4 pt-4">
          {/* ── Text input ─────────────────────────────────────────── */}
          <IonTextarea
            autoFocus
            placeholder="What's on your mind?"
            value={content}
            onIonInput={(e) => setContent(e.detail.value ?? '')}
            className="min-h-[180px] text-base leading-relaxed text-neutral-200 [--placeholder-color:#6b7280] [--ion-background-color:transparent]"
            rows={6}
            maxlength={2000}
            counter
            counterFormatter={(inputLength: number) =>
              `${inputLength} / 2000`
            }
          />

          {/* ── Character warning ──────────────────────────────────── */}
          {isOverLimit && (
            <div className="mb-3 flex items-center gap-1 rounded-lg bg-red-900/30 px-3 py-2 text-xs text-red-400">
              <IonIcon icon={alertCircleOutline} className="shrink-0" />
              <span>
                Character limit exceeded. Please shorten your post.
              </span>
            </div>
          )}

          {/* ── Captured media preview ─────────────────────────────── */}
          {capturedMedia.length > 0 && (
            <div className="mb-4 grid grid-cols-3 gap-2">
              {capturedMedia.map((url, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square overflow-hidden rounded-xl bg-neutral-800"
                >
                  <img
                    src={url}
                    alt={`Captured ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"
                    onClick={() => removeMedia(idx)}
                    aria-label={`Remove media ${idx + 1}`}
                  >
                    <IonIcon icon={closeCircle} className="text-sm" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ── Media capture buttons ──────────────────────────────── */}
          <div className="mb-4 flex gap-3">
            <button
              type="button"
              disabled={isCapturing}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-700 bg-neutral-800/30 py-3 text-sm text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-300 disabled:opacity-50"
              onClick={simulateCapture}
            >
              {isCapturing ? (
                <>
                  <IonSpinner name="crescent" className="h-4 w-4" />
                  <span>Capturing...</span>
                </>
              ) : (
                <>
                  <IonIcon icon={cameraOutline} className="text-lg" />
                  <span>Camera</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-700 bg-neutral-800/30 py-3 text-sm text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-300"
              onClick={simulateCapture}
            >
              <IonIcon icon={imageOutline} className="text-lg" />
              <span>Gallery</span>
            </button>
          </div>

          {/* ── Collaborator tagging ───────────────────────────────── */}
          <div className="mb-4">
            <IonLabel className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Collaborators
            </IonLabel>
            <CollaboratorTagging
              selected={collaborators}
              onAdd={handleAddCollaborator}
              onRemove={handleRemoveCollaborator}
            />
          </div>

          {/* ── Tags input ──────────────────────────────────────────── */}
          <div className="mb-4">
            <IonLabel className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Tags
            </IonLabel>
            <IonItem
              lines="none"
              className="rounded-xl border border-neutral-700 bg-neutral-800/50 [--ion-item-background:transparent]"
            >
              <IonIcon
                icon={add}
                slot="start"
                className="text-neutral-500"
              />
              <input
                type="text"
                placeholder="Press Enter to add tags..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="w-full bg-transparent py-2.5 text-sm text-neutral-200 placeholder-neutral-500 outline-none"
              />
            </IonItem>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <IonChip
                    key={tag}
                    className="h-7 rounded-full bg-neutral-800 text-xs text-sky-400"
                  >
                    #{tag}
                    <IonIcon
                      icon={closeCircle}
                      className="ml-0.5 cursor-pointer text-neutral-500"
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </IonChip>
                ))}
              </div>
            )}
          </div>

          {/* ── Schedule / Sensitivity toggles ──────────────────────── */}
          <div className="mb-6 space-y-3">
            {/* Schedule */}
            <IonItem
              lines="none"
              className="rounded-xl border border-neutral-700 bg-neutral-800/50 [--ion-item-background:transparent]"
            >
              <IonIcon
                icon={timeOutline}
                slot="start"
                className="text-neutral-500"
              />
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full bg-transparent py-2.5 text-sm text-neutral-300 outline-none [color-scheme:dark]"
              />
            </IonItem>

            {/* Sensitive content toggle */}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-700 bg-neutral-800/50 px-4 py-3">
              <IonIcon
                icon={alertCircleOutline}
                className="text-neutral-500"
              />
              <span className="flex-1 text-sm text-neutral-300">
                Mark as sensitive content
              </span>
              <input
                type="checkbox"
                checked={isSensitive}
                onChange={(e) => setIsSensitive(e.target.checked)}
                className="h-5 w-5 rounded border-neutral-600 bg-neutral-800 text-sky-500 focus:ring-sky-500"
              />
            </label>
          </div>
        </div>

        {/* ── Toast notifications ──────────────────────────────────── */}
        <IonToast
          isOpen={showToast}
          message={toastMessage}
          duration={2000}
          position="bottom"
          onDidDismiss={() => setShowToast(false)}
          className="text-center"
        />
      </IonContent>
    </IonPage>
  );
};

export default CreatePost;