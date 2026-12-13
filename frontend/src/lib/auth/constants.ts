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

export function getLoginUrl(redirectPath?: string | null): string {
  if (redirectPath && redirectPath !== '/' && !isGuestOnlyPath(redirectPath)) {
    return `${LOGIN_PATH}?redirect=${encodeURIComponent(redirectPath)}`;
  }
  return LOGIN_PATH;
}
