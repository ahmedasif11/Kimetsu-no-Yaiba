import { FormData } from './types';

export default function ActiveConfig({ formData }: { formData: FormData }) {
  return (
    <div className="space-y-3">
      <p className="font-label-sm text-[11px] uppercase" style={{ color: 'var(--on-surface, #e5e2e3)' }}>
        Active Configuration
      </p>
      <div className="flex flex-wrap gap-2">
        {formData.breathingStyle && (
          <span
            className="px-3 py-1 font-label-sm text-[10px] uppercase transition-all duration-300"
            style={{
              backgroundColor: `color-mix(in srgb, var(--primary-color) 10%, transparent)`,
              color: 'var(--primary-color)',
              border: `1px solid color-mix(in srgb, var(--primary-color) 20%, transparent)`,
            }}
          >
            {formData.breathingStyle.toUpperCase()} Style Active
          </span>
        )}
        {formData.affiliation && (
          <span
            className="px-3 py-1 font-label-sm text-[10px] uppercase"
            style={{
              backgroundColor: `color-mix(in srgb, var(--accent-color) 10%, transparent)`,
              color: 'var(--accent-color)',
              border: `1px solid color-mix(in srgb, var(--accent-color) 20%, transparent)`,
            }}
          >
            {formData.affiliation}
          </span>
        )}
        {formData.moniker && (
          <span
            className="px-3 py-1 font-label-sm text-[10px] uppercase"
            style={{
              backgroundColor: `color-mix(in srgb, var(--tertiary-color) 10%, transparent)`,
              color: 'var(--tertiary-color)',
              border: `1px solid color-mix(in srgb, var(--tertiary-color) 20%, transparent)`,
            }}
          >
            {formData.moniker.toUpperCase()}
          </span>
        )}
        {!formData.breathingStyle && !formData.affiliation && !formData.moniker && (
          <span className="italic" style={{
            color: 'var(--primary-color)',
            opacity: 0.7
          }}>
            No selections yet
          </span>
        )}
      </div>
    </div>
  );
}