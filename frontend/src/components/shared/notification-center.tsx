'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { AppNotification } from '@/lib/types/notifications';

export default function NotificationsCenter({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const clearAll = () => {
    setNotifications([]);
    toast.success('All notifications cleared');
  };

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const accept = (id: string, title: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success(`Mission accepted: ${title}`);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed right-0 top-0 h-screen w-full max-w-[420px] bg-surface-container-lowest/95 backdrop-blur-3xl z-[100] border-l border-outline-variant/30 transform transition-transform duration-500 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-label="Slayer communications"
      >
        <div className="p-6 md:p-8 h-full flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center mb-8 pb-6 border-b border-outline-variant/20">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/10 flex items-center justify-center rounded border border-primary/30">
                <span className="material-symbols-outlined text-primary">mail</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-[18px] text-primary tracking-[0.2em] uppercase">SLAYER_COMMS</h3>
                <p className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
                  {notifications.filter(n => !n.read).length} unread
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close communications" className="text-on-surface-variant hover:text-white transition-colors p-1">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Notification list */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center h-full">
                <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center backdrop-blur-3xl border border-primary/20 mb-6">
                  <span className="material-symbols-outlined text-primary text-5xl animate-pulse">cloud_done</span>
                </div>
                <h4 className="font-headline-lg text-[20px] text-primary mb-2 tracking-[0.3em] uppercase">SERENE MIST</h4>
                <p className="font-body-md text-on-surface-variant max-w-[240px] tracking-widest text-sm">
                  The Kasugai crows are silent.
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-5 relative overflow-hidden group transition-all ${
                    notif.type === 'critical'
                      ? 'bg-primary/10 border border-primary/40 hover:bg-primary/20 primary-glow'
                      : notif.type === 'commendation'
                      ? 'bg-secondary/10 border border-secondary/40 hover:bg-secondary/20'
                      : 'bg-surface-container-high/40 border border-outline-variant/30 hover:bg-surface-container-high/60'
                  } ${notif.read ? 'opacity-60' : ''}`}
                >
                  {/* Color bar */}
                  <div
                    className={`absolute left-0 top-0 h-full w-1.5 ${
                      notif.type === 'critical' ? 'bg-primary' : notif.type === 'commendation' ? 'bg-secondary' : 'bg-outline-variant'
                    }`}
                  />

                  <div className="pl-1">
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`font-label-sm text-[10px] tracking-widest uppercase ${
                          notif.type === 'critical' ? 'text-primary' : notif.type === 'commendation' ? 'text-secondary' : 'text-on-surface-variant'
                        }`}
                      >
                        {notif.type === 'critical' ? 'CRITICAL ALERT' : notif.type === 'commendation' ? 'COMMENDATION' : 'INTEL'}
                      </span>
                      <span className="font-label-sm text-on-surface-variant text-[9px] tracking-widest">{notif.timeAgo}</span>
                    </div>

                    {notif.type === 'commendation' && (
                      <div className="flex gap-3 mb-3 items-center">
                        <div className="w-10 h-10 bg-secondary/20 rounded border border-secondary/40 flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-secondary text-xl">military_tech</span>
                        </div>
                        <div>
                          <h4 className="font-headline-lg text-[14px] text-white tracking-widest uppercase">{notif.title}</h4>
                          <p className="font-body-md text-[11px] text-on-surface-variant leading-relaxed">{notif.message}</p>
                        </div>
                      </div>
                    )}

                    {notif.type !== 'commendation' && (
                      <>
                        <h4 className="font-headline-lg text-[14px] text-white mb-1 tracking-widest uppercase">{notif.title}</h4>
                        <p className="font-body-md text-[11px] text-on-surface-variant leading-relaxed">{notif.message}</p>
                      </>
                    )}

                    {notif.type === 'critical' && (
                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => accept(notif.id, notif.title)}
                          className="px-4 py-1.5 bg-primary text-on-primary font-label-sm text-[10px] uppercase tracking-[0.2em] hover:brightness-110 active:scale-95 transition-all"
                        >
                          ACCEPT
                        </button>
                        <button
                          onClick={() => dismiss(notif.id)}
                          className="px-4 py-1.5 border border-primary/40 text-primary font-label-sm text-[10px] uppercase tracking-[0.2em] hover:bg-primary/10 active:scale-95 transition-all"
                        >
                          DISMISS
                        </button>
                      </div>
                    )}

                    {notif.type !== 'critical' && (
                      <button
                        onClick={() => dismiss(notif.id)}
                        className="mt-3 text-on-surface-variant font-label-sm text-[9px] uppercase tracking-widest hover:text-primary transition-colors"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="mt-auto pt-6 flex items-center justify-between border-t border-outline-variant/20">
              <button
                onClick={clearAll}
                className="text-on-surface-variant font-label-sm hover:text-primary transition-colors uppercase text-[10px] tracking-[0.3em]"
              >
                Mark all read
              </button>
              <button
                onClick={onClose}
                className="text-on-surface-variant font-label-sm hover:text-primary transition-colors uppercase text-[10px] tracking-[0.3em]"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
