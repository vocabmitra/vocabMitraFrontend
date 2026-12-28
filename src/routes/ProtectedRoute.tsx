import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { AUTH_TOKEN_KEY } from '../utils/constants';
import { isNonEmptyToken, isTokenExpired } from '../utils/jwt';
import { isAdminRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ProtectedRoute — redirects to /auth if the user is not authenticated.
 * Stores the intended destination in location state so we can redirect back after login.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const storeToken = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();

  const token = storeToken || localStorage.getItem(AUTH_TOKEN_KEY);
  const hasValidToken = isNonEmptyToken(token);
  const expired = hasValidToken && isTokenExpired(token);

  useEffect(() => {
    if (expired) {
      logout();
    }
  }, [expired, logout]);

  const isLoggedIn = hasValidToken && !expired && (isAuthenticated || Boolean(user));

  if (!isLoggedIn) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Redirect Admin users away from user profile routes to /admin (if on /profile routes)
  if (isAdminRole(user?.role) && location.pathname.startsWith('/profile')) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
