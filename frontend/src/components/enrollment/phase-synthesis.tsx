'use client';

interface Props {
  formData: any;
  updateForm: (d: any) => void;
  errors?: Record<string, string>;
}

export default function PhaseSynthesis({ formData, updateForm, errors = {} }: Props) {
  return (
    <div className="space-y-10">

      {/* ── Review Summary ─────────────────────────────── */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-7 rounded-full" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[13px] uppercase tracking-[0.25em] text-on-surface/80">
            Soul Synthesis
          </h3>
        </div>

        <div
          className="rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6"
          style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {[
            { label: 'Slayer Name', value: formData.moniker || '—', icon: 'person' },
            { label: 'Email', value: formData.email || '—', icon: 'mail' },
            { label: 'Breathing Style', value: formData.breathingStyle || '—', icon: 'air' },
            { label: 'Affiliation', value: formData.affiliation || 'None selected', icon: 'groups' },
            { label: 'Slayer Title', value: formData.slayerTitle || 'None selected', icon: 'military_tech' },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                <span className="material-symbols-outlined text-[16px]" style={{ color: 'var(--accent-color)' }}>
                  {item.icon}
                </span>
              </div>
              <div>
                <p className="font-label-sm text-[9px] uppercase tracking-widest text-on-surface-variant/40">
                  {item.label}
                </p>
                <p className="font-label-sm text-[12px] uppercase tracking-wider text-on-surface mt-0.5">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Aura Calibration ───────────────────────────── */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-7 rounded-full" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[13px] uppercase tracking-[0.25em] text-on-surface/80">
            Aura Calibration
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-label-sm text-[10px] text-outline/60 uppercase tracking-widest">Aura Intensity</label>
              <span className="font-label-sm text-[11px] font-bold" style={{ color: 'var(--accent-color)' }}>
                {formData.auraIntensity}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.auraIntensity}
              onChange={(e) => updateForm({ auraIntensity: parseInt(e.target.value) })}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: 'var(--accent-color)' }}
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-label-sm text-[10px] text-outline/60 uppercase tracking-widest">Background Bloom</label>
              <span className="font-label-sm text-[11px] font-bold text-secondary">
                {formData.backgroundBloom}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.backgroundBloom}
              onChange={(e) => updateForm({ backgroundBloom: parseInt(e.target.value) })}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: 'var(--accent-color)' }}
            />
          </div>
        </div>
      </section>

      {/* ── Final Vow ────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-7 rounded-full" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[13px] uppercase tracking-[0.25em] text-on-surface/80">
            Final Vow
          </h3>
        </div>

        <label
          className="flex items-start gap-5 p-5 rounded-xl cursor-pointer transition-all duration-200"
          style={{
            backgroundColor: formData.acceptedTerms ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
            border: errors.acceptedTerms
              ? '1px solid rgba(255,77,77,0.5)'
              : formData.acceptedTerms
              ? '1px solid rgba(255,255,255,0.1)'
              : '1px solid rgba(255,255,255,0.05)',
          }}
        >
          <div className="relative shrink-0 mt-0.5">
            <input
              type="checkbox"
              checked={formData.acceptedTerms}
              onChange={(e) => updateForm({ acceptedTerms: e.target.checked })}
              className="sr-only"
            />
            <div
              className="w-5 h-5 rounded flex items-center justify-center transition-all duration-200"
              style={{
                backgroundColor: formData.acceptedTerms ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
                border: formData.acceptedTerms
                  ? 'none'
                  : '1.5px solid rgba(255,255,255,0.2)',
              }}
            >
              {formData.acceptedTerms && (
                <span className="material-symbols-outlined text-[13px] font-bold" style={{ color: '#0e0e0f' }}>
                  check
                </span>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="font-label-sm text-[12px] uppercase tracking-widest text-on-surface">
              I accept the Hashira Code of Conduct
            </p>
            <p className="font-label-sm text-[10px] text-outline/50 uppercase tracking-widest leading-relaxed">
              Violation of sacred tenets leads to immediate expulsion from the Academy and the Corps.
            </p>
          </div>
        </label>

        {errors.acceptedTerms && (
          <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400 flex items-center gap-2">
            <span className="material-symbols-outlined text-[14px]">warning</span>
            {errors.acceptedTerms}
          </p>
        )}
      </section>
    </div>
  );
}
