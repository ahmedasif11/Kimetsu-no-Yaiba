'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/auth-provider';
import { safeRedirectPath } from '@/lib/auth/constants';

function validateEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export default function EnrollmentForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthColors = ['bg-surface-container-highest', 'bg-error', 'bg-secondary', 'bg-green-400'];

  const validate = () => {
    let valid = true;
    if (!email) {
      setEmailError('Scroll Identity required');
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Invalid format — use name@domain.com');
      valid = false;
    } else {
      setEmailError('');
    }
    if (!password) {
      setPasswordError('Breathing Creed required');
      valid = false;
    } else {
      setPasswordError('');
    }
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setApiError('');

    try {
      await login(email, password);
      toast.success('Spirit manifested! Welcome back, Slayer.', { duration: 2000 });
      const urlParams = new URLSearchParams(window.location.search);
      router.replace(safeRedirectPath(urlParams.get('redirect')));
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string; errors?: string[] } } })?.response?.data;
      const detail = data?.errors?.find((item) => item.includes(' '));
      const msg = detail || data?.message || 'Authentication failed. Check your credentials.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      className="flex-1 flex flex-col justify-center items-center px-margin-mobile md:px-margin-desktop py-margin-desktop backdrop-blur-xl border-l border-outline-variant/30 relative"
      style={{ backgroundColor: 'var(--surface, #131314)', opacity: 0.95 }}
    >
      <div className="w-full max-w-md space-y-12">
        <div className="md:hidden text-center mb-8">
          <h1
            className="font-display-xl text-headline-lg-mobile font-black uppercase tracking-tighter"
            style={{ color: 'var(--primary-color)' }}
          >
            KIMETSU NO GAKUSHA
          </h1>
        </div>

        <header className="space-y-2">
          <h2
            className="font-headline-lg text-headline-lg uppercase tracking-tight"
            style={{ color: 'var(--on-surface, #e5e2e3)' }}
          >
            Access Inner Gate
          </h2>
          <div className="h-1 w-16" style={{ backgroundColor: 'var(--primary-color)' }} />
          <p
            className="font-label-sm text-label-sm uppercase"
            style={{ color: 'var(--accent-color)', opacity: 0.7 }}
          >
            Identify yourself, slayer.
          </p>
        </header>

        {apiError && (
          <div
            role="alert"
            className="flex items-center gap-3 p-4 border text-sm"
            style={{
              borderColor: 'var(--error, #ffb4ab)',
              backgroundColor: 'rgba(255,180,171,0.08)',
              color: 'var(--error, #ffb4ab)',
            }}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0">warning</span>
            <span className="font-label-sm text-[11px] uppercase tracking-wider">{apiError}</span>
          </div>
        )}

        <form className="space-y-8" onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="space-y-2 group">
            <label
              htmlFor="identity"
              className="font-label-sm text-label-sm uppercase tracking-widest block"
              style={{ color: 'var(--accent-color)' }}
            >
              Scroll Identity
            </label>
            <div
              className="relative flex items-center border-b transition-all duration-300"
              style={{
                borderBottomColor: emailError ? 'var(--error, #ffb4ab)' : 'var(--outline-variant)',
                borderBottomWidth: '1px',
              }}
            >
              <span className="material-symbols-outlined absolute left-0 text-[20px]" style={{ color: 'var(--accent-color)' }}>
                account_circle
              </span>
              <input
                id="identity"
                type="email"
                autoComplete="email"
                placeholder="USERNAME@DOJO.COM"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'identity-error' : undefined}
                className="w-full bg-transparent border-none py-4 pl-8 focus:ring-0 font-label-sm uppercase tracking-wider text-white placeholder:text-white/30 outline-none"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(''); setApiError(''); }}
              />
            </div>
            {emailError && (
              <p id="identity-error" className="font-label-sm text-[10px] uppercase tracking-widest" style={{ color: 'var(--error, #ffb4ab)' }}>
                {emailError}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2 group">
            <div className="flex justify-between items-center">
              <label
                htmlFor="creed"
                className="font-label-sm text-label-sm uppercase tracking-widest block"
                style={{ color: 'var(--accent-color)' }}
              >
                Breathing Creed
              </label>
            </div>
            <div
              className="relative flex items-center border-b transition-all duration-300"
              style={{
                borderBottomColor: passwordError ? 'var(--error, #ffb4ab)' : 'var(--outline-variant)',
                borderBottomWidth: '1px',
              }}
            >
              <span className="material-symbols-outlined absolute left-0 text-[20px]" style={{ color: 'var(--accent-color)' }}>
                lock
              </span>
              <input
                id="creed"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••••••"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={passwordError ? 'creed-error' : undefined}
                className="w-full bg-transparent border-none py-4 pl-8 focus:ring-0 font-label-sm tracking-widest text-white placeholder:text-white/30 outline-none"
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (passwordError) setPasswordError(''); setApiError(''); }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="material-symbols-outlined transition-colors cursor-pointer"
                style={{ color: 'var(--outline-variant)' }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'visibility_off' : 'visibility'}
              </button>
            </div>
            {passwordError && (
              <p id="creed-error" className="font-label-sm text-[10px] uppercase tracking-widest" style={{ color: 'var(--error, #ffb4ab)' }}>
                {passwordError}
              </p>
            )}
          </div>

          {/* Password strength */}
          <div className="flex gap-1 h-1.5 w-full">
            {[1, 2, 3].map((lvl) => (
              <div
                key={lvl}
                className={`flex-1 transition-all duration-300 ${strength >= lvl ? strengthColors[strength] : 'bg-surface-container-highest opacity-40'}`}
              />
            ))}
          </div>

          <div className="space-y-6 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="shimmer-btn w-full font-headline-lg text-[18px] py-5 px-8 flex justify-between items-center group active:scale-95 transition-transform duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--primary-color)', color: 'var(--on-primary-color)' }}
            >
              <span className="font-black uppercase tracking-widest">
                {isLoading ? 'MANIFESTING...' : 'MANIFEST SPIRIT'}
              </span>
              {isLoading ? (
                <span className="material-symbols-outlined animate-spin" style={{ color: 'var(--on-primary-color)' }}>autorenew</span>
              ) : (
                <span className="material-symbols-outlined group-hover:translate-x-2 transition-transform" style={{ color: 'var(--on-primary-color)' }}>bolt</span>
              )}
            </button>

            <div className="flex items-center gap-4 py-2">
              <div className="h-[1px] flex-1" style={{ backgroundColor: 'var(--outline-variant)', opacity: 0.3 }} />
              <span className="font-label-sm text-[10px]" style={{ color: 'var(--outline)' }}>OR RECRUIT</span>
              <div className="h-[1px] flex-1" style={{ backgroundColor: 'var(--outline-variant)', opacity: 0.3 }} />
            </div>

            <button
              type="button"
              className="w-full border font-label-sm py-4 uppercase tracking-[0.2em] transition-all duration-300 flex justify-center items-center gap-2 group"
              style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 188, 124, 0.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              onClick={() => router.push('/auth/signup')}
            >
              Create New Apprentice Scroll
              <span className="material-symbols-outlined text-[18px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--accent-color)' }}>
                arrow_forward
              </span>
            </button>
          </div>
        </form>

        <footer className="pt-8 text-center">
          <p className="font-label-sm text-[10px] tracking-wider" style={{ color: 'var(--on-surface-variant)', opacity: 0.4 }}>
            SECURED BY THE CORPS ENCRYPTION • TAISHO ERA 11.0.4
          </p>
        </footer>
      </div>

      <div className="absolute top-8 right-8 flex gap-4 opacity-50">
        <div className="flex flex-col items-end">
          <span className="font-label-sm text-[10px]" style={{ color: 'var(--accent-color)' }}>STATUS</span>
          <span className="font-label-sm text-[12px]" style={{ color: 'var(--on-surface)' }}>HASHIRA_READY</span>
        </div>
      </div>
    </section>
  );
}
