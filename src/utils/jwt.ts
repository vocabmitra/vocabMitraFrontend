/**
 * JWT client-side utility functions.
 * Safely parses and validates JWT payloads without external dependencies.
 */

export interface JwtPayload {
  id?: number | string;
  sub?: string;
  username?: string;
  email?: string;
  role?: string;
  roles?: string[] | string;
  authorities?: string[] | string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

/**
 * Check if a token string is syntactically non-empty and not a sentinel string.
 */
export function isNonEmptyToken(token: string | null | undefined): token is string {
  return Boolean(
    token &&
      typeof token === 'string' &&
      token.trim() !== '' &&
      token !== 'null' &&
      token !== 'undefined'
  );
}

/**
 * Safely parse a JWT payload without external libraries.
 * Returns null if token is malformed, not a 3-segment JWT, or contains invalid JSON.
 */
export function parseJwt<T = JwtPayload>(token: string | null | undefined): T | null {
  if (!isNonEmptyToken(token)) return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as T;
  } catch {
    return null;
  }
}

/**
 * Check if a JWT is expired or malformed.
 * Fails closed (returns true) if the token is missing or cannot be parsed as a valid JWT.
 */
export function isTokenExpired(token: string | null | undefined): boolean {
  if (!isNonEmptyToken(token)) return true;
  const payload = parseJwt(token);
  if (!payload) return true;
  if (typeof payload.exp !== 'number') return false;
  // Include a 5-second buffer to prevent race conditions near expiry
  return payload.exp * 1000 <= Date.now() + 5000;
}

/**
 * Extract role from JWT claims if present.
 * Inspects 'role', 'roles', and 'authorities' claims.
 */
export function getJwtRole(token: string | null | undefined): string | null {
  if (!isNonEmptyToken(token)) return null;
  const payload = parseJwt(token);
  if (!payload) return null;

  if (typeof payload.role === 'string' && payload.role.trim() !== '') {
    return payload.role.trim();
  }
  if (Array.isArray(payload.roles) && payload.roles.length > 0) {
    return String(payload.roles[0]).trim();
  }
  if (typeof payload.roles === 'string' && payload.roles.trim() !== '') {
    return payload.roles.trim();
  }
  if (Array.isArray(payload.authorities) && payload.authorities.length > 0) {
    return String(payload.authorities[0]).trim();
  }
  if (typeof payload.authorities === 'string' && payload.authorities.trim() !== '') {
    return payload.authorities.trim();
  }

  return null;
}
