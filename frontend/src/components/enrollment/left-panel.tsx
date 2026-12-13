import { FormData } from './types';
import HudStatus from './hud-status';
import ActiveConfig from './active-config';

export default function LeftPanel({ phase, formData }: { phase: number; formData: FormData }) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <p className="font-label-sm text-label-sm uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--primary-color)' }}>
          <span className="w-8 h-[1px]" style={{ backgroundColor: 'var(--primary-color)' }} /> Final Selection
        </p>
        <h1 className="font-headline-lg text-headline-lg uppercase font-black leading-tight" style={{ color: 'var(--on-surface, #e5e2e3)' }}>
          Become a <br /> <span style={{ color: 'var(--accent-color)' }}>Slayer Cadet</span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--on-surface, #e5e2e3)', opacity: 0.8 }}>
          Join the elite ranks of Kimetsu Academy. Harness the power of ancient Breathing Styles and sharpen your blade.
        </p>
      </div>

      <HudStatus phase={phase} formData={formData} />
      <ActiveConfig formData={formData} />
    </div>
  );
}