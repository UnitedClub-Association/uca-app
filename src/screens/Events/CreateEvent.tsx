import React, { useState, useMemo } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonBackButton,
  IonInput,
  IonTextarea,
  IonLabel,
  IonDatetime,
  IonChip,
  IonAvatar,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonToggle,
  IonNote,
  IonText,
  IonToast,
  IonSpinner,
  IonModal,
  IonDatetimeButton,
  useIonRouter,
} from '@ionic/react';
import {
  saveOutline,
  closeCircleOutline,
  addOutline,
  peopleOutline,
  giftOutline,
  calendarOutline,
  timeOutline,
  locationOutline,
  createOutline,
  checkmarkCircleOutline,
  alertCircleOutline,
} from 'ionicons/icons';
import { useEventStore, type ClubEvent, type EventCollaborator, calculateHotnessScore } from '../../store/eventStore';

// ─── Collaborator search result type ─────────────────────────────────────────

interface CollaboratorSearchResult {
  id: string;
  name: string;
  avatarUrl: string;
}

// Mock search pool for collaborator autocomplete
const SEARCH_POOL: CollaboratorSearchResult[] = [
  { id: 'col-1', name: 'Alice Wang', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice' },
  { id: 'col-2', name: 'Bob Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob' },
  { id: 'col-3', name: 'Carol Davis', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol' },
  { id: 'col-4', name: 'Dan Kim', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dan' },
  { id: 'col-5', name: 'Eve Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eve' },
  { id: 'col-6', name: 'Frank Liu', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Frank' },
  { id: 'col-7', name: 'Grace Patel', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Grace' },
  { id: 'col-8', name: 'Henry Brooks', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Henry' },
];

// ─── Event form data type ────────────────────────────────────────────────────

interface EventFormData {
  title: string;
  description: string;
  dateTime: string; // ISO
  endDateTime: string; // ISO
  location: string;
  coverImageUrl: string;
  collaborators: EventCollaborator[];
  linkedRewardId: string | null;
  enableRewardLink: boolean;
}

// ─── Validation errors ───────────────────────────────────────────────────────

interface FormErrors {
  title?: string;
  description?: string;
  dateTime?: string;
  endDateTime?: string;
  location?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

const CreateEvent: React.FC = () => {
  const router = useIonRouter();
  const { addEvent } = useEventStore();
  const availableRewards = useEventStore((s) => s.availableRewards);

  // ─── Form state ─────────────────────────────────────────────────────────
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    dateTime: new Date(Date.now() + 7 * 86400000).toISOString(),
    endDateTime: new Date(Date.now() + 7 * 86400000 + 2 * 3600000).toISOString(),
    location: '',
    coverImageUrl: '',
    collaborators: [],
    linkedRewardId: null,
    enableRewardLink: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // Collaborator search
  const [collabSearchQuery, setCollabSearchQuery] = useState('');
  const [showCollabResults, setShowCollabResults] = useState(false);

  // ─── Derived ─────────────────────────────────────────────────────────────
  const collaboratorsSet = useMemo(
    () => new Set(formData.collaborators.map((c) => c.id)),
    [formData.collaborators],
  );

  const searchResults = useMemo(() => {
    if (!collabSearchQuery.trim()) return [];
    const q = collabSearchQuery.toLowerCase();
    return SEARCH_POOL.filter(
      (p) =>
        p.name.toLowerCase().includes(q) &&
        !collaboratorsSet.has(p.id),
    );
  }, [collabSearchQuery, collaboratorsSet]);

  // ─── Handlers ────────────────────────────────────────────────────────────

  const updateField = <K extends keyof EventFormData>(
    key: K,
    value: EventFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // Clear error for the field being updated
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const addCollaborator = (person: CollaboratorSearchResult) => {
    if (collaboratorsSet.has(person.id)) return;
    const newCollab: EventCollaborator = {
      id: person.id,
      name: person.name,
      avatarUrl: person.avatarUrl,
    };
    updateField('collaborators', [...formData.collaborators, newCollab]);
    setCollabSearchQuery('');
    setShowCollabResults(false);
  };

  const removeCollaborator = (collabId: string) => {
    updateField(
      'collaborators',
      formData.collaborators.filter((c) => c.id !== collabId),
    );
  };

  const handleRewardToggle = (rewardId: string | null) => {
    updateField('linkedRewardId', rewardId);
  };

  // ─── Validation ──────────────────────────────────────────────────────────

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    }

    if (!formData.dateTime) {
      newErrors.dateTime = 'Start date/time is required';
    }

    if (!formData.endDateTime) {
      newErrors.endDateTime = 'End date/time is required';
    } else if (
      formData.dateTime &&
      new Date(formData.endDateTime) <= new Date(formData.dateTime)
    ) {
      newErrors.endDateTime = 'End time must be after start time';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ─── Submit ──────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!validate()) {
      setToastMessage('Please fix the form errors before submitting.');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    setIsSubmitting(true);

    try {
      // Generate a new event from form data
      const newEvent: ClubEvent = {
        id: `event-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        title: formData.title.trim(),
        description: formData.description.trim(),
        dateTime: formData.dateTime,
        endDateTime: formData.endDateTime,
        location: formData.location.trim(),
        coverImageUrl: formData.coverImageUrl.trim() || `https://picsum.photos/seed/${Date.now()}/800/400`,
        organizerId: 'current-user',
        organizerName: 'You',
        organizerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser',
        collaborators: formData.collaborators,
        goingCount: 0,
        maybeCount: 0,
        notGoingCount: 0,
        totalRsvps: 0,
        userRsvp: null,
        commentsCount: 0,
        viewsCount: 0,
        sharesCount: 0,
        isHighlighted: false,
        isAutoHighlighted: false,
        hotnessScore: 0,
        linkedRewardId: formData.enableRewardLink ? formData.linkedRewardId : null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // Calculate initial hotness
      newEvent.hotnessScore = calculateHotnessScore(newEvent);

      // Add to store
      addEvent(newEvent);

      setToastMessage(`"${newEvent.title}" created successfully!`);
      setToastColor('success');
      setShowToast(true);

      // Navigate back after brief delay
      setTimeout(() => {
        router.push('/Events/EventsMain', 'back');
      }, 1000);
    } catch {
      setToastMessage('Failed to create event. Please try again.');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/Events/EventsMain" />
          </IonButtons>
          <IonTitle>Create Event</IonTitle>
          <IonButtons slot="end">
            <IonButton
              onClick={handleSubmit}
              disabled={isSubmitting}
              strong
            >
              {isSubmitting ? (
                <IonSpinner name="crescent" />
              ) : (
                <IonIcon icon={saveOutline} slot="icon-only" />
              )}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* ── Toast ────────────────────────────────────────────────────────── */}
        <IonToast
          isOpen={showToast}
          message={toastMessage}
          color={toastColor}
          duration={3000}
          onDidDismiss={() => setShowToast(false)}
        />

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
          {/* ── Title ──────────────────────────────────────────────────────── */}
          <div className="space-y-1">
            <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Event Title *
            </IonLabel>
            <IonInput
              value={formData.title}
              onIonInput={(e) => updateField('title', e.detail.value ?? '')}
              placeholder="e.g., Annual Hackathon 2026"
              className={`rounded-xl border ${errors.title ? 'border-red-400' : 'border-neutral-200 dark:border-neutral-700'} bg-white dark:bg-neutral-800`}
              clearInput
            />
            {errors.title && (
              <IonText color="danger" className="text-xs flex items-center gap-1 mt-0.5">
                <IonIcon icon={alertCircleOutline} className="text-xs" />
                {errors.title}
              </IonText>
            )}
          </div>

          {/* ── Description ────────────────────────────────────────────────── */}
          <div className="space-y-1">
            <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Description *
            </IonLabel>
            <IonTextarea
              value={formData.description}
              onIonInput={(e) => updateField('description', e.detail.value ?? '')}
              placeholder="Describe your event — what, when, why..."
              rows={4}
              className={`rounded-xl border ${errors.description ? 'border-red-400' : 'border-neutral-200 dark:border-neutral-700'} bg-white dark:bg-neutral-800`}
              clearOnEdit
            />
            {errors.description && (
              <IonText color="danger" className="text-xs flex items-center gap-1 mt-0.5">
                <IonIcon icon={alertCircleOutline} className="text-xs" />
                {errors.description}
              </IonText>
            )}
          </div>

          {/* ── Date-Time Pickers ──────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                Start Date & Time *
              </IonLabel>
              <div className="flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2">
                <IonIcon icon={calendarOutline} className="text-neutral-400 flex-shrink-0" />
                <IonDatetimeButton datetime="start-datetime" className="flex-1" />
              </div>
              <IonModal keepContentsMounted>
                <IonDatetime
                  id="start-datetime"
                  value={formData.dateTime}
                  onIonChange={(e) => updateField('dateTime', e.detail.value as string)}
                  presentation="date-time"
                  preferWheel
                  min={new Date().toISOString()}
                />
              </IonModal>
              {errors.dateTime && (
                <IonText color="danger" className="text-xs flex items-center gap-1 mt-0.5">
                  <IonIcon icon={alertCircleOutline} className="text-xs" />
                  {errors.dateTime}
                </IonText>
              )}
            </div>

            <div className="space-y-1">
              <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                End Date & Time *
              </IonLabel>
              <div className="flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2">
                <IonIcon icon={timeOutline} className="text-neutral-400 flex-shrink-0" />
                <IonDatetimeButton datetime="end-datetime" className="flex-1" />
              </div>
              <IonModal keepContentsMounted>
                <IonDatetime
                  id="end-datetime"
                  value={formData.endDateTime}
                  onIonChange={(e) => updateField('endDateTime', e.detail.value as string)}
                  presentation="date-time"
                  preferWheel
                  min={formData.dateTime || new Date().toISOString()}
                />
              </IonModal>
              {errors.endDateTime && (
                <IonText color="danger" className="text-xs flex items-center gap-1 mt-0.5">
                  <IonIcon icon={alertCircleOutline} className="text-xs" />
                  {errors.endDateTime}
                </IonText>
              )}
            </div>
          </div>

          {/* ── Location ───────────────────────────────────────────────────── */}
          <div className="space-y-1">
            <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Location *
            </IonLabel>
            <div className="flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2">
              <IonIcon icon={locationOutline} className="text-neutral-400 flex-shrink-0" />
              <IonInput
                value={formData.location}
                onIonInput={(e) => updateField('location', e.detail.value ?? '')}
                placeholder="e.g., Auditorium A, Campus Green, Online (Zoom)"
                className="flex-1"
                clearInput
              />
            </div>
            {errors.location && (
              <IonText color="danger" className="text-xs flex items-center gap-1 mt-0.5">
                <IonIcon icon={alertCircleOutline} className="text-xs" />
                {errors.location}
              </IonText>
            )}
          </div>

          {/* ── Cover Image URL ────────────────────────────────────────────── */}
          <div className="space-y-1">
            <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Cover Image URL
            </IonLabel>
            <IonInput
              value={formData.coverImageUrl}
              onIonInput={(e) => updateField('coverImageUrl', e.detail.value ?? '')}
              placeholder="https://example.com/image.jpg (optional)"
              className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800"
              clearInput
            />
            <IonNote className="text-xs text-neutral-400">
              Leave empty to use a random placeholder image.
            </IonNote>
          </div>

          {/* ── Invite Collaborators ───────────────────────────────────────── */}
          <div className="space-y-2">
            <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <IonIcon icon={peopleOutline} className="text-base" />
              Invite Collaborators
            </IonLabel>

            {/* Selected collaborator chips */}
            {formData.collaborators.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {formData.collaborators.map((col) => (
                  <IonChip
                    key={col.id}
                    className="h-7 text-xs m-0"
                    color="primary"
                  >
                    <IonAvatar className="w-5 h-5">
                      <img src={col.avatarUrl} alt={col.name} />
                    </IonAvatar>
                    <IonLabel className="text-xs">{col.name}</IonLabel>
                    <IonIcon
                      icon={closeCircleOutline}
                      onClick={() => removeCollaborator(col.id)}
                    />
                  </IonChip>
                ))}
              </div>
            )}

            {/* Search input */}
            <div className="relative">
              <IonSearchbar
                value={collabSearchQuery}
                onIonInput={(e) => {
                  setCollabSearchQuery(e.detail.value ?? '');
                  setShowCollabResults(true);
                }}
                onIonFocus={() => setShowCollabResults(true)}
                onIonBlur={() => setTimeout(() => setShowCollabResults(false), 200)}
                placeholder="Search by name..."
                className="rounded-xl text-sm"
              />

              {/* Dropdown results */}
              {showCollabResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-lg overflow-hidden">
                  {searchResults.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      onMouseDown={() => addCollaborator(person)}
                      className="flex items-center gap-2 w-full px-3 py-2.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
                    >
                      <IonAvatar className="w-7 h-7">
                        <img src={person.avatarUrl} alt={person.name} />
                      </IonAvatar>
                      <span className="text-sm text-neutral-800 dark:text-neutral-200">
                        {person.name}
                      </span>
                      <IonIcon
                        icon={addOutline}
                        className="ml-auto text-purple-500"
                      />
                    </button>
                  ))}
                </div>
              )}

              {collabSearchQuery.trim() && searchResults.length === 0 && (
                <p className="text-xs text-neutral-400 mt-1 px-1">
                  No users found matching &ldquo;{collabSearchQuery}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* ── Reward Link Toggle ─────────────────────────────────────────── */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <IonLabel className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                <IonIcon icon={giftOutline} className="text-base" />
                Link Limited Edition Reward
              </IonLabel>
              <IonToggle
                checked={formData.enableRewardLink}
                onIonChange={(e) => updateField('enableRewardLink', e.detail.checked)}
              />
            </div>

            {formData.enableRewardLink && (
              <div className="bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 p-3">
                <IonSelect
                  value={formData.linkedRewardId}
                  placeholder="Select a reward..."
                  onIonChange={(e) => handleRewardToggle(e.detail.value as string)}
                  interface="action-sheet"
                  className="w-full"
                >
                  {availableRewards.map((reward) => (
                    <IonSelectOption key={reward.id} value={reward.id}>
                      {reward.title} {reward.isFree ? '(Free)' : `($${reward.price.toFixed(2)})`}
                    </IonSelectOption>
                  ))}
                </IonSelect>

                {/* Preview selected reward */}
                {formData.linkedRewardId && (() => {
                  const selected = availableRewards.find(
                    (r) => r.id === formData.linkedRewardId,
                  );
                  if (!selected) return null;
                  return (
                    <div className="mt-3 flex items-center gap-3 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <img
                        src={selected.imageUrl}
                        alt={selected.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                          {selected.title}
                        </p>
                        <p className="text-xs text-neutral-500 line-clamp-1">
                          {selected.description}
                        </p>
                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">
                          {selected.isFree
                            ? 'Free for attendees'
                            : `$${selected.price.toFixed(2)} for attendees`}
                        </p>
                      </div>
                      <IonIcon
                        icon={checkmarkCircleOutline}
                        className="text-emerald-500 text-xl flex-shrink-0"
                      />
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* ── Submit Button (bottom) ─────────────────────────────────────── */}
          <div className="pt-4">
            <IonButton
              expand="block"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="rounded-xl"
              size="large"
            >
              {isSubmitting ? (
                <>
                  <IonSpinner name="crescent" className="mr-2" />
                  Creating Event...
                </>
              ) : (
                <>
                  <IonIcon icon={createOutline} slot="start" />
                  Create Event
                </>
              )}
            </IonButton>
          </div>
        </form>

        {/* Bottom spacing for safe area */}
        <div className="h-8" />
      </IonContent>
    </IonPage>
  );
};

export default CreateEvent;