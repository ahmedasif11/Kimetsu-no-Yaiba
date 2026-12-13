'use client';

import { useState } from 'react';
import { useTheme } from '@/components/shared/theme-provider';

const STYLES = [
  {
    value: 'flame',
    label: 'Flame Breathing',
    subtitle: 'Total Concentration',
    icon: 'local_fire_department',
    kanji: '炎',
    color: '#ff4d4d',
    glow: 'rgba(255,77,77,0.25)',
    bg: 'rgba(255,77,77,0.06)',
    border: 'rgba(255,77,77,0.4)',
    attrs: [
      { label: 'Offense', value: 95 },
      { label: 'Speed',   value: 80 },
      { label: 'Defense', value: 55 },
    ],
    desc: 'Overwhelming aggression. Each form channels raw heat — ideal for decisive, high-damage confrontations.',
  },
  {
    value: 'water',
    label: 'Water Breathing',
    subtitle: 'Flowing Forms',
    icon: 'water_drop',
    kanji: '水',
    color: '#00d4ff',
    glow: 'rgba(0,212,255,0.25)',
    bg: 'rgba(0,212,255,0.06)',
    border: 'rgba(0,212,255,0.4)',
    attrs: [
      { label: 'Offense', value: 70 },
      { label: 'Speed',   value: 85 },
      { label: 'Defense', value: 90 },
    ],
    desc: 'Fluid and adaptive. Water forms flow around obstacles and redirect enemy force into counter-strikes.',
  },
  {
    value: 'sun',
    label: 'Sun Breathing',
    subtitle: 'Progenitor Style',
    icon: 'brightness_high',
    kanji: '日',
    color: '#ffcc00',
    glow: 'rgba(255,204,0,0.25)',
    bg: 'rgba(255,204,0,0.06)',
    border: 'rgba(255,204,0,0.4)',
    attrs: [
      { label: 'Offense', value: 90 },
      { label: 'Speed',   value: 90 },
      { label: 'Defense', value: 75 },
    ],
    desc: 'The original breathing style. Balanced mastery across all domains — rare and extraordinarily powerful.',
  },
];

interface Props {
  formData: any;
  updateForm: (d: any) => void;
  onStyleChange?: (style: string) => void;
  errors?: Record<string, string>;
}

