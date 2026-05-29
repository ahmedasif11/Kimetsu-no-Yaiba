import ProgressBar from './progress-bar';
import ActiveTags from './active-tags';

export default function SidebarInfo({ phase, formData }: { phase: number; formData: any }) {
  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-10 h-[1px] transition-all" style={{ backgroundColor: 'var(--accent-color)' }} />
          <p className="font-label-sm text-label-sm uppercase tracking-[0.3em]" style={{ color: 'var(--accent-color)' }}>
            Final Selection
          </p>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface uppercase font-black leading-[1.1]">
          Become a <br /> <span className="text-secondary">Slayer Cadet</span>
        </h1>
        <p className="text-on-surface-variant/80 text-sm leading-relaxed max-w-sm">
          Join the elite ranks of Kimetsu Academy. Harness the power of ancient Breathing Styles and sharpen your blade in our unified enrollment terminal.
        </p>
      </div>

      <div
        className="glass-panel p-8 bg-surface-container-low/40 border-l-4 transition-colors duration-500"
        style={{ borderLeftColor: 'var(--accent-color)' }}
      >
        <div className="flex justify-between items-center mb-6">
          <p className="font-label-sm text-[11px] uppercase text-outline tracking-widest">Cadet Initialization</p>
          <span className="font-label-sm text-[10px] animate-pulse" style={{ color: 'var(--accent-color)' }}>
            SYNC: {phase === 1 ? '35%' : phase === 2 ? '70%' : '100%'}
          </span>
        </div>
        <ProgressBar phase={phase} />
        <div className="flex justify-between font-label-sm text-[9px] text-on-surface-variant/60 uppercase tracking-[0.2em] mt-6">
          <div className="flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-current" />
            IDENTITY LOCK: <span className="ml-1" style={{ color: 'var(--accent-color)' }}>{formData.moniker ? 'ON' : 'OFF'}</span>
          </div>
          <div className="flex items-center gap-2">
            ENCRYPTED LINK: SECURE
            <span className="w-1 h-1 rounded-full bg-green-500"></span>
          </div>
        </div>
      </div>

      <ActiveTags formData={formData} />
    </div>
  );
}