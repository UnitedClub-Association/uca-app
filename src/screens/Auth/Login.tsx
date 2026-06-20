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
import { login as loginApi } from '../../services/auth';

const Login: React.FC = () => {
  const history = useHistory();

  // ── Form state ────────────────────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginApi({ email: email.trim(), password });
      // Auth store is updated automatically inside loginApi → route guard
      // will react and switch to MainTabNavigator
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Login failed. Please check your credentials and try again.';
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
                  <h1 className="mb-1 text-2xl font-bold">Welcome Back</h1>
                </IonText>
                <IonText color="medium">
                  <p className="text-sm">Sign in to continue to UCA</p>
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
            <IonRow className="mb-6">
              <IonCol size="12">
                <IonItem className="rounded-lg border border-neutral-700/50 bg-neutral-800/50">
                  <IonLabel position="stacked" className="text-xs text-neutral-400">
                    Password
                  </IonLabel>
                  <IonInput
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onIonInput={(e) => setPassword(e.detail.value ?? '')}
                    placeholder="••••••••"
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

            {/* ── Forgot password ─────────────────────────────────────── */}
            <IonRow className="mb-6">
              <IonCol className="text-right">
                <button
                  type="button"
                  className="text-sm text-[hsl(var(--accent-color))] underline"
                  onClick={() => history.push(`/${AuthRoutes.ForgotPassword}`)}
                >
                  Forgot password?
                </button>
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
                  {isSubmitting ? <IonSpinner /> : 'Log In'}
                </IonButton>
              </IonCol>
            </IonRow>

            {/* ── Navigate to register ────────────────────────────────── */}
            <IonRow>
              <IonCol className="text-center">
                <IonText color="medium">
                  <span className="text-sm">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      className="font-medium text-[hsl(var(--accent-color))] underline"
                      onClick={() => history.push('/register')}
                    >
                      Sign up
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

export default Login;