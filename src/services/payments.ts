import { useAuthStore } from '../store/authStore';
import { useRankStore } from '../store/rankStore';
import { useShopStore, type PremiumAsset } from '../store/shopStore';

// ─── Types ──────────────────────────────────────────────────────────────────

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';

export interface PaymentResult {
  status: PaymentStatus;
  transactionId: string | null;
  assetId: string;
  error: string | null;
  timestamp: string;
}

export interface PaymentIntent {
  id: string;
  asset: PremiumAsset;
  amount: number;
  currency: 'usd' | 'points';
  status: PaymentStatus;
  createdAt: string;
}

// ─── Mock helpers ───────────────────────────────────────────────────────────

let _transactionCounter = 0;

function generateTransactionId(): string {
  _transactionCounter += 1;
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const seq = String(_transactionCounter).padStart(4, '0');
  return `TXN-${ts}-${rand}-${seq}`;
}

function generateIntentId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `pi_${ts}${rand}`;
}

/** Simulate network latency (300–1200 ms) */
function simulateLatency(): Promise<void> {
  const delay = 300 + Math.random() * 900;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

// ─── Payment service ────────────────────────────────────────────────────────

/**
 * Initialize a mock payment checkout for a premium store asset.
 *
 * Because we operate on a $0 infrastructure budget, this function simulates
 * a Stripe Checkout redirect flow entirely on the client side. On success
 * the asset ID is automatically added to the user's unlocked assets
 * collection via `useShopStore`.
 *
 * @param asset         The premium asset being purchased
 * @param paymentMethod 'usd' for monetary payment (mock), 'points' to spend rank points
 *
 * @returns A `PaymentResult` describing the outcome.
 */
export async function purchaseAsset(
  asset: PremiumAsset,
  paymentMethod: 'usd' | 'points' = 'usd',
): Promise<PaymentResult> {
  const timestamp = new Date().toISOString();

  // ── Step 1: Validate ──────────────────────────────────────────────────
  const shopStore = useShopStore.getState();

  if (shopStore.isUnlocked(asset.id)) {
    return {
      status: 'failed',
      transactionId: null,
      assetId: asset.id,
      error: 'Asset is already unlocked',
      timestamp,
    };
  }

  // ── Step 2: Validate balance for points purchases ─────────────────────
  if (paymentMethod === 'points') {
    if (asset.pointsCost <= 0) {
      return {
        status: 'failed',
        transactionId: null,
        assetId: asset.id,
        error: 'This asset cannot be purchased with points',
        timestamp,
      };
    }

    const { currentPoints } = useRankStore.getState();
    if (currentPoints < asset.pointsCost) {
      return {
        status: 'failed',
        transactionId: null,
        assetId: asset.id,
        error: `Insufficient points. Need ${asset.pointsCost.toLocaleString()}, have ${currentPoints.toLocaleString()}`,
        timestamp,
      };
    }
  }

  // ── Step 3: Create a mock PaymentIntent ───────────────────────────────
  const paymentIntent: PaymentIntent = {
    id: generateIntentId(),
    asset,
    amount: paymentMethod === 'usd' ? asset.price : asset.pointsCost,
    currency: paymentMethod,
    status: 'processing',
    createdAt: timestamp,
  };

  // ── Step 4: Simulate Stripe redirect / processing delay ───────────────
  await simulateLatency();

  // ── Step 5: Deduct points if paying with points ───────────────────────
  if (paymentMethod === 'points') {
    useRankStore.getState().addPoints(-asset.pointsCost);
  }

  // ── Step 6: Unlock the asset ──────────────────────────────────────────
  shopStore.unlockAsset(asset.id);

  // ── Step 7: Auto-equip the asset's setting if applicable ──────────────
  if (asset.unlocksSetting && asset.unlocksValue) {
    const settingsStore = await import('../store/settingsStore');
    const settingsState = settingsStore.useSettingsStore.getState();

    // Apply the setting value based on which key it targets
    const settingKey = asset.unlocksSetting as keyof typeof settingsState;
    const setterMap: Record<string, (value: string) => void> = {
      buttonStyle: settingsState.setButtonStyle as unknown as (value: string) => void,
      profileBackground: settingsState.setProfileBackground as unknown as (value: string) => void,
      avatarShape: settingsState.setAvatarShape as unknown as (value: string) => void,
      pfpFrame: settingsState.setPfpFrame as unknown as (value: string) => void,
      swipeTrailEffect: settingsState.setSwipeTrailEffect as unknown as (value: string) => void,
      feedCardStyle: settingsState.setFeedCardStyle as unknown as (value: string) => void,
      tabBarTheme: settingsState.setTabBarTheme as unknown as (value: string) => void,
      themeAccentColor: settingsState.setThemeAccentColor as unknown as (value: string) => void,
      themeMode: settingsState.setThemeMode as unknown as (value: string) => void,
      notificationSound: settingsState.setNotificationSound as unknown as (value: string) => void,
      highlightColor: settingsState.setHighlightColor as unknown as (value: string) => void,
      pageTransition: settingsState.setPageTransition as unknown as (value: string) => void,
    };

    const setter = setterMap[settingKey];
    if (setter && asset.unlocksValue) {
      setter(asset.unlocksValue);
    }
  }

  // ── Step 8: Return the successful result ──────────────────────────────
  return {
    status: 'success',
    transactionId: generateTransactionId(),
    assetId: asset.id,
    error: null,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Simulate fetching the user's payment history.
 * Currently returns an empty array (no real backend).
 */
export async function fetchPaymentHistory(): Promise<PaymentIntent[]> {
  await simulateLatency();
  return [];
}

/**
 * Simulate a Stripe Checkout session redirect.
 * Returns a mock session URL for demonstration purposes.
 */
export function createCheckoutSession(asset: PremiumAsset): string {
  const mockSessionId = `cs_${Date.now().toString(36)}_${asset.id}`;
  return `https://checkout.stripe.com/mock/pay/${mockSessionId}`;
}