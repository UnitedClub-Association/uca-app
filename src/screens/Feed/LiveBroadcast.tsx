import React, { useState, useCallback } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonText,
  IonItem,
  IonLabel,
  IonToggle,
  IonInput,
  IonSpinner,
  IonChip,
} from '@ionic/react';
import {
  arrowBack,
  cameraReverse,
  micOutline,
  micOffOutline,
  videocamOutline,
  videocamOffOutline,
  checkmarkCircle,
  closeCircle,
  refreshOutline,
  settingsOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import LivePlayer from '../../components/LivePlayer';

// ─── WebRTC connection state enum ───────────────────────────────────────────

type WebRTCStatus =
  | 'idle'
  | 'checking-devices'
  | 'requesting-permissions'
  | 'connecting-peer'
  | 'negotiating'
  | 'connected'
  | 'disconnected'
  | 'failed';

// ─── Connection state metadata ──────────────────────────────────────────────

interface WebRTCStateInfo {
  label: string;
  color: string;
  icon: string;
}

const WEBRTC_STATE_MAP: Record<WebRTCStatus, WebRTCStateInfo> = {
  idle: { label: 'Not Started', color: 'text-neutral-500', icon: '○' },
  'checking-devices': { label: 'Checking Devices...', color: 'text-yellow-400', icon: '◌' },
  'requesting-permissions': { label: 'Requesting Permissions...', color: 'text-yellow-400', icon: '◌' },
  'connecting-peer': { label: 'Connecting Peer...', color: 'text-sky-400', icon: '⟳' },
  negotiating: { label: 'Negotiating...', color: 'text-sky-400', icon: '⟳' },
  connected: { label: 'Connected', color: 'text-emerald-400', icon: '✓' },
  disconnected: { label: 'Disconnected', color: 'text-orange-400', icon: '✗' },
  failed: { label: 'Connection Failed', color: 'text-red-400', icon: '✗' },
};

// ─── Mock stream setup params ───────────────────────────────────────────────

interface StreamSetupParams {
  title: string;
  cameraFacing: 'user' | 'environment';
  micEnabled: boolean;
  cameraEnabled: boolean;
  isPrivate: boolean;
  maxBitrate: number; // kbps
  enableChat: boolean;
  enableReactions: boolean;
}

const DEFAULT_STREAM_PARAMS: StreamSetupParams = {
  title: '',
  cameraFacing: 'user',
  micEnabled: true,
  cameraEnabled: true,
  isPrivate: false,
  maxBitrate: 2500,
  enableChat: true,
  enableReactions: true,
};

// ─── LiveBroadcast Component ────────────────────────────────────────────────

const LiveBroadcast: React.FC = () => {
  const history = useHistory();

  // ── State ──────────────────────────────────────────────────────────────
  const [streamParams, setStreamParams] = useState<StreamSetupParams>(DEFAULT_STREAM_PARAMS);
  const [connectionStatus, setConnectionStatus] = useState<WebRTCStatus>('idle');
  const [isStreamActive, setIsStreamActive] = useState(false);
  const [isTestingDevices, setIsTestingDevices] = useState(false);
  const [streamKey] = useState(() =>
    `uca-mock-${Math.random().toString(36).substring(2, 10)}`,
  );

  // ── Go back ───────────────────────────────────────────────────────────
  const handleGoBack = useCallback(() => {
    history.goBack();
  }, [history]);

  // ── Update param helper ───────────────────────────────────────────────
  const updateParam = useCallback(
    <K extends keyof StreamSetupParams>(
      key: K,
      value: StreamSetupParams[K],
    ) => {
      setStreamParams((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  // ── Simulate WebRTC connection pipeline ─────────────────────────────────
  const simulateConnectionPipeline = useCallback(async () => {
    setConnectionStatus('checking-devices');
    await new Promise((r) => setTimeout(r, 800));

    setConnectionStatus('requesting-permissions');
    await new Promise((r) => setTimeout(r, 1000));

    setConnectionStatus('connecting-peer');
    await new Promise((r) => setTimeout(r, 1500));

    setConnectionStatus('negotiating');
    await new Promise((r) => setTimeout(r, 1200));

    // Simulate 90% success rate
    const success = Math.random() > 0.1;
    if (success) {
      setConnectionStatus('connected');
      return true;
    } else {
      setConnectionStatus('failed');
      return false;
    }
  }, []);

  // ── Handle "Go Live" ──────────────────────────────────────────────────
  const handleGoLive = useCallback(async () => {
    if (streamParams.title.trim().length === 0) {
      // Could add validation toast here
      return;
    }
    setIsTestingDevices(true);
    const success = await simulateConnectionPipeline();
    setIsTestingDevices(false);

    if (success) {
      setIsStreamActive(true);
    }
  }, [streamParams.title, simulateConnectionPipeline]);

  // ── Handle "End Stream" ───────────────────────────────────────────────
  const handleEndStream = useCallback(() => {
    setIsStreamActive(false);
    setConnectionStatus('disconnected');
    setTimeout(() => setConnectionStatus('idle'), 2000);
  }, []);

  // ── Handle retry connection ───────────────────────────────────────────
  const handleRetry = useCallback(async () => {
    setConnectionStatus('idle');
    const success = await simulateConnectionPipeline();
    if (success) {
      setIsStreamActive(true);
    }
  }, [simulateConnectionPipeline]);

  // ── Toggle camera swap ────────────────────────────────────────────────
  const toggleCamera = useCallback(() => {
    updateParam(
      'cameraFacing',
      streamParams.cameraFacing === 'user' ? 'environment' : 'user',
    );
  }, [streamParams.cameraFacing, updateParam]);

  // ── Render status indicator ───────────────────────────────────────────
  const connectionInfo = WEBRTC_STATE_MAP[connectionStatus];

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      {/* ── Header ────────────────────────────────────────────────── */}
      <IonHeader className="ion-no-border">
        <IonToolbar className="[--ion-toolbar-background:transparent]">
          <IonButtons slot="start">
            <IonButton fill="clear" onClick={handleGoBack}>
              <IonIcon icon={arrowBack} className="text-xl text-neutral-300" />
            </IonButton>
          </IonButtons>
          <IonTitle className="text-base font-semibold text-neutral-100">
            {isStreamActive ? 'Live Broadcast' : 'Stream Setup'}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="[--ion-background-color:#0a0a0a]">
        <div className="space-y-6 px-4 pb-8">
          {/* ── Live Player Preview ───────────────────────────────── */}
          <LivePlayer
            streamerName={streamParams.title || 'Stream Preview'}
            viewerCount={isStreamActive ? Math.floor(Math.random() * 120 + 30) : 0}
            isLive={isStreamActive}
            streamUrl={undefined}
          />

          {/* ── Connection Status ────────────────────────────────── */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <IonText className="text-sm font-semibold text-neutral-200">
                Connection Pipeline
              </IonText>
              <IonChip
                className={`text-[11px] ${connectionInfo.color} border border-white/10 bg-neutral-800`}
              >
                <span className="mr-1">{connectionInfo.icon}</span>
                {connectionInfo.label}
              </IonChip>
            </div>

            {/* ── Pipeline steps ─────────────────────────────────── */}
            <div className="space-y-2">
              <PipelineStep
                label="Media Devices Check"
                status={connectionStatus}
                activeOn={['checking-devices', 'requesting-permissions', 'connecting-peer', 'negotiating', 'connected']}
                completeOn={['requesting-permissions', 'connecting-peer', 'negotiating', 'connected']}
                errorOn={['failed']}
              />
              <PipelineStep
                label="Permissions Granted"
                status={connectionStatus}
                activeOn={['requesting-permissions', 'connecting-peer', 'negotiating', 'connected']}
                completeOn={['connecting-peer', 'negotiating', 'connected']}
                errorOn={['failed']}
              />
              <PipelineStep
                label="Peer Connection"
                status={connectionStatus}
                activeOn={['connecting-peer', 'negotiating', 'connected']}
                completeOn={['negotiating', 'connected']}
                errorOn={['failed']}
              />
              <PipelineStep
                label="SDP Negotiation"
                status={connectionStatus}
                activeOn={['negotiating', 'connected']}
                completeOn={['connected']}
                errorOn={['failed']}
              />
              <PipelineStep
                label="Stream Active"
                status={connectionStatus}
                activeOn={['connected']}
                completeOn={[]}
                errorOn={['failed']}
              />
            </div>
          </div>

          {/* ── Stream Setup Parameters ──────────────────────────── */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 backdrop-blur-sm">
            <h3 className="mb-4 text-sm font-semibold text-neutral-200">
              Stream Parameters
            </h3>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <IonLabel className="mb-1.5 block text-xs font-medium text-neutral-400">
                  Stream Title
                </IonLabel>
                <IonInput
                  value={streamParams.title}
                  onIonInput={(e) => updateParam('title', e.detail.value ?? '')}
                  placeholder="Enter stream title..."
                  className="rounded-xl border border-neutral-700 bg-neutral-800 px-3 text-sm text-neutral-200 placeholder:text-neutral-500 [--highlight-color-focused:transparent]"
                  disabled={isStreamActive}
                  maxlength={60}
                />
              </div>

              {/* Camera Swap */}
              <IonItem
                lines="none"
                className="[--ion-item-background:transparent]"
              >
                <IonIcon
                  icon={cameraReverse}
                  slot="start"
                  className="text-lg text-neutral-400"
                />
                <IonLabel className="text-sm text-neutral-200">
                  Camera
                </IonLabel>
                <div className="flex items-center gap-2">
                  <IonText className="text-xs text-neutral-500">
                    {streamParams.cameraFacing === 'user' ? 'Front' : 'Rear'}
                  </IonText>
                  <IonButton
                    fill="clear"
                    size="small"
                    onClick={toggleCamera}
                    disabled={isStreamActive}
                    className="text-sky-400"
                  >
                    <IonIcon icon={cameraReverse} className="text-lg" />
                  </IonButton>
                </div>
              </IonItem>

              {/* Mic toggle */}
              <IonItem
                lines="none"
                className="[--ion-item-background:transparent]"
              >
                <IonIcon
                  icon={streamParams.micEnabled ? micOutline : micOffOutline}
                  slot="start"
                  className={`text-lg ${streamParams.micEnabled ? 'text-neutral-400' : 'text-red-400'}`}
                />
                <IonLabel className="text-sm text-neutral-200">
                  Microphone
                </IonLabel>
                <IonToggle
                  checked={streamParams.micEnabled}
                  onIonChange={(e) => updateParam('micEnabled', e.detail.checked)}
                  disabled={isStreamActive}
                  className="[--track-background-checked:rgba(56,189,248,0.4)]"
                />
              </IonItem>

              {/* Camera toggle */}
              <IonItem
                lines="none"
                className="[--ion-item-background:transparent]"
              >
                <IonIcon
                  icon={streamParams.cameraEnabled ? videocamOutline : videocamOffOutline}
                  slot="start"
                  className={`text-lg ${streamParams.cameraEnabled ? 'text-neutral-400' : 'text-red-400'}`}
                />
                <IonLabel className="text-sm text-neutral-200">
                  Camera
                </IonLabel>
                <IonToggle
                  checked={streamParams.cameraEnabled}
                  onIonChange={(e) => updateParam('cameraEnabled', e.detail.checked)}
                  disabled={isStreamActive}
                  className="[--track-background-checked:rgba(56,189,248,0.4)]"
                />
              </IonItem>

              {/* Private stream toggle */}
              <IonItem
                lines="none"
                className="[--ion-item-background:transparent]"
              >
                <IonIcon
                  icon={settingsOutline}
                  slot="start"
                  className="text-lg text-neutral-400"
                />
                <IonLabel className="text-sm text-neutral-200">
                  Private Stream
                </IonLabel>
                <IonToggle
                  checked={streamParams.isPrivate}
                  onIonChange={(e) => updateParam('isPrivate', e.detail.checked)}
                  disabled={isStreamActive}
                  className="[--track-background-checked:rgba(56,189,248,0.4)]"
                />
              </IonItem>

              {/* Stream key (read-only) */}
              <div>
                <IonLabel className="mb-1 block text-xs font-medium text-neutral-500">
                  Stream Key (RTMP)
                </IonLabel>
                <div className="rounded-xl border border-neutral-700 bg-neutral-800/50 px-3 py-2 font-mono text-[11px] text-neutral-400">
                  {streamKey}
                </div>
              </div>
            </div>
          </div>

          {/* ── Action Buttons ─────────────────────────────────────── */}
          <div className="flex items-center gap-3">
            {!isStreamActive ? (
              <>
                <IonButton
                  expand="block"
                  onClick={handleGoLive}
                  disabled={
                    streamParams.title.trim().length === 0 || isTestingDevices
                  }
                  className="flex-1 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 font-semibold text-white shadow-lg shadow-red-600/20"
                >
                  {isTestingDevices ? (
                    <span className="flex items-center gap-2">
                      <IonSpinner name="crescent" className="h-4 w-4" />
                      Connecting...
                    </span>
                  ) : (
                    'Go Live'
                  )}
                </IonButton>

                <IonButton
                  fill="outline"
                  onClick={connectionStatus === 'failed' ? handleRetry : undefined}
                  disabled={connectionStatus !== 'failed'}
                  className="rounded-xl border-neutral-700 text-neutral-300"
                >
                  <IonIcon icon={refreshOutline} slot="start" />
                  Retry
                </IonButton>
              </>
            ) : (
              <IonButton
                expand="block"
                color="danger"
                onClick={handleEndStream}
                className="rounded-xl font-semibold"
              >
                End Stream
              </IonButton>
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

// ─── Pipeline Step Component ────────────────────────────────────────────────

interface PipelineStepProps {
  label: string;
  status: WebRTCStatus;
  activeOn: WebRTCStatus[];
  completeOn: WebRTCStatus[];
  errorOn: WebRTCStatus[];
}

const PipelineStep: React.FC<PipelineStepProps> = ({
  label,
  status,
  activeOn,
  completeOn,
  errorOn,
}) => {
  const isActive = activeOn.includes(status);
  const isComplete = completeOn.includes(status);
  const isError = errorOn.includes(status);

  let icon: React.ReactNode;
  let textColor: string;

  if (isError) {
    icon = <IonIcon icon={closeCircle} className="text-sm text-red-400" />;
    textColor = 'text-red-400';
  } else if (isComplete) {
    icon = <IonIcon icon={checkmarkCircle} className="text-sm text-emerald-400" />;
    textColor = 'text-emerald-400';
  } else if (isActive) {
    icon = <IonSpinner name="crescent" className="h-3 w-3 text-sky-400" />;
    textColor = 'text-sky-400';
  } else {
    icon = <div className="h-3 w-3 rounded-full bg-neutral-700" />;
    textColor = 'text-neutral-500';
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex w-4 items-center justify-center">{icon}</div>
      <span className={`text-xs ${textColor}`}>{label}</span>
    </div>
  );
};

export default LiveBroadcast;