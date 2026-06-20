import React, { useState, useRef, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon,
  IonText,
  IonFooter,
  IonToolbar,
} from '@ionic/react';
import {
  ribbonOutline,
  shieldCheckmarkOutline,
  colorPaletteOutline,
  arrowForwardOutline,
  arrowBackOutline,
  checkmarkCircleOutline,
  flashOutline,
  starOutline,
  diamondOutline,
  layersOutline,
  heartCircleOutline,
  infiniteOutline,
  sparklesOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

// ─── Step data ──────────────────────────────────────────────────────────────

interface OnboardingStep {
  /** Ionicon icon name for the step hero */
  icon: string;
  /** Primary title */
  title: string;
  /** Subtitle / tagline */
  subtitle: string;
  /** Bullet-point body content */
  bullets: string[];
  /** Accent colour class for the icon container */
  accentClass: string;
}

const STEPS: OnboardingStep[] = [
  {
    icon: ribbonOutline,
    title: 'Ranks',
    subtitle: 'Earn your place through engagement',
    accentClass: 'from-sky-500 to-emerald-400',
    bullets: [
      '20 ranks across three account categories: Individual, Club & Company',
      'Earn points by posting, commenting, liking, and staying active',
      'No money needed — pure engagement drives your rank up',
      'Unlock exclusive perks at every milestone, from custom like buttons to verified badges',
      'Boost temporarily available if you want to accelerate progress',
    ],
  },
  {
    icon: shieldCheckmarkOutline,
    title: 'Membership Tiers',
    subtitle: 'Choose your premium level',
    accentClass: 'from-amber-400 to-rose-500',
    bullets: [
      'Five tiers: T1 (Free) → T5 (Diamond) with increasing benefits',
      'T1 is free for everyone — just register and you\'re in',
      'T2 & T3 are granted by Admins; T4 & T5 by Superadmin only',
      'Each tier unlocks more custom like buttons, ad removal, verified badges & custom slots',
      'Subscriptions available weekly, monthly, or yearly — cancel anytime',
    ],
  },
  {
    icon: colorPaletteOutline,
    title: 'Customizations',
    subtitle: 'Make UCA truly yours',
    accentClass: 'from-purple-500 to-pink-500',
    bullets: [
      '20 free settings with 28 options each — avatar shapes, themes, fonts, and more',
      'Premium items are one-time purchases — buy once, own forever',
      'Limited edition frames and packs appear during events and festivals',
      'T4 & T5 members can create and submit their own custom designs',
      'Custom like buttons range from presets (T2) to full uploads (T5)',
    ],
  },
];

// ─── Progress Dot ────────────────────────────────────────────────────────────

const Dot: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={`mx-1 inline-block h-2 w-2 rounded-full transition-all duration-300 ${
      active ? 'w-6 bg-white' : 'bg-neutral-600'
    }`}
  />
);

// ─── Onboarding Step Card ────────────────────────────────────────────────────

