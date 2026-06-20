import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonButton,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner,
  IonIcon,
} from '@ionic/react';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { AuthRoutes } from '../../navigation/types';
import { register as registerApi } from '../../services/auth';

const Register: React.FC = () => {
  const history = useHistory();

  // ── Form state ────────────────────────────────────────────────────────────
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // ── Client-side validation ────────────────────────────────────────────
    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedUsername || !trimmedEmail || !password) {
      setError('All fields are required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await registerApi({
        email: trimmedEmail,
        password,
        name: trimmedName,
        username: trimmedUsername,
      });
      // Auth store is updated automatically inside registerApi → route guard
      // will react and switch to MainTabNavigator
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Registration failed. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <form onSubmit={handleSubmit}>
          <IonGrid className="flex h-full flex-col justify-center">
            {/* ── Header ──────────────────────────────────────────────── */}
            <IonRow className="mb-8">
              <IonCol className="text-center">
                <IonText>
                  <h1 className="mb-1 text-2xl font-bold">Create Account</h1>
                </IonText>
                <IonText color="medium">
                  <p className="text-sm">
                    Join the UCA community today
                  </p>
                </IonText>
              </IonCol>
            </IonRow>

            {/* ── Error ───────────────────────────────────────────────── */}
            {error && (
              <IonRow className="mb-4">
                <IonCol size="12">
                  <div
                    role="alert"
                    className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400"
                  >
                    {error}
                  </div>
                </IonCol>
              </IonRow>
            )}

            {/* ── Name ────────────────────────────────────────────────── */}
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Full Name
                  </IonLabel>
                  <IonInput
                    type="text"
                    value={name}
                    onIonInput={(e) => setName(e.detail.value ?? '')}
                    placeholder="John Doe"
                    required
                    disabled={isSubmitting}
                  />
                </IonItem>
              </IonCol>
            </IonRow>

            {/* ── Username ────────────────────────────────────────────── */}
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Username
                  </IonLabel>
                  <IonInput
                    type="text"
                    value={username}
                    onIonInput={(e) => setUsername(e.detail.value ?? '')}
                    placeholder="johndoe"
                    required
                    disabled={isSubmitting}
                  />
                </IonItem>
              </IonCol>
            </IonRow>

            {/* ── Email ───────────────────────────────────────────────── */}
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Email
                  </IonLabel>
                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value ?? '')}
                    placeholder="you@example.com"
                    required
                    disabled={isSubmitting}
                  />
                </IonItem>
              </IonCol>
            </IonRow>

            {/* ── Password ────────────────────────────────────────────── */}
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Password
                  </IonLabel>
                  <IonInput
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value ?? '')}
                    placeholder="At least 8 characters"
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    slot="end"
                    tabIndex={-1}
                    className="text-neutral-400"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <IonIcon
                      icon={showPassword ? eyeOffOutline : eyeOutline}
                      className="text-xl"
                    />
                  </button>
                </IonItem>
              </IonCol>
            </IonRow>

            {/* ── Confirm Password ────────────────────────────────────── */}
            <IonRow className="mb-6">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Confirm Password
                  </IonLabel>
                  <IonInput
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onIonInput={(e) => setConfirmPassword(e.detail.value ?? '')}
                    placeholder="Re-enter password"
                    required
                    disabled={isSubmitting}
                  />
                </IonItem>
              </IonCol>
            </IonRow>

            {/* ── Submit button ───────────────────────────────────────── */}
            <IonRow className="mb-4">
              <IonCol size="12">
                <IonButton
                  expand="block"
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <IonSpinner /> : 'Create Account'}
                </IonButton>
              </IonCol>
            </IonRow>

            {/* ── Navigate to login ───────────────────────────────────── */}
            <IonRow>
              <IonCol className="text-center">
                <IonText color="medium">
                  <span className="text-sm">
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="font-medium text-[hsl(var(--accent-color))] underline"
                      onClick={() => history.push('/login')}
                    >
                      Log in
                    </button>
                  </span>
                </IonText>
              </IonCol>
            </IonRow>
          </IonGrid>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Register;