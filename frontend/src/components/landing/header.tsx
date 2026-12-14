'use client'

import { useRouter } from 'next/navigation';

export default function Header() {
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop h-20 bg-black/60 backdrop-blur-xl border-b border-outline-variant shadow-[0_0_15px_rgba(255,84,74,0.2)]">
      <div className="font-display-xl text-headline-lg font-black text-primary drop-shadow-[0_0_8px_rgba(255,180,171,0.6)] uppercase tracking-tighter">
        KIMETSU NO GAKUSHA
      </div>

      <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-end">
        <button
          onClick={() => router.push('/auth/signup')}
          className="px-4 sm:px-6 py-2 font-label-sm font-bold uppercase tracking-wider transition-all duration-200 hover:brightness-110 hover:scale-[0.98] active:scale-95"
          style={{
            backgroundColor: 'var(--primary-color)',
            color: 'var(--on-primary-color)',
          }}
        >
          ENROLL NOW
        </button>
      </div>
    </header>
  )
}
