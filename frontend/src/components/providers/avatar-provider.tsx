'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { DEFAULT_PLAYER } from '@/lib/types/player';
import { resolveImageSrc } from '@/lib/constants/assets';
import { useHydrated } from '@/hooks/use-hydrated';

interface AvatarContextType {
  avatarUrl: string;
  slayerName: string;
  updateAvatar: (url: string) => void;
  updateSlayerName: (name: string) => void;
}

const AvatarContext = createContext<AvatarContextType | undefined>(undefined);

export function AvatarProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const hydrated = useHydrated();
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_PLAYER.avatarUrl);
  const [slayerName, setSlayerName] = useState(DEFAULT_PLAYER.slayerName);

  useEffect(() => {
    if (!hydrated) return;

    if (user) {
      setAvatarUrl(resolveImageSrc(user.avatarUrl));
      if (user.slayerName) setSlayerName(user.slayerName);
      return;
    }

    const savedAvatar = localStorage.getItem('slayer-avatar');
    const savedName = localStorage.getItem('slayer-name');
    if (savedAvatar) setAvatarUrl(resolveImageSrc(savedAvatar));
    if (savedName) setSlayerName(savedName);
  }, [hydrated, user?.id, user?.avatarUrl, user?.slayerName, user]);

  const updateAvatar = (url: string) => {
    const resolved = resolveImageSrc(url);
    setAvatarUrl(resolved);
    localStorage.setItem('slayer-avatar', resolved);
  };

  const updateSlayerName = (name: string) => {
    setSlayerName(name);
    localStorage.setItem('slayer-name', name);
  };

  return (
    <AvatarContext.Provider value={{ avatarUrl, slayerName, updateAvatar, updateSlayerName }}>
      {children}
    </AvatarContext.Provider>
  );
}

export function useAvatar() {
  const context = useContext(AvatarContext);
  if (!context) throw new Error('useAvatar must be used within AvatarProvider');
  return context;
}
