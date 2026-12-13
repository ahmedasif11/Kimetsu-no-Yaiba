// src/components/enrollment/enrollment-terminal.tsx
'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/components/shared/theme-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { DEFAULT_AUTH_REDIRECT } from '@/lib/auth/constants';

import PhaseIdentity from './phase-identity';
import PhaseVisuals from './phase-visuals';
import PhaseSynthesis from './phase-synthesis';

// ─── Validation ──────────────────────────────────────────────────────
function validatePhase1(formData: any): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!formData.moniker.trim()) errors.moniker = 'Slayer Name is required';
  else if (formData.moniker.trim().length < 2) errors.moniker = 'Must be at least 2 characters';

  if (!formData.email.trim()) errors.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email format';

  if (!formData.password) errors.password = 'Password is required';
  else if (formData.password.length < 6) errors.password = 'Must be at least 6 characters';

  if (!formData.confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (formData.password !== formData.confirmPassword) errors.confirmPassword = 'Passwords do not match';

  if (!formData.breathingStyle) errors.breathingStyle = 'Choose a breathing style to continue';

  return errors;
}

// ─── Step indicator ───────────────────────────────────────────────────
function PhaseSteps({ phase }: { phase: number }) {
  const steps = ['Identity', 'Visuals', 'Synthesis'];
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const num = i + 1;
        const done = num < phase;
        const active = num === phase;

        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-[11px] font-bold"
                style={{
                  backgroundColor: done
                    ? 'var(--accent-color)'
                    : active
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(255,255,255,0.04)',
                  border: active
                    ? '1.5px solid var(--accent-color)'
                    : done
                      ? 'none'
                      : '1.5px solid rgba(255,255,255,0.12)',
                  color: done
                    ? '#0e0e0f'
                    : active
                      ? 'var(--accent-color)'
                      : 'rgba(255,255,255,0.3)',
                  boxShadow: active ? '0 0 12px var(--accent-color)' : 'none',
                }}
              >
                {done ? (
                  <span className="material-symbols-outlined text-[14px]">check</span>
                ) : (
                  num
                )}
              </div>

              <span
                className="font-label-sm text-[9px] uppercase tracking-widest hidden sm:block"
                style={{
                  color: active
                    ? 'var(--accent-color)'
                    : done
                      ? 'rgba(255,255,255,0.5)'
                      : 'rgba(255,255,255,0.2)',
                }}
              >
                {label}
              </span>
            </div>

            {i < steps.length - 1 && (
              <div
                className="h-px w-8 sm:w-16 mx-2 sm:mx-3"
                style={{
                  backgroundColor: done
                    ? 'var(--accent-color)'
                    : 'rgba(255,255,255,0.08)',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── THEME BACKGROUND ────────────────────────────────────────────────
const THEME_BG: Record<string, { overlay: string; particle: string }> = {
  flame: {
    overlay: 'linear-gradient(160deg, rgba(60,8,8,0.82) 0%, rgba(14,14,15,0.97) 55%)',
    particle: 'rgba(255,77,77,0.06)',
  },
  water: {
    overlay: 'linear-gradient(160deg, rgba(4,24,55,0.82) 0%, rgba(14,14,15,0.97) 55%)',
    particle: 'rgba(0,212,255,0.06)',
  },
  sun: {
    overlay: 'linear-gradient(160deg, rgba(55,38,4,0.82) 0%, rgba(14,14,15,0.97) 55%)',
    particle: 'rgba(255,204,0,0.06)',
  },
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────
export default function EnrollmentTerminal() {
  const { setTheme, theme } = useTheme();
  const router = useRouter();
  const presetStyle = useSearchParams().get('style');
  const { signup } = useAuth();

  const [phase, setPhase] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [formData, setFormData] = useState({
    moniker: '',
    email: '',
    password: '',
    confirmPassword: '',
    breathingStyle: null as string | null,
    affiliation: null as string | null,
    slayerTitle: null as string | null,
    avatarUrl: '',
    bannerUrl: '',
    auraIntensity: 75,
    backgroundBloom: 40,
    acceptedTerms: false,
  });

  const bgConfig = THEME_BG[theme] ?? THEME_BG.flame;

  const updateForm = (data: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    const keys = Object.keys(data);
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((k) => delete next[k]);
      return next;
    });
  };

  const handleStyleChange = (style: string) => {
    updateForm({ breathingStyle: style });

    if (style === 'flame') setTheme('flame');
    else if (style === 'water') setTheme('water');
    else if (style === 'sun') setTheme('sun');
  };

  useEffect(() => {
    if (presetStyle === 'flame' || presetStyle === 'water' || presetStyle === 'sun') {
      handleStyleChange(presetStyle);
    }
    // Apply the style chosen on the landing path cards once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetStyle]);

  const handleNext = () => {
    if (phase === 1) {
      const errs = validatePhase1(formData);
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        const first = Object.keys(errs)[0];
        document.querySelector(`[data-field="${first}"]`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        return;
      }
    }

    setPhase((p) => Math.min(p + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setPhase((p) => Math.max(p - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!formData.acceptedTerms) {
      setErrors({ acceptedTerms: 'You must accept the Code of Conduct' });
      return;
    }

    setIsSubmitting(true);
    setApiError('');

    try {
      await signup({
        email: formData.email.trim(),
        password: formData.password,
        slayerName: formData.moniker.trim(),
        breathingStyle: formData.breathingStyle!,
      });

      toast.success('Soul linked!');
      router.replace(DEFAULT_AUTH_REDIRECT);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ FIX: these were missing in your code
  const btnLabel =
    phase === 1 ? 'Manifest Destiny' :
      phase === 2 ? 'Finalize Visuals' :
        'Commence Soul Link';

  const btnIcon =
    phase === 1 ? 'swords' :
      phase === 2 ? 'brush' :
        isSubmitting ? 'autorenew' :
          'link';

  return (
    <div className="relative min-h-screen overflow-x-hidden">

      {/* BACKGROUND */}
      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-fixed"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAUA_tuz2UrTKzwph81wwJfps2qfZHznyn_kcnYeuAH03juA2QA5VeK5HhwrOFNStkrMN-j868MauEZhoqSmNz-NpPiCm2_3quelCMO8rHyanRpQ1NDiF3z-JAy_4jt2IwP5IooclxdTCz60lSJH-peKHFGCic4ShY-AXaNua4mahBN99VseihAvT2iwEi1YWzvnJ3uoEA_mydqBZLqXXJR2kzzjsFHcFwuMs_z9GzoEMhwE6PX9wHwEK_J9QyYqz_NOJKqrC-WVTBD')",
          }}
        />

        {mounted && (
          <>
            <div
              className="absolute inset-0 transition-all duration-700"
              style={{ background: bgConfig.overlay }}
            />
            <div
              className="absolute inset-0 transition-all duration-700"
              style={{ backgroundColor: bgConfig.particle }}
            />
          </>
        )}
      </div>

      {/* ── HEADER ─────────────────────────────────────── */}
      <header className="fixed top-0 w-full z-50 h-16 sm:h-20 flex items-center justify-between px-4 sm:px-8 md:px-12 bg-black/60 backdrop-blur-3xl border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px] sm:text-[20px]" style={{ color: 'var(--accent-color)' }}>
              shield_person
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="font-headline-lg text-[15px] tracking-[0.18em] uppercase leading-none" style={{ color: 'var(--accent-color)' }}>
              KIMETSU NO GAKUSHA
            </p>
            <p className="font-label-sm text-[9px] text-on-surface-variant/50 uppercase tracking-widest mt-0.5">
              Enrollment Terminal // Phase 0{phase}
            </p>
          </div>
          {/* Mobile title */}
          <p className="sm:hidden font-label-sm text-[11px] uppercase tracking-widest text-on-surface/60">
            Enrollment // Phase 0{phase}
          </p>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          {/* Step dots on mobile */}
          <div className="sm:hidden flex gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: n <= phase ? 'var(--accent-color)' : 'rgba(255,255,255,0.15)',
                  transform: n === phase ? 'scale(1.4)' : 'scale(1)',
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 hidden sm:flex">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="font-label-sm text-[9px] text-green-400 uppercase tracking-widest">Operational</span>
          </div>

          <Link href="/auth/login" className="font-label-sm text-[10px] uppercase tracking-widest transition-colors hover:opacity-80" style={{ color: 'var(--accent-color)' }}>
            Sign In
          </Link>
        </div>
      </header>

      {/* ── MAIN ────────────────────────────────────────── */}
      <main className="relative z-10 pt-24 sm:pt-28 pb-28 sm:pb-24 px-4 sm:px-8 md:px-12">
        <div className="w-full max-w-6xl mx-auto">

          {/* Steps + page title */}
          <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-8">
            <div>
              <p className="font-label-sm text-[10px] uppercase tracking-[0.3em] mb-2" style={{ color: 'var(--accent-color)' }}>
                Final Selection
              </p>
              <h1 className="font-headline-lg text-[28px] sm:text-[38px] md:text-[48px] text-on-surface uppercase font-black leading-none">
                BECOME A{' '}
                <span style={{ color: 'var(--accent-color)' }}>SLAYER</span>
              </h1>
            </div>
            <PhaseSteps phase={phase} />
          </div>

          {/* API Error */}
          {apiError && (
            <div
              className="mb-6 flex items-start gap-3 p-4 rounded-lg border"
              style={{
                borderColor: 'rgba(255,77,77,0.4)',
                backgroundColor: 'rgba(255,77,77,0.08)',
              }}
            >
              <span className="material-symbols-outlined text-[18px] text-red-400 shrink-0 mt-0.5">error</span>
              <div>
                <p className="font-label-sm text-[11px] uppercase tracking-wider text-red-400">{apiError}</p>
              </div>
            </div>
          )}

          {/* ── PHASE CARD ─────────────────────────────── */}
          <div
            className="relative overflow-hidden rounded-2xl"
            style={{
              backgroundColor: 'rgba(14,14,15,0.7)',
              border: '1px solid rgba(255,255,255,0.06)',
              backdropFilter: 'blur(24px)',
            }}
          >
            {/* Subtle watermark */}
            <div className="absolute -right-12 -bottom-12 pointer-events-none select-none opacity-[0.03]">
              <span className="font-black text-on-surface" style={{ fontSize: '240px', lineHeight: 1 }}>鬼</span>
            </div>

            <div className="relative z-10 p-6 sm:p-8 md:p-10">
              {phase === 1 && (
                <PhaseIdentity
                  formData={formData}
                  updateForm={updateForm}
                  onStyleChange={handleStyleChange}
                  errors={errors}
                />
              )}
              {phase === 2 && (
                <PhaseVisuals formData={formData} updateForm={updateForm} />
              )}
              {phase === 3 && (
                <PhaseSynthesis formData={formData} updateForm={updateForm} errors={errors} />
              )}
            </div>

            {/* ── FOOTER ACTIONS ──────────────────────── */}
            <div className="relative z-10 px-6 sm:px-8 md:px-10 pb-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row gap-3 sm:gap-4">
              {phase > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="sm:w-auto px-8 py-4 border font-label-sm text-[12px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all duration-200 hover:bg-white/5 rounded-lg order-2 sm:order-1 justify-center"
                  style={{ borderColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.5)' }}
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  Back
                </button>
              )}

              <button
                type="button"
                disabled={isSubmitting}
                onClick={phase === 3 ? handleSubmit : handleNext}
                className="flex-1 sm:flex-none sm:min-w-[220px] py-4 px-8 font-headline-lg text-[15px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 group transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg order-1 sm:order-2 sm:ml-auto"
                style={{ backgroundColor: 'var(--accent-color)', color: '#0e0e0f' }}
              >
                <span className="font-black">{isSubmitting ? 'LINKING SOUL...' : btnLabel.toUpperCase()}</span>
                <span className={`material-symbols-outlined text-[18px] transition-transform ${isSubmitting ? 'animate-spin' : 'group-hover:translate-x-1'}`}>
                  {btnIcon}
                </span>
              </button>
            </div>
          </div>

          {/* Bottom note */}
          <p className="mt-6 text-center font-label-sm text-[9px] uppercase tracking-[0.3em] text-on-surface-variant/25">
            Synchronizing Cadet Data · Corps HQ · Global Secure Link
          </p>
        </div>
      </main>

      {/* ── STATUS BAR ──────────────────────────────────── */}
      <footer className="fixed bottom-0 w-full h-10 sm:h-12 bg-black/70 backdrop-blur-xl border-t border-white/5 flex items-center px-4 sm:px-8 justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-color)' }} />
          <span className="font-label-sm text-[9px] text-outline/60 uppercase tracking-[0.2em]">Breathing Lab Online</span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6 font-label-sm text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--accent-color)', opacity: 0.6 }}>
          <span className="hidden sm:block">Uptime: 24.5H</span>
          <Link href="/auth/login" className="hover:opacity-100 transition-opacity">Return to Login</Link>
        </div>
      </footer>

    </div>
  );
}