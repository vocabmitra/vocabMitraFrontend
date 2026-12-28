import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { AUTH_TOKEN_KEY } from '../utils/constants';
import { isNonEmptyToken, isTokenExpired } from '../utils/jwt';

/**
 * useAuthGate — exact pattern from spec Section 6.
 *
 * Returns a `requireAuth` function that:
 * - Runs the action immediately if the user has a valid, non-expired session
 * - Clears expired sessions and redirects to /auth with `state={{ from: location }}` if not
 *
 * Rule: browsing is always public.
 * Only bookmark and mark-as-learned go through requireAuth.
 */
export function useAuthGate() {
  const navigate = useNavigate();
  const location = useLocation();

  return function requireAuth(action: () => void) {
    const authState = useAuthStore.getState();
    const token = authState.token || localStorage.getItem(AUTH_TOKEN_KEY);
    const hasValidToken = isNonEmptyToken(token);

    if (hasValidToken && isTokenExpired(token)) {
      authState.logout();
      navigate('/auth', { state: { from: location } });
      return;
    }

    const isLoggedIn = hasValidToken && (authState.isAuthenticated || Boolean(authState.user));

    if (isLoggedIn) {
      action();
    } else {
      navigate('/auth', { state: { from: location } });
    }
  };
}
