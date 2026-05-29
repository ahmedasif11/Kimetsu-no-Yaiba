'use client';

import { useState, useEffect } from 'react';
import type { SessionLog } from '@/lib/types/dojo';
import { useTrainingHistory } from '@/lib/dojo/use-training-history';

export default function TrainingLog({ logs }: { logs: SessionLog[] }) {
  const historyLogs = useTrainingHistory();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const archiveLogs = [
    ...logs,
    ...historyLogs.filter((a) => !logs.some((l) => l.id === a.id)),
  ];

  return (
    <>
      <div className="glass-panel flex-grow relative overflow-hidden flex flex-col min-h-[300px] border border-outline-variant/20">
        <div className="scanline" />
        <div className="p-4 border-b border-outline/10 bg-surface-container-high/50 flex justify-between items-center">
          <h4 className="font-label-sm text-[10px] tracking-widest text-on-surface uppercase">Session Log</h4>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-[9px] text-primary font-bold uppercase tracking-widest hover:underline"
          >
            View All
          </button>
        </div>
        <div className="divide-y divide-outline/10 flex-grow overflow-y-auto custom-scrollbar">
          {logs.slice(0, 5).map((log) => (
            <div
              key={log.id}
              className={`p-4 flex gap-4 items-center border-l-4 transition-all duration-300 ${
                log.type === 'success'
                  ? 'bg-primary/5 border-primary'
                  : log.type === 'error'
                    ? 'bg-error/10 border-error'
                    : 'bg-surface-container-high border-outline/20'
              }`}
            >
              <span
                className={`material-symbols-outlined ${
                  log.type === 'error' ? 'text-error' : 'text-primary'
                } text-xl`}
              >
                {log.type === 'success' ? 'check_circle' : log.type === 'error' ? 'warning' : 'timer'}
              </span>
              <div className="flex-grow">
                <p className="text-xs font-bold text-on-surface">{log.title}</p>
                <p className="text-[9px] text-outline font-label-sm uppercase">{log.meta}</p>
              </div>
              <span
                className={`font-label-sm text-[9px] ${
                  log.type === 'error' ? 'text-error' : 'text-primary'
                } whitespace-nowrap`}
              >
                {log.xp}
              </span>
            </div>
          ))}
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
          onClick={() => setModalOpen(false)}
          role="presentation"
        >
          <div
            className="glass-panel w-full max-w-2xl h-[70vh] flex flex-col border border-primary/30"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="training-archive-title"
          >
            <div className="p-6 border-b border-outline/20 flex justify-between items-center">
              <h3
                id="training-archive-title"
                className="font-headline-lg text-xl text-primary tracking-widest uppercase"
              >
                Archive: Training Sessions
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-white hover:text-primary transition-colors"
                aria-label="Close archive"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {archiveLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-4 border-l-4 ${
                    log.type === 'success'
                      ? 'bg-primary/5 border-primary'
                      : log.type === 'error'
                        ? 'bg-error/10 border-error'
                        : 'bg-surface-container-high border-outline/20'
                  } flex items-center justify-between`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`material-symbols-outlined ${
                        log.type === 'error' ? 'text-error' : 'text-primary'
                      }`}
                    >
                      {log.type === 'success'
                        ? 'check_circle'
                        : log.type === 'error'
                          ? 'warning'
                          : 'info'}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">{log.title}</p>
                      <p className="text-[10px] text-outline uppercase">{log.meta}</p>
                    </div>
                  </div>
                  <span
                    className={`font-label-sm ${
                      log.type === 'error' ? 'text-error' : 'text-primary'
                    }`}
                  >
                    {log.xp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
