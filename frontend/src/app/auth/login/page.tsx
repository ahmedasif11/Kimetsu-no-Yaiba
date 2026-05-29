'use client';

import EnrollmentForm from '@/components/entrance/enrollment-form';
import { useEffect, useRef } from 'react';

export default function Login() {
  const emberContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const createEmber = () => {
      if (!emberContainerRef.current) return;
      const ember = document.createElement('div');
      ember.className = 'ember';
      const size = Math.random() * 4 + 2;
      const startX = Math.random() * 100;
      const duration = Math.random() * 5 + 5;
      const delay = Math.random() * 5;
      ember.style.width = `${size}px`;
      ember.style.height = `${size}px`;
      ember.style.left = `${startX}vw`;
      ember.style.animationDuration = `${duration}s`;
      ember.style.animationDelay = `-${delay}s`;
      const hue = Math.floor(Math.random() * 20);
      ember.style.backgroundColor = `hsl(${hue}, 100%, 60%)`;
      ember.style.boxShadow = `0 0 10px hsl(${hue}, 100%, 50%)`;
      emberContainerRef.current.appendChild(ember);
      setTimeout(() => ember.remove(), (duration + delay) * 1000);
    };

    for (let i = 0; i < 30; i++) createEmber();
    const interval = setInterval(createEmber, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-surface-dim">
      {/* Atmospheric layers */}
      <div ref={emberContainerRef} className="fixed inset-0 pointer-events-none z-0" />
      <div className="fixed inset-0 z-0 asanoha-pattern pointer-events-none" />
      <div className="fixed inset-0 z-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80 pointer-events-none" />

      <main className="relative z-20 min-h-screen flex flex-col md:flex-row">
        {/* Left side – hero image & branding */}
        <section className="hidden md:flex md:w-1/2 relative overflow-hidden">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6xxORGfRDwdOahGXhhw-ayytNRFJARKLLBReMO-LQQuFJiuulBZPrXlrsKhbAM9XCw2CiJJllkB1n4WVyFZHPY5WDs37O-zKMrQSk_DzE_FPSbi40NLRM_i167-rTpzlU93f7cJ8-k5IuioAEYrSgy-tG-4-2LtgYNElwxia7JrtHdMEhLP8TCH8ZSY0L-UTlsePDGLZ_VEr8oEqlpMaQg2E0oju4wZQwjnLHu7znA0EzXIksjYkpI8PVD92FtNvM1ZQkSfkmVZUV"
            alt="Demon slayer on precipice"
            className="absolute inset-0 w-full h-full object-cover grayscale-[0.4] contrast-[1.2] brightness-[0.7]"
          />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to right, transparent, var(--surface))',
            }}
          />
          <div className="absolute bottom-margin-desktop left-margin-desktop z-30">
            <h1
              className="font-display-xl text-headline-lg font-black uppercase tracking-tighter drop-shadow-2xl"
              style={{ color: 'var(--primary-color)' }}
            >
              KIMETSU NO GAKUSHA
            </h1>
            <p className="font-label-sm text-label-sm uppercase tracking-[0.4em] mt-2 flex items-center gap-2">
              <span
                className="material-symbols-outlined"
                style={{
                  color: 'var(--accent-color)',
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                local_fire_department
              </span>
              <span style={{ color: 'var(--accent-color)' }}>The Path of the Hashira</span>
            </p>
          </div>
          <div className="scanline" />
        </section>

        {/* Right side – enrollment form */}
        <EnrollmentForm />
      </main>
    </div>
  );
}