export default function PhaseIdentity({ formData, updateForm, onStyleChange = () => {}, errors = {} }: Props) {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { theme } = useTheme();

  const passStrength = formData.password.length === 0 ? 0 : formData.password.length < 8 ? 1 : formData.password.length < 12 ? 2 : 3;
  const passColors = ['', 'bg-red-500', 'bg-yellow-400', 'bg-green-400'];

  const labelStyle = { color: 'var(--accent-color)', opacity: 0.75 };
  const borderNormal = 'rgba(255,255,255,0.1)';
  const borderFocusColor = 'var(--accent-color)';

  return (
    <div className="space-y-10">

      {/* ── Identity Fields ─────────────────────────────── */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-7 rounded-full transition-colors duration-500" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[13px] uppercase tracking-[0.25em] text-on-surface/80">
            Identity &amp; Credentials
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Slayer Name */}
          <div className="space-y-1.5" data-field="moniker">
            <label className="block font-label-sm text-[10px] uppercase tracking-widest" style={labelStyle}>
              Slayer Name <span className="text-red-400">*</span>
            </label>
            <input
              value={formData.moniker}
              onChange={(e) => updateForm({ moniker: e.target.value })}
              placeholder="TANJIRO KAMADO"
              className="w-full bg-transparent border-0 border-b py-3.5 font-label-sm uppercase tracking-wider text-on-surface placeholder:text-white/20 outline-none transition-all duration-200"
              style={{
                borderBottomColor: errors.moniker ? '#ff4d4d' : borderNormal,
                borderBottomWidth: errors.moniker ? '2px' : '1px',
              }}
              onFocus={(e) => { if (!errors.moniker) e.target.style.borderBottomColor = borderFocusColor; }}
              onBlur={(e) => { if (!errors.moniker) e.target.style.borderBottomColor = borderNormal; }}
            />
            {errors.moniker && (
              <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400">{errors.moniker}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5" data-field="email">
            <label className="block font-label-sm text-[10px] uppercase tracking-widest" style={labelStyle}>
              Spirit Frequency (Email) <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => updateForm({ email: e.target.value })}
              placeholder="SLAYER@CORPS.HQ"
              className="w-full bg-transparent border-0 border-b py-3.5 font-label-sm uppercase tracking-wider text-on-surface placeholder:text-white/20 outline-none transition-all duration-200"
              style={{
                borderBottomColor: errors.email ? '#ff4d4d' : borderNormal,
                borderBottomWidth: errors.email ? '2px' : '1px',
              }}
              onFocus={(e) => { if (!errors.email) e.target.style.borderBottomColor = borderFocusColor; }}
              onBlur={(e) => { if (!errors.email) e.target.style.borderBottomColor = borderNormal; }}
            />
            {errors.email && (
              <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5" data-field="password">
            <label className="block font-label-sm text-[10px] uppercase tracking-widest" style={labelStyle}>
              Secret Seal <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => updateForm({ password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-transparent border-0 border-b py-3.5 pr-10 font-label-sm tracking-widest text-on-surface placeholder:text-white/20 outline-none transition-all duration-200"
                style={{
                  borderBottomColor: errors.password ? '#ff4d4d' : borderNormal,
                  borderBottomWidth: errors.password ? '2px' : '1px',
                }}
                onFocus={(e) => { if (!errors.password) e.target.style.borderBottomColor = borderFocusColor; }}
                onBlur={(e) => { if (!errors.password) e.target.style.borderBottomColor = borderNormal; }}
              />
              <button type="button" className="absolute right-0 top-3.5 text-on-surface-variant/50 hover:text-on-surface transition-colors" onClick={() => setShowPass(!showPass)}>
                <span className="material-symbols-outlined text-[18px]">{showPass ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {formData.password && (
              <div className="flex gap-1 h-1 mt-2">
                {[1, 2, 3].map((l) => (
                  <div key={l} className={`flex-1 rounded-full transition-all duration-300 ${passStrength >= l ? passColors[passStrength] : 'bg-white/10'}`} />
                ))}
              </div>
            )}
            {errors.password && (
              <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5" data-field="confirmPassword">
            <label className="block font-label-sm text-[10px] uppercase tracking-widest" style={labelStyle}>
              Confirm Secret Seal <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => updateForm({ confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-transparent border-0 border-b py-3.5 pr-10 font-label-sm tracking-widest text-on-surface placeholder:text-white/20 outline-none transition-all duration-200"
                style={{
                  borderBottomColor: errors.confirmPassword ? '#ff4d4d' : borderNormal,
                  borderBottomWidth: errors.confirmPassword ? '2px' : '1px',
                }}
                onFocus={(e) => { if (!errors.confirmPassword) e.target.style.borderBottomColor = borderFocusColor; }}
                onBlur={(e) => { if (!errors.confirmPassword) e.target.style.borderBottomColor = borderNormal; }}
              />
              <button type="button" className="absolute right-0 top-3.5 text-on-surface-variant/50 hover:text-on-surface transition-colors" onClick={() => setShowConfirm(!showConfirm)}>
                <span className="material-symbols-outlined text-[18px]">{showConfirm ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400">{errors.confirmPassword}</p>
            )}
          </div>
        </div>
      </section>

      {/* ── Breathing Style ──────────────────────────────── */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-7 rounded-full transition-colors duration-500" style={{ backgroundColor: 'var(--accent-color)' }} />
          <h3 className="font-label-sm text-[13px] uppercase tracking-[0.25em] text-on-surface/80">
            Choose Your Breathing Style <span className="text-red-400">*</span>
          </h3>
        </div>

        {errors.breathingStyle && (
          <p className="font-label-sm text-[10px] uppercase tracking-wider text-red-400 -mt-2">{errors.breathingStyle}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STYLES.map((style) => {
            const selected = formData.breathingStyle === style.value;
            return (
              <button
                key={style.value}
                type="button"
                onClick={() => onStyleChange(style.value)}
                className="relative text-left rounded-xl overflow-hidden transition-all duration-300 group focus:outline-none"
                style={{
                  border: `1px solid ${selected ? style.border : 'rgba(255,255,255,0.07)'}`,
                  boxShadow: selected ? `0 0 28px ${style.glow}, inset 0 0 20px ${style.glow}` : 'none',
                  backgroundColor: selected ? style.bg : 'rgba(255,255,255,0.02)',
                  transform: selected ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                  style={{ opacity: selected ? 0.08 : 0.03 }}
                >
                  <span
                    className="font-black transition-all duration-500"
                    style={{ fontSize: '9rem', color: style.color, lineHeight: 1 }}
                  >
                    {style.kanji}
                  </span>
                </div>

                {selected && (
                  <div
                    className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: style.color }}
                  >
                    <span className="material-symbols-outlined text-[13px] text-black font-bold">check</span>
                  </div>
                )}

                <div className="relative p-5 space-y-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300"
                    style={{
                      backgroundColor: selected ? `${style.color}20` : 'rgba(255,255,255,0.05)',
                      boxShadow: selected ? `0 0 16px ${style.glow}` : 'none',
                    }}
                  >
                    <span
                      className="material-symbols-outlined text-2xl transition-colors duration-300"
                      style={{ color: selected ? style.color : 'rgba(255,255,255,0.4)' }}
                    >
                      {style.icon}
                    </span>
                  </div>

                  <div>
                    <p
                      className="font-headline-lg text-[13px] uppercase tracking-widest transition-colors duration-300 font-bold"
                      style={{ color: selected ? style.color : 'rgba(255,255,255,0.7)' }}
                    >
                      {style.label}
                    </p>
                    <p className="font-label-sm text-[9px] uppercase tracking-[0.2em] text-on-surface-variant/50 mt-0.5">
                      {style.subtitle}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {style.attrs.map((attr) => (
                      <div key={attr.label} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-label-sm text-[9px] uppercase tracking-wider text-on-surface-variant/50">{attr.label}</span>
                          <span
                            className="font-label-sm text-[9px] uppercase tracking-wider transition-colors"
                            style={{ color: selected ? style.color : 'rgba(255,255,255,0.3)' }}
                          >
                            {attr.value}
                          </span>
                        </div>
                        <div className="h-0.5 w-full rounded-full bg-white/5">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${attr.value}%`,
                              backgroundColor: selected ? style.color : 'rgba(255,255,255,0.15)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="font-label-sm text-[10px] leading-relaxed text-on-surface-variant/50 line-clamp-2">
                    {style.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
