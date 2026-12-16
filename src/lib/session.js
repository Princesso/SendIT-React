/*
 * Session storage for the JWT returned by POST /auth/login.
 *
 * Trade-off: the Send-IT API returns the token in the response body (not an httpOnly cookie),
 * so the browser has to keep it somewhere script-readable. We use sessionStorage rather than
 * localStorage so the token is scoped to one tab and cleared when it closes, and we drop it as
 * soon as it expires. The real fix is for the API to issue an httpOnly, Secure, SameSite cookie;
 * until then, avoiding XSS sinks (no dangerouslySetInnerHTML, strict CSP) is what protects it.
 *
 * The decoded claims are used for UI only (name, admin menu). The API re-checks every request.
 */
const STORAGE_KEY = 'sendit.session';
const CLOCK_SKEW_MS = 30_000;

export function decodeToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes));
    return claims && typeof claims === 'object' ? claims : null;
  } catch {
    return null;
  }
}

export function isExpired(claims, now = Date.now()) {
  if (!claims) return true;
  if (typeof claims.exp !== 'number') return false;
  return claims.exp * 1000 <= now + CLOCK_SKEW_MS;
}

export function userFromClaims(claims) {
  return {
    id: claims.userId ?? claims.id ?? null,
    email: claims.email ?? '',
    name: claims.username ?? claims.firstname ?? '',
    isAdmin: claims.isAdmin === true || claims.isAdmin === 'true',
    expiresAt: typeof claims.exp === 'number' ? claims.exp * 1000 : null,
  };
}

function storage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function clearSession() {
  storage()?.removeItem(STORAGE_KEY);
}

/** Validate and persist a token. Returns { token, user } or null if the token is unusable. */
export function saveSession(token) {
  const claims = decodeToken(token);
  if (!claims || isExpired(claims)) return null;
  storage()?.setItem(STORAGE_KEY, token);
  return { token, user: userFromClaims(claims) };
}

/** Restore a still-valid session, discarding anything malformed or expired. */
export function loadSession() {
  const token = storage()?.getItem(STORAGE_KEY);
  if (!token) return null;
  const claims = decodeToken(token);
  if (!claims || isExpired(claims)) {
    clearSession();
    return null;
  }
  return { token, user: userFromClaims(claims) };
}
