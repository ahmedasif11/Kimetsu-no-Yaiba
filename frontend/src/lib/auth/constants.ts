/** Routes only accessible when logged out */
export const GUEST_ONLY_PREFIXES = ['/', '/auth'];

/** Default destination after login / signup */
export const DEFAULT_AUTH_REDIRECT = '/dashboard';

export const LOGIN_PATH = '/auth/login';

export function isGuestOnlyPath(pathname: string): boolean {
  if (pathname === '/') return true;
  return pathname === '/auth' || pathname.startsWith('/auth/');
}

export function isProtectedPath(pathname: string): boolean {
  if (isGuestOnlyPath(pathname)) return false;
  return true;
}

/** Only same-app paths. Blocks protocol-relative and external redirects. */
export function safeRedirectPath(value?: string | null, fallback = DEFAULT_AUTH_REDIRECT): string {
  if (!value) return fallback;
  let path = value.trim();
  try {
    path = decodeURIComponent(path);
  } catch {
    return fallback;
  }
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.includes('\\') ||
    path.includes('://') ||
    path.includes('\0')
  ) {
    return fallback;
  }
  return path;
}

export function getLoginUrl(redirectPath?: string | null): string {
  const safe = safeRedirectPath(redirectPath, '');
  if (safe && safe !== '/' && !isGuestOnlyPath(safe)) {
    return `${LOGIN_PATH}?redirect=${encodeURIComponent(safe)}`;
  }
  return LOGIN_PATH;
}
