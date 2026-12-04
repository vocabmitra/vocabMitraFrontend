import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { AUTH_TOKEN_KEY } from '../utils/constants';
import { isNonEmptyToken, isTokenExpired, getJwtRole } from '../utils/jwt';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * AdminRoute — protects /admin page and routes.
 * Only permits access if the user has a non-expired JWT whose signed claims carry the ADMIN role.
 * Fails closed if the token is missing, malformed, expired, or lacks an ADMIN claim.
 */
export function AdminRoute({ children }: AdminRouteProps) {
  const storeToken = useAuthStore((s) => s.token);
  const token = storeToken || localStorage.getItem(AUTH_TOKEN_KEY);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();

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

  // Strictly require ADMIN role inside the JWT payload (never fall back to mutable localStorage role)
  const tokenRole = getJwtRole(token);
  const tokenRoleUpper = tokenRole ? tokenRole.toUpperCase() : '';
  const isAdmin = tokenRoleUpper === 'ADMIN' || tokenRoleUpper === 'ROLE_ADMIN';

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
