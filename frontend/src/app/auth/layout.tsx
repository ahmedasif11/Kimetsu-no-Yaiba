'use client';

import GuestGuard from '@/components/auth/guest-guard';
import { ThemeProvider } from '@/components/shared/theme-provider';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <GuestGuard>{children}</GuestGuard>
    </ThemeProvider>
  );
}
