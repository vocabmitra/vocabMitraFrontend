import axios from 'axios';
import { API_BASE_URL, AUTH_TOKEN_KEY, AUTH_USER_KEY, API_TIMEOUT } from '../utils/constants';
import { useAuthStore } from '../store/useAuthStore';
import { isNonEmptyToken } from '../utils/jwt';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_TIMEOUT,
});

// Request interceptor — attach Bearer token if present
axiosInstance.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isTrulyPublicEndpoint =
      url.includes('/auth/') ||
      url.includes('/vocabs/public/') ||
      url.includes('/subscription/public');

    if (isTrulyPublicEndpoint) {
      return config;
    }

    let token: string | null = localStorage.getItem(AUTH_TOKEN_KEY);

    if (!isNonEmptyToken(token)) {
      try {
        const storeToken = useAuthStore.getState()?.token;
        if (isNonEmptyToken(storeToken)) token = storeToken;
      } catch { /* ignore */ }
    }

    if (!isNonEmptyToken(token)) {
      try {
        const persisted = localStorage.getItem('vv-auth');
        if (persisted) {
          const parsed = JSON.parse(persisted);
          if (isNonEmptyToken(parsed?.state?.token)) token = parsed.state.token;
        }
      } catch { /* ignore */ }
    }

    if (isNonEmptyToken(token)) {
      const rawJwt = token.trim().replace(/^Bearer\s+/i, '');
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${rawJwt}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle authentication expiry & global error flows
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';

    // Check if the 403 response is specifically a token expired/invalid message from mock/temp backends
    const errorData = error.response?.data;
    const errorMessage = typeof errorData === 'string'
      ? errorData
      : (errorData?.error || errorData?.message || '');
    const isTokenExpiredOn403 = status === 403 && typeof errorMessage === 'string' &&
      (errorMessage.toLowerCase().includes('token is invalid or expired') ||
       errorMessage.toLowerCase().includes('jwt expired') ||
       errorMessage.toLowerCase().includes('token expired'));

    const isAuthRequest = requestUrl.includes('/auth/');

    // 401 Unauthorized OR 403 token expiration: clean up auth state and redirect to /auth
    if ((status === 401 || isTokenExpiredOn403) && !isAuthRequest) {
      try {
        useAuthStore.getState().logout();
      } catch {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }

      if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
        window.location.href = '/auth';
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
