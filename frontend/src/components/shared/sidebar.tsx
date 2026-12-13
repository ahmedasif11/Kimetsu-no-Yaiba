'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAvatar } from '@/components/providers/avatar-provider';
import SafeAvatar from '@/components/shared/safe-avatar';
import { usePlayer } from '@/components/providers/player-provider';
import { useSidebarState } from '@/components/providers/sidebar-state';
import { levelProgressPercent } from '@/lib/progression';

const navItems = [
  { name: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
  { name: 'Dojo', icon: 'fitness_center', href: '/dojo' },
  { name: 'Battle', icon: 'swords', href: '/battle' },
  { name: 'Leaderboard', icon: 'leaderboard', href: '/leaderboard' },
  { name: 'Settings', icon: 'settings', href: '/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { avatarUrl, slayerName } = useAvatar();
  const { player } = usePlayer();
  const { isOpen, close } = useSidebarState();

  const xpPct = levelProgressPercent(player.xpInLevel, player.xpToNextLevel);

  return (
    <nav
      className={`h-screen w-64 fixed left-0 top-0 border-r border-outline-variant/30 bg-surface-container-lowest/60 backdrop-blur-3xl flex flex-col py-base z-50 transition-all duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      {/* Logo + close button row */}
      <div className="px-6 py-8 mb-2 flex items-start justify-between">
        <h1 className="font-display-xl text-[24px] tracking-[0.2em] text-primary uppercase leading-tight">
          KIMETSU<br />NO<br />GAKUSHA
        </h1>
        <button
          onClick={close}
          className="md:hidden text-on-surface-variant hover:text-primary transition-colors mt-1"
          aria-label="Close menu"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      {/* Character card */}
      <div className="px-4 mb-6">
        <div className="relative rounded-xl overflow-hidden border border-primary/20 bg-gradient-to-b from-surface-container-high/60 to-surface-container-lowest/80 backdrop-blur-xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="flex items-center gap-3 px-4 pt-4 pb-3">
            <div className="relative flex-shrink-0">
              <SafeAvatar
                alt="Profile Avatar"
                className="w-12 h-12 rounded-lg border border-primary/30 object-cover shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
                src={avatarUrl}
              />
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-primary text-on-primary flex items-center justify-center rounded-full text-[9px] font-black border-2 border-surface-container-lowest shadow-[0_0_10px_var(--glow-color)]">
                {player.level}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-headline-lg text-[12px] text-white tracking-widest uppercase truncate leading-tight">
                {slayerName}
              </p>
              <p className="font-label-sm text-[9px] text-secondary tracking-widest uppercase mt-0.5">
                {player.rank}
              </p>
            </div>
          </div>

          <div className="mx-4 h-px bg-gradient-to-r from-transparent via-outline-variant/40 to-transparent" />

          <div className="px-4 pt-3 pb-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-primary text-[12px] leading-none">bolt</span>
                <span className="font-label-sm text-[8px] text-primary/70 uppercase tracking-[0.18em]">XP</span>
              </div>
              <div className="flex items-baseline gap-0.5">
                <span className="font-headline-lg text-[13px] text-primary tabular-nums">
                  {player.xpInLevel.toLocaleString()}
                </span>
                <span className="font-label-sm text-[8px] text-on-surface-variant/60">
                  /{player.xpToNextLevel > 0 ? player.xpToNextLevel.toLocaleString() : 'MAX'}
                </span>
              </div>
            </div>

            <div className="relative h-2.5 w-full rounded-sm overflow-hidden bg-black/40 border border-outline-variant/20">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary/80 to-primary transition-all duration-700 rounded-sm"
                style={{ width: `${xpPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-transparent to-white/10 transition-all duration-700 rounded-sm"
                style={{ width: `${xpPct}%` }}
              />
              <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,rgba(255,255,255,0.03)_8px,rgba(255,255,255,0.03)_9px)]" />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_5px_var(--glow-color)]" />
                <span className="font-label-sm text-[8px] text-primary uppercase tracking-widest">
                  Level {player.level}
                </span>
              </div>
              <span className="font-label-sm text-[8px] text-on-surface-variant/50 uppercase tracking-wider">
                {xpPct}% complete
              </span>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-primary/20 rounded-br-xl" />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar px-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && !!pathname?.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                isActive
                  ? 'text-primary font-bold bg-primary/10 border border-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  : 'text-on-surface-variant hover:bg-primary/5 hover:text-primary border border-transparent'
              }`}
            >
              <span className={`material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform ${isActive ? 'text-primary' : ''}`}>
                {item.icon}
              </span>
              <span className="tracking-widest uppercase text-[11px]">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1 h-4 bg-primary rounded-full shadow-[0_0_6px_var(--glow-color)]" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Summon Blade */}
      <div className="px-4 py-6 mt-auto">
        <button
          onClick={() => { router.push('/battle'); close(); }}
          className="w-full bg-primary text-on-primary py-3.5 font-headline-lg text-[13px] uppercase tracking-[0.2em] shimmer-btn relative overflow-hidden transition-all active:scale-95 outer-glow hover:brightness-110 rounded-lg"
        >
          Summon Blade
        </button>
      </div>
    </nav>
  );
}
