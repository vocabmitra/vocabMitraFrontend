import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, ProfileResponse, RoleType } from '../types';
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from '../utils/constants';

interface AuthStore {
  user: AuthUser | null;
  profile: ProfileResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  subscriptionEndDate: string | null;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  setProfile: (profile: ProfileResponse) => void;
  upgradeSubscription: (payload: {
    jwt?: string;
    role?: RoleType;
    subscriptionEndDate?: string | null;
  }) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      token: null,
      isAuthenticated: false,
      subscriptionEndDate: null,

      login: (user, token) => {
        if (token && token !== 'undefined' && token !== 'null') {
          localStorage.setItem(AUTH_TOKEN_KEY, token);
        } else {
          localStorage.removeItem(AUTH_TOKEN_KEY);
        }
        if (user) {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        } else {
          localStorage.removeItem(AUTH_USER_KEY);
        }
        set({
          user,
          token,
          isAuthenticated: Boolean(token),
          subscriptionEndDate: user?.subscriptionEndDate ?? null,
        });
      },

      setProfile: (profile) => {
        set((state) => ({
          profile,
          user: state.user
            ? {
                ...state.user,
                firstName: profile.firstName || state.user.firstName,
                lastName: profile.lastName || state.user.lastName,
                username: profile.username || state.user.username,
                email: profile.email || state.user.email,
              }
            : state.user,
        }));
      },

      upgradeSubscription: ({ jwt, role, subscriptionEndDate }) => {
        const state = get();
        const nextToken = jwt && jwt.trim() !== '' ? jwt.trim() : state.token;
        const nextRole: RoleType = role || 'SUBSCRIBED_USER';
        const nextEndDate = subscriptionEndDate ?? state.subscriptionEndDate ?? null;

        if (nextToken && nextToken !== 'undefined' && nextToken !== 'null') {
          localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        }

        const nextUser: AuthUser | null = state.user
          ? {
              ...state.user,
              role: nextRole,
              subscriptionEndDate: nextEndDate,
            }
          : null;

        if (nextUser) {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
        }

        set({
          token: nextToken,
          user: nextUser,
          subscriptionEndDate: nextEndDate,
          isAuthenticated: Boolean(nextToken),
        });
      },

      logout: () => {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        localStorage.removeItem('vv-auth-token');
        localStorage.removeItem('vv-auth-user');
        set({
          user: null,
          profile: null,
          token: null,
          isAuthenticated: false,
          subscriptionEndDate: null,
        });
      },
    }),
    {
      name: 'vv-auth',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        subscriptionEndDate: state.subscriptionEndDate,
      }),
    }
  )
);
