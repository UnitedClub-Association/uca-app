import React from 'react';
import {
  IonPage,
  IonContent,
  IonButton,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { AuthRoutes } from '../../navigation/types';

const Welcome: React.FC = () => {
  const history = useHistory();

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <IonGrid className="flex h-full flex-col justify-center">
          {/* ── Hero ─────────────────────────────────────────────────── */}
          <IonRow className="mb-12">
            <IonCol className="text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(var(--accent-color))] to-purple-700">
                <span className="text-4xl font-bold text-white">UCA</span>
              </div>
              <IonText>
                <h1 className="mb-2 text-3xl font-bold">
                  Welcome to UCA
                </h1>
              </IonText>
              <IonText color="medium">
                <p className="text-sm">
                  Connect with your community, earn ranks,
                  <br />
                  and unlock exclusive perks.
                </p>
              </IonText>
            </IonCol>
          </IonRow>

          {/* ── Action buttons ───────────────────────────────────────── */}
          <IonRow className="mb-4">
            <IonCol size="12">
              <IonButton
                expand="block"
                className="w-full"
                onClick={() => history.push('/login')}
              >
                Log In
              </IonButton>
            </IonCol>
          </IonRow>

          <IonRow className="mb-4">
            <IonCol size="12">
              <IonButton
                expand="block"
                fill="outline"
                className="w-full"
                onClick={() => history.push('/register')}
              >
                Create Account
              </IonButton>
            </IonCol>
          </IonRow>

          {/* ── Footer ──────────────────────────────────────────────── */}
          <IonRow className="mt-8">
            <IonCol className="text-center">
              <IonText color="medium">
                <p className="text-xs">
                  By continuing, you agree to our{' '}
                  <a
                    href={`/${AuthRoutes.Legal}`}
                    className="underline"
                  >
                    Terms & Privacy Policy
                  </a>
                </p>
              </IonText>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Welcome;