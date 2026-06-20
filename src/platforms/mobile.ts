/**
 * Mobile platform bridge — Capacitor hardware wrappers.
 *
 * Maps native feature callbacks for Capacitor plugins including Haptics,
 * Camera, Biometric auth, Share, and other device APIs.
 * Each function gracefully falls back when the Capacitor runtime is absent
 * (e.g. during browser-based development or SSR).
 */

// ─── Haptics (vibration feedback) ─────────────────────────────────────────────

/**
 * Trigger a short vibration (default: 100ms).
 * Gracefully no-ops when Capacitor Haptics is unavailable.
 */
export async function mobileVibrate(durationMs = 100): Promise<void> {
  try {
    const mod: any = await import('@capacitor/haptics');
    await mod.Haptics.vibrate({ duration: durationMs });
  } catch {
    /* Capacitor runtime not available */
  }
}

/**
 * Fire a haptic impact feedback event.
 * @param style - 'light' | 'medium' | 'heavy'
 */
export async function mobileImpact(
  style: 'light' | 'medium' | 'heavy' = 'medium',
): Promise<void> {
  try {
    const mod: any = await import('@capacitor/haptics');
    await mod.Haptics.impact({ style });
  } catch {
    /* no-op */
  }
}

/** Fire a notification‑style haptic feedback. */
export async function mobileNotificationFeedback(
  type: 'success' | 'warning' | 'error' = 'success',
): Promise<void> {
  try {
    const mod: any = await import('@capacitor/haptics');
    await mod.Haptics.notification({ type });
  } catch {
    /* no-op */
  }
}

/** Haptic selection feedback (e.g. while scrolling a picker). */
export async function mobileSelectionFeedback(): Promise<void> {
  try {
    const mod: any = await import('@capacitor/haptics');
    await mod.Haptics.selectionStart();
    await mod.Haptics.selectionChanged();
    await mod.Haptics.selectionEnd();
  } catch {
    /* no-op */
  }
}

// ─── Camera ───────────────────────────────────────────────────────────────────

export interface CameraPhoto {
  base64String?: string;
  dataUrl?: string;
  path?: string;
  webPath?: string;
  format: string;
}

export type CameraSource = 'camera' | 'photos' | 'prompt';

/**
 * Open the device camera or photo gallery and return the captured image.
 * Falls back to an HTML file input when Capacitor is unavailable.
 */
export async function mobileTakePhoto(
  source: CameraSource = 'prompt',
): Promise<CameraPhoto | null> {
  try {
    const mod: any = await import('@capacitor/camera');
    const image = await mod.Camera.getPhoto({
      resultType: mod.CameraResultType.DataUrl,
      source:
        source === 'camera'
          ? mod.CameraSource.Camera
          : source === 'photos'
            ? mod.CameraSource.Photos
            : mod.CameraSource.Prompt,
      quality: 90,
    });
    return {
      dataUrl: image.dataUrl,
      webPath: image.webPath,
      format: image.format,
      path: image.path ?? undefined,
    };
  } catch {
    return fallbackFileInput();
  }
}

/** Minimal file‑input fallback when Capacitor is missing. */
function fallbackFileInput(): Promise<CameraPhoto | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          dataUrl: reader.result as string,
          format: file.type,
          webPath: URL.createObjectURL(file),
        });
      };
      reader.readAsDataURL(file);
      reader.onerror = () => resolve(null);
    };
    input.click();
  });
}

// ─── Biometric / device auth ──────────────────────────────────────────────────

export type BiometricResult = 'success' | 'failure' | 'unavailable';

/**
 * Request biometric authentication (Face ID / fingerprint).
 * Falls back gracefully when the Capacitor Biometric plugin is not installed.
 * Types are declared in src/platforms/types.d.ts
 */
export async function mobileRequestBiometric(
  reason = 'Authenticate to continue',
): Promise<BiometricResult> {
  try {
    const mod: any = await import('@capacitor/biometric');
    const result = await mod.Biometric.authenticate({
      reason,
      cancelTitle: 'Cancel',
    });
    return result?.success ? 'success' : 'failure';
  } catch {
    return 'unavailable';
  }
}

// ─── Share (native share sheet) ───────────────────────────────────────────────

export interface ShareOptions {
  title?: string;
  text?: string;
  url?: string;
  files?: File[];
}

/** Open the native share sheet. */
export async function mobileShare(options: ShareOptions): Promise<boolean> {
  try {
    const mod: any = await import('@capacitor/share');
    await mod.Share.share(options);
    return true;
  } catch {
    // Fallback: use the Web Share API if available
    if (navigator.share) {
      try {
        await navigator.share(options);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

// ─── Push Notifications ───────────────────────────────────────────────────────

export type PushPermission = 'granted' | 'denied' | 'prompt';

/** Request push notification permission via Capacitor. */
export async function mobileRequestPushPermission(): Promise<PushPermission> {
  try {
    const mod: any = await import('@capacitor/push-notifications');
    const perm = await mod.PushNotifications.requestPermissions();
    return perm.receive === 'granted' ? 'granted' : 'denied';
  } catch {
    if (!('Notification' in window)) return 'denied';
    const result = await Notification.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  }
}

/**
 * Register the device for remote push notifications and attach a listener
 * for incoming payloads. Returns a handle with a `.remove()` method or null.
 */
export async function mobileRegisterPush(
  onNotification: (data: Record<string, unknown>) => void,
): Promise<{ remove: () => void } | null> {
  try {
    const mod: any = await import('@capacitor/push-notifications');
    await mod.PushNotifications.register();
    const handle = await mod.PushNotifications.addListener(
      'pushNotificationReceived',
      (event: any) => {
        onNotification(event.data ?? {});
      },
    );
    return handle;
  } catch {
    return null;
  }
}

// ─── Deep Linking ─────────────────────────────────────────────────────────────

/**
 * Listen for incoming deep‑link URLs on mobile.
 * Returns an unsubscribe function.
 * Types are declared in src/platforms/types.d.ts
 */
export async function mobileRegisterDeepLink(
  handler: (url: string) => void,
): Promise<() => void> {
  try {
    const mod: any = await import('@capacitor/app');
    const handle = await mod.App.addListener('appUrlOpen', (event: any) => {
      handler(event.url);
    });
    return () => handle.remove();
  } catch {
    return () => {
      /* no‑op */
    };
  }
}
