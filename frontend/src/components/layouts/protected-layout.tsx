'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/shared/sidebar';
import Header from '@/components/shared/header';
import ParticleCanvas from '@/components/dashboard/particles-canvas';
import { ThemeProvider, useTheme } from '@/components/shared/theme-provider';
import { AvatarProvider } from '@/components/providers/avatar-provider';
import { PlayerProvider, usePlayer } from '@/components/providers/player-provider';
import { SidebarStateProvider, useSidebarState } from '@/components/providers/sidebar-state';
import { useAuth } from '@/components/providers/auth-provider';

function ThemePlayerSync() {
  const { theme } = useTheme();
  const { player, updatePlayer } = usePlayer();

  useEffect(() => {
    if (player.breathingStyle !== theme) {
      updatePlayer({ breathingStyle: theme as 'flame' | 'water' | 'sun' });
    }
  }, [theme]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const current = window.location.pathname;
      router.push(`/auth/login${current !== '/' ? `?redirect=${encodeURIComponent(current)}` : ''}`);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-label-sm text-[11px] uppercase tracking-widest text-on-surface-variant animate-pulse">
            Verifying Spirit…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { isOpen, close } = useSidebarState();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 opacity-20 grayscale brightness-50"
          style={{
            backgroundImage: `url('https://lh3.googleusercontent.com/aida/ADBb0uiHXkDA7iKkKGM4EMuHIfHOvklApeTDCwqXzoHPSidDnt0BQi6AVgg7v_aCmpEfz2BGDut4zfRGce6TgKKyJV8x6eHaWTc0lTrQ1wPIKDX-eavwhSbS6G5zSzKtZjUeEo7MRl5a79RiNnVRFsC9KHqS6c-TwO_sCIbrTkNmYJjeUZOH8Yjkf2YoS6skeEabgd_11llCecXY6lYvzFmeQxVsMy54c9ixBsR9f11ZCe0kybY4cJolc08nevz0')`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black/80" />
      </div>
      <div className="fixed inset-0 z-0 asanoha-pattern opacity-30 pointer-events-none" />

      <ParticleCanvas />

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={close}
        />
      )}

      <Sidebar />

      <main className="md:ml-64 min-h-screen flex flex-col relative z-10 transition-all duration-300">
        <Header />
        <div className="flex-1 p-4 md:p-8 relative overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ThemeProvider>
        <AvatarProvider>
          <PlayerProvider>
            <SidebarStateProvider>
              <ThemePlayerSync />
              <LayoutContent>{children}</LayoutContent>
            </SidebarStateProvider>
          </PlayerProvider>
        </AvatarProvider>
      </ThemeProvider>
    </AuthGuard>
  );
}
