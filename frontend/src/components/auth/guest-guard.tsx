'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { DEFAULT_AUTH_REDIRECT } from '@/lib/auth/constants';
import AuthLoadingScreen from './auth-loading-screen';

/**
 * Blocks guest-only routes (/, /auth/*) when the user is logged in.
 */
export default function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(DEFAULT_AUTH_REDIRECT);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <AuthLoadingScreen message="Checking session…" />;
  }

  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
