'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAvatar } from '@/components/providers/avatar-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { usePlayer } from '@/components/providers/player-provider';
import { authApi } from '@/lib/api';
import AvatarModal from './avatar-model';
import SafeAvatar from '@/components/shared/safe-avatar';

export default function SlayerIdentity() {
  const { user } = useAuth();
  const { avatarUrl, slayerName, updateAvatar, updateSlayerName } = useAvatar();
  const { updatePlayer } = usePlayer();

  const [title, setTitle] = useState('The Eternal');
  const [affiliation, setAffiliation] = useState('The Demon Slayer Corps');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    const nextTitle = user.title || 'The Eternal';
    const nextAffiliation = user.affiliation || 'The Demon Slayer Corps';
    setTitle(nextTitle);
    setAffiliation(nextAffiliation);
    updatePlayer({ title: nextTitle, affiliation: nextAffiliation });
  }, [user?.id, user?.title, user?.affiliation, user, updatePlayer]);

  const handleRevisePassword = async () => {
    if (!currentPassword) {
      toast.error('Enter your current creed first');
      return;
    }
    if (!password) {
      toast.error('Enter a new creed to revise');
      return;
    }
    if (password.length < 6) {
      toast.error('Creed must be at least 6 characters');
      return;
    }

    try {
      await authApi.changePassword(currentPassword, password);
      setCurrentPassword('');
      setPassword('');
      toast.success('Secret seal updated', { description: 'Your new creed has been applied.' });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not update password';
      toast.error(msg);
    }
  };

  return (
    <>
      <section className="glass-panel p-8">
        <h3 className="font-headline-lg text-xl text-primary mb-8 flex items-center gap-3 transition-colors">
          <span className="material-symbols-outlined">badge</span>
          <span className="tracking-widest uppercase text-sm">Slayer Identity</span>
        </h3>
        <div className="flex flex-col md:flex-row gap-8 mb-8">
          <div className="relative group">
            <div className="w-32 h-32 border-2 border-primary/40 bg-surface-container overflow-hidden relative primary-glow transition-all duration-500">
              <SafeAvatar alt="Avatar" className="w-full h-full object-cover" src={avatarUrl} />
              <div
                className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => setShowAvatarModal(true)}
              >
                <span className="font-label-sm text-[10px] text-white uppercase tracking-widest">Change</span>
              </div>
            </div>
          </div>
          <div className="flex-1 space-y-6">
            <div>
              <label className="block font-label-sm text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">
                Breathing Style Master
              </label>
              <input
                className="w-full bg-surface-container-high/50 border-b border-outline-variant py-3 px-0 font-headline-lg text-lg text-white focus:border-primary focus:outline-none transition-all duration-300"
                type="text"
                value={slayerName}
                onChange={(e) => {
                  const name = e.target.value.toUpperCase();
                  updateSlayerName(name);
                  updatePlayer({ slayerName: name });
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-label-sm text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">
                  Slayer Title
                </label>
                <input
                  className="w-full bg-surface-container-high/50 border-b border-outline-variant py-2 px-0 font-body-md text-sm text-on-surface focus:border-primary focus:outline-none transition-all duration-300"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    updatePlayer({ title: e.target.value });
                  }}
                  placeholder="e.g. The Eternal"
                />
              </div>
              <div>
                <label className="block font-label-sm text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">
                  Affiliation
                </label>
                <input
                  className="w-full bg-surface-container-high/50 border-b border-outline-variant py-2 px-0 font-body-md text-sm text-on-surface focus:border-primary focus:outline-none transition-all duration-300"
                  type="text"
                  value={affiliation}
                  onChange={(e) => {
                    setAffiliation(e.target.value);
                    updatePlayer({ affiliation: e.target.value });
                  }}
                  placeholder="e.g. Demon Slayer Corps"
                />
              </div>
            </div>
            {user?.email && (
              <div>
                <label className="block font-label-sm text-[10px] text-on-surface-variant mb-2 uppercase tracking-widest">
                  Linked Email
                </label>
                <p className="font-body-md text-sm text-on-surface-variant">{user.email}</p>
              </div>
            )}
          </div>
        </div>
        <div className="pt-8 border-t border-outline-variant/20 space-y-4">
          <label className="block font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">
            Secret Seal
          </label>
          <input
            className="w-full bg-surface-container-high/50 border-b border-outline-variant py-3 px-4 font-label-sm text-sm text-on-surface focus:border-primary focus:outline-none transition-all duration-300"
            placeholder="Current passcode…"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
          <div className="flex gap-4">
            <input
              className="flex-1 bg-surface-container-high/50 border-b border-outline-variant py-3 px-4 font-label-sm text-sm text-on-surface focus:border-primary focus:outline-none transition-all duration-300"
              placeholder="New passcode…"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={handleRevisePassword}
              className="px-6 py-2 border border-primary/40 text-primary font-label-sm text-[10px] tracking-widest uppercase hover:bg-primary/10 transition-all active:scale-95"
            >
              Revise
            </button>
          </div>
        </div>
      </section>
      <AvatarModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onSelectAvatar={updateAvatar}
      />
    </>
  );
}
