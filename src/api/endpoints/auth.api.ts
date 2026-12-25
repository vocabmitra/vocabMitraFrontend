import axios from 'axios';
import axiosInstance from '../axiosInstance';
import type { SignupRequest, SignupResponse, ProfileResponse, LoginRequest, LoginResponse } from '../../types';
import { normalizeError } from '../../utils/errorHandler';

const AUTH_BASE = '/auth';
const USER_PUBLIC_BASE = '/user/public';

/**
 * Extracts a safe, human-readable message from auth/password-reset errors
 * without falling back to the generic 404 vocab error message.
 */
export function extractReadableAuthError(err: unknown, fallbackMessage: string): string {
  if (!axios.isAxiosError(err)) {
    return normalizeError(err).message;
  }

  if (!err.response) {
    return normalizeError(err).message;
  }

  const { status, data } = err.response;
  let parsed: unknown = data;

  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = trimmed;
      }
    } else if (trimmed && !trimmed.startsWith('<') && trimmed.length <= 300) {
      return trimmed;
    }
  }

  if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, any>;
    const candidate =
      record?.error?.message ??
      record?.message ??
      (typeof record?.error === 'string' ? record.error : '');
    if (typeof candidate === 'string' && candidate.trim() && candidate.trim().length <= 300) {
      return candidate.trim();
    }
  }

  if (status === 404 || status === 400) {
    return fallbackMessage;
  }

  return normalizeError(err).message;
}

function normalizeProfile(raw: any): ProfileResponse {
  const data = raw?.data ?? raw ?? {};
  const streakActive = Boolean(data.streakActiveToday ?? data.isStreakActiveToday);
  return {
    firstName: String(data.firstName ?? ''),
    lastName: String(data.lastName ?? ''),
    username: String(data.username ?? ''),
    email: String(data.email ?? ''),
    totalBookmarked: Number(data.totalBookmarked ?? 0),
    totalLearned: Number(data.totalLearned ?? 0),
    currentStreak: Number(data.currentStreak ?? 0),
    maxStreak: Number(data.maxStreak ?? 0),
    streakActiveToday: streakActive,
    isStreakActiveToday: streakActive,
    myReferralCode: data.myReferralCode ? String(data.myReferralCode).trim() : '',
    referralPoint: Number(data.referralPoint ?? 0),
  };
}

export const authApi = {
  /**
   * Sign up a new user.
   * POST /auth/signUp
   */
  signup: async (payload: SignupRequest): Promise<SignupResponse> => {
    const body = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      username: payload.username,
      email: payload.email,
      password: payload.password,
      referralCode: (payload.referralCode ?? '').trim().toUpperCase(),
    };
    const res = await axiosInstance.post<SignupResponse>(`${AUTH_BASE}/signUp`, body);
    return res.data;
  },

  /**
   * Log in with username + password.
   * POST /auth/login
   */
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await axiosInstance.post<LoginResponse>(`${AUTH_BASE}/login`, data);
    return res.data;
  },

  /**
   * Request a password reset link via email.
   * POST /auth/forgot-Password
   */
  forgotPassword: async (email: string): Promise<string> => {
    const res = await axiosInstance.post<string>(
      `${AUTH_BASE}/forgot-Password`,
      { email: email.trim() },
      { responseType: 'text' }
    );
    return typeof res.data === 'string' ? res.data : String(res.data ?? '');
  },

  /**
   * Reset password using the email token.
   * POST /auth/reset-Password
   */
  resetPassword: async (payload: { token: string; newPassword: string }): Promise<string> => {
    const res = await axiosInstance.post<string>(
      `${AUTH_BASE}/reset-Password`,
      {
        token: payload.token.trim(),
        newPassword: payload.newPassword,
      },
      { responseType: 'text' }
    );
    return typeof res.data === 'string' ? res.data : String(res.data ?? '');
  },

  /**
   * Get the current authenticated user's profile (requires Bearer JWT).
   * GET /user/public/profile
   */
  getProfile: async (): Promise<ProfileResponse> => {
    const res = await axiosInstance.get<any>(`${USER_PUBLIC_BASE}/profile`);
    return normalizeProfile(res.data);
  },

  /**
   * Update user profile fields (firstName, lastName, email).
   * PATCH /user/public/update
   */
  updateProfile: async (
    updates: { firstName?: string; lastName?: string; email?: string }
  ): Promise<ProfileResponse> => {
    const res = await axiosInstance.patch<any>(`${USER_PUBLIC_BASE}/update`, updates);
    return normalizeProfile(res.data);
  },

  /**
   * Permanently delete the authenticated user's account.
   * DELETE /user/public/delete
   */
  deleteAccount: async (): Promise<void> => {
    await axiosInstance.delete(`${USER_PUBLIC_BASE}/delete`);
  },

  /**
   * Frontend logout cleanup.
   * No backend request is executed.
   */
  logout: async (): Promise<void> => {
    // Pure frontend logout — state cleanup is handled via useAuthStore
    return Promise.resolve();
  },
};
