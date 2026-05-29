'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function HeroCard() {
  const [showIntel, setShowIntel] = useState(false);
  const router = useRouter();

  const handleDeploy = () => {
    toast.success('Mission accepted', { description: 'Deploying to battle selection...' });
    setTimeout(() => router.push('/battle'), 300);
  };

  return (
    <div className="relative h-[350px] border border-outline-variant/30 bg-surface-container-lowest/40 backdrop-blur-3xl overflow-hidden p-8 flex flex-col justify-end group shadow-primary/10 transition-all duration-500">
      <div className="scanline" />
      <img
        alt="Main Mission Area"
        className="absolute inset-0 w-full h-full object-cover opacity-30 transition-transform duration-1000 group-hover:scale-110"
        src="https://lh3.googleusercontent.com/aida-public/AB6AXuB5kn6TwrkYBjb4WBpsQt5AIs4NeBKgMCIJp5hywEpO-zB9zc756bWG1nIq-6YsothaQojh5drU-VQgGUwDiRr0ILnCNyEcC-nCXBihqVLhedmLndvLLpU3qVLMZZiat_hRUAt8peReunAYQYNmmGlw_YraTKqcwSSr2I5a_3e0zYv3Jv49StVRMPg0LsRb5XJod86ML85gOlUOMNzvyxvTSQUHjgtRSA3SxAHKoml8npy0DS0iXOlGg7Za3g6Li4xVV-yJC89GR9zn"
      />

      {/* Intel Overlay */}
      <div
        className={`absolute inset-0 z-20 bg-surface-container-lowest/90 backdrop-blur-3xl p-12 transition-all duration-500 flex flex-col justify-center ${
          showIntel ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        }`}
      >
        <div className="flex justify-between items-start mb-8">
          <h3 className="font-headline-lg text-primary tracking-[0.3em] uppercase">Tactical Intelligence Report</h3>
          <button onClick={() => setShowIntel(false)} className="text-on-surface-variant hover:text-white">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-8">
          <div className="space-y-2">
            <p className="font-label-sm text-secondary tracking-widest uppercase text-[10px]">Current Target</p>
            <p className="font-headline-lg text-[18px] text-white">Upper Moon Suppression</p>
          </div>
          <div className="space-y-2">
            <p className="font-label-sm text-primary tracking-widest uppercase text-[10px]">Vulnerabilities</p>
            <p className="font-body-md text-on-surface text-[14px]">Cervical Vertebrae (Neck), Extreme sunlight sensitivity</p>
          </div>
          <div className="space-y-2">
            <p className="font-label-sm text-tertiary tracking-widest uppercase text-[10px]">Historical Data</p>
            <p className="font-body-md text-on-surface text-[14px]">Last encountered at Yoshiwara District</p>
          </div>
        </div>
        <div className="mt-12 border-t border-outline-variant/30 pt-8 flex gap-4 items-center">
          <div className="flex-1 h-1.5 bg-surface-container-highest">
            <div className="h-full bg-primary w-2/3 animate-pulse" />
          </div>
          <p className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-widest">Decrypting further threat levels...</p>
        </div>
        <div className="flex gap-4 mt-8">
          <button
            onClick={handleDeploy}
            className="bg-primary text-on-primary px-8 py-3 font-label-sm tracking-[0.2em] shimmer-btn relative overflow-hidden transition-all active:scale-95 uppercase"
          >
            DEPLOY NOW
          </button>
          <button
            onClick={() => setShowIntel(false)}
            className="border border-outline-variant/40 text-on-surface-variant px-6 py-3 font-label-sm tracking-widest uppercase hover:bg-white/10 transition-all active:scale-95"
          >
            CLOSE
          </button>
        </div>
      </div>

      <div className="relative z-10">
        <span className="inline-block px-3 py-1 bg-primary text-on-primary font-label-sm text-[10px] mb-4 tracking-widest">ACTIVE MISSION</span>
        <h3 className="font-headline-lg text-headline-lg text-white mb-2 tracking-[0.1em] uppercase">UPPER MOON SUPPRESSION</h3>
        <p className="font-body-md text-on-surface-variant max-w-xl tracking-widest">
          Reports of a powerful entity sighted near the Yoshiwara District. All available Hashira are to converge for immediate intervention.
        </p>
        <div className="flex gap-4 mt-6">
          <button
            onClick={handleDeploy}
            className="bg-primary text-on-primary px-8 py-3 font-label-sm tracking-[0.2em] shimmer-btn relative overflow-hidden transition-all active:scale-95 uppercase"
          >
            DEPLOY NOW
          </button>
          <button
            onClick={() => setShowIntel(true)}
            className="border border-on-surface-variant text-on-surface-variant px-8 py-3 font-label-sm tracking-[0.2em] hover:bg-white/10 transition-all active:scale-95 uppercase"
          >
            INTEL LOGS
          </button>
        </div>
      </div>
    </div>
  );
}
