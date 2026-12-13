'use client';

import { useTheme } from '@/components/shared/theme-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { usePlayer } from '@/components/providers/player-provider';

export default function AccountSession() {
  const { user, logout } = useAuth();
  const { player } = usePlayer();
  const { theme } = useTheme();

  if (!user) return null;

  return (
    <section className="glass-panel p-8 border-l-4 border-primary relative overflow-hidden">
      <div className="scanline" />
      <h3 className="font-headline-lg text-xl text-primary mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined">shield_person</span>
        <span className="tracking-widest uppercase text-sm">Active Session</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div>
          <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">
            Scroll Identity
          </p>
          <p className="font-body-md text-sm text-on-surface break-all">{user.email || 'Linked slayer account'}</p>
        </div>
        <div>
          <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">
            Corps Rank
          </p>
          <p className="font-headline-lg text-lg text-white">
            {player.rank} <span className="text-primary text-sm">Lv.{player.level}</span>
          </p>
        </div>
        <div>
          <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">
            Breathing Style
          </p>
          <p className="font-label-sm text-[11px] uppercase tracking-widest text-primary">
            {theme} breathing
          </p>
        </div>
        <div>
          <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">
            Session
          </p>
          <p className="font-label-sm text-[11px] uppercase tracking-widest text-green-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Linked
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={logout}
        className="w-full sm:w-auto px-10 py-4 border-2 font-headline-lg text-sm tracking-[0.2em] uppercase transition-all active:scale-95 hover:brightness-110"
        style={{
          borderColor: 'var(--primary-color)',
          color: 'var(--primary-color)',
          boxShadow: '0 0 20px var(--accent-glow, rgba(255,77,77,0.15))',
        }}
      >
        <span className="inline-flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">logout</span>
          End Session
        </span>
      </button>
      <p className="font-label-sm text-[9px] text-on-surface-variant/60 uppercase tracking-widest mt-4">
        Clears your access tokens and returns to the login gate.
      </p>
    </section>
  );
}
