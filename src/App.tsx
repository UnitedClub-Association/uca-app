import React, { useEffect } from 'react';
import { IonApp, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import RootNavigator from './navigation/RootNavigator';
import { subscribeBadgeStore } from './store/badgeStore';

/* ── Ionic CSS framework layer (MUST load before any component CSS) ─────── */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* ── App-wide CSS (Tailwind directives + custom overrides) ─────────────── */
import './index.css';

setupIonicReact({ mode: 'md' });

const App: React.FC = () => {
  useEffect(() => {
    // Fire up reactive background listeners for our milestone badges progression engine
    // Removed the "const unsubscribe =" execution because subscribeBadgeStore returns void
    subscribeBadgeStore();
  }, []);

  return (
    <IonApp>
      <IonReactRouter>
        <RootNavigator />
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
