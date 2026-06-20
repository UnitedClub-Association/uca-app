import api from './api';
import { useAuthStore } from '../store/authStore';
import type { UserProfile } from '../store/authStore';

// ─── Type helpers ────────────────────────────────────────────────────────────

/** Shape returned by the backend for auth endpoints */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  username: string;
}

export interface RequestOtpPayload {
  email: string;
  /** Optional – set to 'register' or 'forgot-password' if needed */
  purpose?: string;
}

export interface VerifyOtpPayload {
  email: string;
  verificationId: string;
  otp: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  verificationId: string;
  otp: string;
  newPassword: string;
}

// ─── Auth API methods ────────────────────────────────────────────────────────

/**
 * Login with email & password.
 * On success, updates the auth store automatically.
 */
export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);

  useAuthStore.getState().login(
    data.accessToken,
    data.refreshToken,
    data.user,
  );

  return data;
}

/**
 * Register a new account.
 * On success, updates the auth store automatically.
 */
export async function register(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);

  useAuthStore.getState().login(
    data.accessToken,
    data.refreshToken,
    data.user,
  );

  return data;
}

/**
 * Request an OTP (used for email verification or forgot-password flows).
 */
export async function requestOtp(
  payload: RequestOtpPayload,
): Promise<{ verificationId: string; message: string }> {
  const { data } = await api.post<{ verificationId: string; message: string }>(
    '/auth/request-otp',
    payload,
  );
  return data;
}

/**
 * Verify an OTP code.
 */
export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<{ verified: boolean; message: string }> {
  const { data } = await api.post<{ verified: boolean; message: string }>(
    '/auth/verify-otp',
    payload,
  );
  return data;
}

/**
 * Initiate forgot-password flow (sends OTP to email).
 * Returns a `verificationId` that must be used with `resetPassword`.
 */
export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<{ verificationId: string; message: string }> {
  const { data } = await api.post<{ verificationId: string; message: string }>(
    '/auth/forgot-password',
    payload,
  );
  return data;
}

/**
 * Reset password after OTP verification.
 */
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<{ success: boolean; message: string }> {
  const { data } = await api.post<{ success: boolean; message: string }>(
    '/auth/reset-password',
    payload,
  );
  return data;
}

/**
 * Logout – call the backend to invalidate the token, then clear the store.
 */
export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } catch {
    // Swallow – we clear local state regardless
  } finally {
    useAuthStore.getState().logout();
  }
}