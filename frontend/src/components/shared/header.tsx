'use client';

import { useState } from 'react';
import { useAvatar } from '@/components/providers/avatar-provider';
import { usePlayer } from '@/components/providers/player-provider';
import { useSidebarState } from '@/components/providers/sidebar-state';
import NotificationsCenter from '@/components/shared/notification-center';
import SafeAvatar from '@/components/shared/safe-avatar';

export default function Header() {
  const { avatarUrl } = useAvatar();
  const { player } = usePlayer();
  const { toggle } = useSidebarState();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleNotificationsOpen = () => {
    setShowNotifications(true);
    setUnreadCount(0);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface-dim/80 backdrop-blur-3xl border-b border-outline-variant/20 flex justify-between items-center w-full px-4 md:px-margin-desktop transition-colors duration-500 h-16 md:h-20">
        <div className="flex items-center gap-3 md:gap-4">
          {/* Hamburger — mobile only */}
          <button
            onClick={toggle}
            className="md:hidden w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>

          <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/20 rounded-full border border-primary/40 flex items-center justify-center shadow-primary/20 shadow-inner">
            <span className="material-symbols-outlined text-primary text-[18px] md:text-[24px]">shield_person</span>
          </div>
          <div className="hidden sm:block">
            <h2 className="font-headline-lg text-[14px] md:text-[18px] text-primary tracking-widest uppercase">COMMAND_CENTER.SYS</h2>
            <p className="font-label-sm text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest">Operational Region: Sagiri Mountain</p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Notifications */}
          <button
            type="button"
            onClick={handleNotificationsOpen}
            aria-label="Open slayer communications"
            aria-expanded={showNotifications}
            className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center text-on-surface-variant hover:text-primary transition-all relative"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-3.5 h-3.5 md:w-4 md:h-4 bg-primary rounded-full flex items-center justify-center text-on-primary text-[7px] md:text-[8px] font-bold animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <div className="hidden sm:block h-8 w-px bg-outline-variant/30" />

          {/* Avatar & Rank */}
          <div className="flex items-center gap-2 md:gap-3">
            <span className="hidden sm:block font-label-sm text-secondary tracking-widest uppercase text-[10px] md:text-[12px]">
              Rank: {player.rank}
            </span>
            <SafeAvatar
              alt="Mini Profile"
              className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-primary/50 object-cover"
              src={avatarUrl}
            />
          </div>
        </div>
      </header>

      <NotificationsCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
}
