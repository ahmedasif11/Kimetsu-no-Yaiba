'use client'

import Link from 'next/link'

export default function FinalCTA() {
  return (
    <section className="relative py-32 text-center px-margin-mobile bg-surface-dim">
      {/* Theme‑aware background overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{ backgroundColor: 'var(--primary-color)', opacity: 0.1 }}
      />
      <div className="relative z-10 max-w-2xl mx-auto">
        <h2 className="font-display-xl text-5xl mb-6 text-on-surface">READY TO AWAKEN?</h2>
        <p className="font-body-md text-lg text-on-surface-variant mb-10">
          Pick a breathing style, drill it until the study notes stick, then carry that form into a boss fight.
        </p>
        <div className="inline-block relative p-1 bg-gradient-to-r from-primary via-secondary to-tertiary rounded-lg">
          <Link
            href="/auth/signup"
            className="block bg-surface-dim hover:bg-transparent transition-colors px-16 py-6 font-display-xl text-2xl font-black uppercase tracking-widest rounded-lg"
            style={{ color: 'var(--primary-color)' }}
          >
            START YOUR TRAINING
          </Link>
        </div>
      </div>
    </section>
  )
}