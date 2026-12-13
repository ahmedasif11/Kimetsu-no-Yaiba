'use client';

import { useState } from 'react';
import LeftPanel from './left-panel';
import PhaseIdentity from './phase-identity';
import PhaseCharacter from './phase-character';
import PhaseSynthesis from './phase-synthesis';
import { FormData } from './types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function RegisterForm() {
  const [phase, setPhase] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    moniker: '',
    email: '',
    password: '',
    confirmPassword: '',
    breathingStyle: null,
    affiliation: null,
    slayerTitle: null,
    auraIntensity: 75,
    backgroundBloom: 40,
    selectedBanner: null,
    avatarFile: null,
  });

  const updateForm = (data: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const nextPhase = () => setPhase((p) => Math.min(p + 1, 3));
  const prevPhase = () => setPhase((p) => Math.max(p - 1, 1));

  const handleSubmit = () => {
    // Final submission logic
    alert('Cadet Initialized. Welcome to the Corps.');

  };

  return (
    <main className="relative z-10 pt-32 pb-20 px-margin-mobile md:px-margin-desktop flex justify-center items-center min-h-screen">
      <div className="w-full max-w-6xl grid md:grid-cols-12 gap-8 items-start">
        {/* Left persistent panel */}
        <div className="md:col-span-4 space-y-8 sticky top-32">
          <LeftPanel phase={phase} formData={formData} />
        </div>

        {/* Right dynamic form */}
        <div className="md:col-span-8 glass-panel p-8 md:p-10 bg-surface-container/60 shadow-2xl relative overflow-hidden min-h-[700px] flex flex-col">
          <div className="absolute -right-10 -bottom-10 opacity-5 pointer-events-none select-none text-[240px] font-black text-on-surface">
            鬼
          </div>
          <div className="relative z-10 flex-grow">
            {phase === 1 && (
              <PhaseIdentity formData={formData} updateForm={updateForm} />
            )}
            {phase === 2 && (
              <PhaseCharacter formData={formData} updateForm={updateForm} />
            )}
            {phase === 3 && (
              <PhaseSynthesis formData={formData} updateForm={updateForm} />
            )}
          </div>

          <div className="pt-10 mt-auto border-t border-outline-variant/10">
            <Button
              onClick={phase === 3 ? handleSubmit : nextPhase}
              className="shimmer-btn w-full py-5 bg-primary text-on-primary font-headline-lg text-headline-lg-mobile uppercase tracking-tighter flex items-center justify-center gap-4 hover:bg-inverse-primary transition-all active:scale-95"
            >
              <span>
                {phase === 1 && 'MANIFEST DESTINY'}
                {phase === 2 && 'FINALIZE SYNTHESIS'}
                {phase === 3 && 'COMMENCE SOUL LINK'}
              </span>
              <span className="material-symbols-outlined transition-transform group-hover/btn:translate-x-2">
                {phase === 1 && 'swords'}
                {phase === 2 && 'bolt'}
                {phase === 3 && 'link'}
              </span>
            </Button>
            <p className="mt-6 text-center text-on-surface-variant/50 font-label-sm text-[10px] uppercase">
              By entering, you accept the Hashira Code and the Gakusha Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}