const StepCard: React.FC<{
  step: OnboardingStep;
  index: number;
  isActive: boolean;
}> = ({ step, index, isActive }) => {
  if (!isActive) return null;

  return (
    <div className="flex flex-col items-center justify-center px-6 text-center">
      {/* Hero icon */}
      <div
        className={`mb-6 flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br p-1 shadow-2xl ${step.accentClass}`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-2xl bg-neutral-950">
          <IonIcon
            icon={step.icon}
            className="h-14 w-14"
            style={{ color: 'white' }}
          />
        </div>
      </div>

      {/* Title + subtitle */}
      <IonText>
        <h2 className="mb-1 text-2xl font-bold text-white">{step.title}</h2>
      </IonText>
      <IonText color="medium">
        <p className="mb-6 text-sm">{step.subtitle}</p>
      </IonText>

      {/* Bullet points */}
      <ul className="mb-4 space-y-3 text-left">
        {step.bullets.map((bullet, bIdx) => (
          <li key={bIdx} className="flex items-start gap-3">
            <IonIcon
              icon={checkmarkCircleOutline}
              className={`mt-0.5 h-5 w-5 shrink-0 ${step.accentClass.replace('from-', 'text-').split(' ')[0]}`}
            />
            <span className="text-sm leading-snug text-neutral-300">
              {bullet}
            </span>
          </li>
        ))}
      </ul>

      {/* Step indicator */}
      <IonText color="dark" className="mt-2 text-xs text-neutral-500">
        Step {index + 1} of {STEPS.length}
      </IonText>
    </div>
  );
};

// ─── Main Onboarding Component ───────────────────────────────────────────────

const Onboarding: React.FC = () => {
  const history = useHistory();
  const [currentStep, setCurrentStep] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const totalSteps = STEPS.length;
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  // ── Touch handlers for swiping ──────────────────────────────────────────
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const onTouchEnd = useCallback(() => {
    if (touchStartX.current === null || touchEndX.current === null) return;

    const SWIPE_THRESHOLD = 60;
    const deltaX = touchStartX.current - touchEndX.current;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
      if (deltaX > 0 && !isLastStep) {
        // Swipe left → next step
        setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
      } else if (deltaX < 0 && !isFirstStep) {
        // Swipe right → previous step
        setCurrentStep((prev) => Math.max(prev - 1, 0));
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  }, [isFirstStep, isLastStep, totalSteps]);

  // ── Keyboard / programmatic nav ────────────────────────────────────────
  const goNext = useCallback(() => {
    if (!isLastStep) setCurrentStep((prev) => prev + 1);
  }, [isLastStep]);

  const goPrev = useCallback(() => {
    if (!isFirstStep) setCurrentStep((prev) => prev - 1);
  }, [isFirstStep]);

  const finishOnboarding = useCallback(() => {
    // Navigate to the main app — consume /FeedMain or /Dashboard
    history.push('/dashboard');
  }, [history]);

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      {/* Skip button in header */}
      <div className="absolute right-4 top-4 z-10">
        {!isLastStep && (
          <IonButton
            fill="clear"
            size="small"
            className="text-neutral-400"
            onClick={finishOnboarding}
          >
            <span className="text-xs uppercase tracking-widest">Skip</span>
          </IonButton>
        )}
      </div>

      {/* ── Swipeable content area ────────────────────────────────────── */}
      <IonContent
        className="ion-padding"
        scrollY={false}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="flex h-full flex-col justify-center">
          {/* Central step card */}
          <div className="relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/60 px-4 py-10 shadow-2xl backdrop-blur-sm">
            {STEPS.map((step, idx) => (
              <StepCard
                key={idx}
                step={step}
                index={idx}
                isActive={idx === currentStep}
              />
            ))}
          </div>

          {/* Progress dots */}
          <div className="mt-8 flex items-center justify-center gap-1">
            {STEPS.map((_, idx) => (
              <Dot key={idx} active={idx === currentStep} />
            ))}
          </div>

          {/* Desktop arrow hint */}
          <div className="mt-6 flex items-center justify-center gap-8 text-neutral-600">
            <span className="flex items-center gap-1 text-xs">
              <IonIcon icon={arrowBackOutline} className="h-3 w-3" />
              Swipe
            </span>
            <IonIcon icon={sparklesOutline} className="h-4 w-4 text-amber-500/60" />
            <span className="flex items-center gap-1 text-xs">
              Swipe
              <IonIcon icon={arrowForwardOutline} className="h-3 w-3" />
            </span>
          </div>
        </div>
      </IonContent>

      {/* ── Footer: Previous / Next / Get Started ──────────────────────── */}
      <IonFooter className="ion-no-border">
        <IonToolbar className="bg-transparent px-4 pb-6 pt-2">
          <div className="flex items-center justify-between gap-3">
            {/* Back button (hidden on first step) */}
            <div className="w-24">
              {!isFirstStep && (
                <IonButton
                  fill="outline"
                  color="light"
                  size="small"
                  className="rounded-full"
                  onClick={goPrev}
                >
                  <IonIcon icon={arrowBackOutline} slot="start" />
                  Back
                </IonButton>
              )}
            </div>

            {/* Get Started / Next */}
            <div className="flex-1 text-center">
              {isLastStep ? (
                <IonButton
                  expand="block"
                  className="rounded-full font-semibold"
                  size="default"
                  onClick={finishOnboarding}
                >
                  <IonIcon icon={sparklesOutline} slot="start" />
                  Get Started
                </IonButton>
              ) : (
                <IonButton
                  expand="block"
                  className="rounded-full font-semibold"
                  size="default"
                  onClick={goNext}
                >
                  Next
                  <IonIcon icon={arrowForwardOutline} slot="end" />
                </IonButton>
              )}
            </div>

            {/* Spacer to balance back button width */}
            <div className="w-24" />
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  );
};

export default Onboarding;