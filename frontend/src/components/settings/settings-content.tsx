'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import AuraManifest from './aura-manifest';
import ProfileBanner from './profile-banner';
import SlayerIdentity from './slayer-identity';
import AuditorySynthesis from './auditory-synthesis';
import AccountSession from './account-session';
import { useAuth } from '@/components/providers/auth-provider';
import { usePlayer } from '@/components/providers/player-provider';
import { useAvatar } from '@/components/providers/avatar-provider';
import { useTheme } from '@/components/shared/theme-provider';
import { userApi } from '@/lib/api';
import { SLAYER_RANKS } from '@/lib/types/player';

export default function SettingsContent() {
  const { user, updateUser, refreshUser } = useAuth();
  const { player, updatePlayer } = usePlayer();
  const { avatarUrl, slayerName } = useAvatar();
  const { theme, setTheme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!user) {
      toast.error('You must be logged in to save settings');
      return;
    }

    setIsSaving(true);
    try {
      const res = await userApi.updateProfile({
        slayerName: slayerName.trim(),
        title: player.title,
        affiliation: player.affiliation,
        breathingStyle: theme,
        avatarUrl: avatarUrl || undefined,
        bannerUrl: player.bannerUrl || undefined,
      });

      const updated = res.data.data;
      updateUser(updated);
      updatePlayer({
        slayerName: updated.slayerName,
        title: updated.title ?? player.title,
        affiliation: updated.affiliation ?? player.affiliation,
        breathingStyle: updated.breathingStyle as 'flame' | 'water' | 'sun',
        avatarUrl: updated.avatarUrl ?? avatarUrl,
        bannerUrl: updated.bannerUrl ?? player.bannerUrl,
        rank: updated.rank,
        rankNumeric: SLAYER_RANKS[updated.level]?.rankNumeric ?? player.rankNumeric,
      });
      setTheme(updated.breathingStyle as 'flame' | 'water' | 'sun');
      await refreshUser();

      toast.success('Configuration sealed', {
        description: 'Your slayer profile has been synced with the server.',
        duration: 3000,
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not save profile';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-gutter pb-24">
      <AccountSession />

      <div className="grid grid-cols-12 gap-gutter">
        <div className="col-span-12 lg:col-span-5 space-y-gutter">
          <AuraManifest />
          <ProfileBanner />
        </div>
        <div className="col-span-12 lg:col-span-7 space-y-gutter">
          <SlayerIdentity />
          <AuditorySynthesis />
        </div>
      </div>

      <div className="flex justify-end gap-4 mt-8">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-12 py-4 bg-primary text-on-primary font-headline-lg text-[13px] tracking-[0.2em] uppercase shimmer-btn relative overflow-hidden transition-all active:scale-95 primary-glow duration-500 hover:brightness-110 disabled:opacity-60"
        >
          {isSaving ? 'Sealing…' : 'Seal Configuration'}
        </button>
      </div>
    </div>
  );
}
