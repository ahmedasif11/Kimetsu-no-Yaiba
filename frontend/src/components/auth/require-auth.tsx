'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { getLoginUrl } from '@/lib/auth/constants';
import AuthLoadingScreen from './auth-loading-screen';

/**
 * Blocks protected routes when the user is not logged in.
 */
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(getLoginUrl(pathname));
    }
  }, [isAuthenticated, isLoading, router, pathname]);

  if (isLoading) {
    return <AuthLoadingScreen message="Authenticating…" />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
