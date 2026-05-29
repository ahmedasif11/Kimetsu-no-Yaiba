// src/components/victory/VictoryBackground.tsx
'use client';

import { useEffect, useRef } from 'react';

export default function VictoryBackground() {
  const particleContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = particleContainerRef.current;
    if (!container) return;

    const createParticle = () => {
      const particle = document.createElement('div');
      particle.className = 'spirit-particle';
      const size = Math.random() * 6 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}vw`;
      particle.style.top = `${Math.random() * 100}vh`;
      particle.style.position = 'absolute';
      particle.style.background = `radial-gradient(circle, var(--primary-color) 0%, transparent 70%)`;
      particle.style.borderRadius = '50%';
      particle.style.pointerEvents = 'none';
      particle.style.opacity = '0.6';
      particle.style.zIndex = '5';

      const duration = Math.random() * 6 + 4;
      const translateY = -(Math.random() * 400 + 200);
      particle.animate(
        [
          { transform: 'translateY(0) scale(1)', opacity: 0.4 },
          { transform: `translateY(${translateY}px) scale(0)`, opacity: 0 },
        ],
        {
          duration: duration * 1000,
          iterations: Infinity,
          delay: Math.random() * 5000,
          easing: 'ease-out',
        }
      );
      container.appendChild(particle);
      setTimeout(() => particle.remove(), duration * 1000 + 1000);
    };

    const interval = setInterval(createParticle, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Japanese pattern */}
      <div className="fixed inset-0 japanese-pattern opacity-20 pointer-events-none" />
      {/* Radial gradient overlay */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000_100%)] pointer-events-none" />
      {/* Scanline */}
      <div className="scanline" />
      {/* Hero background image */}
      <div className="fixed inset-0 z-0 opacity-30">
        <img
          alt="A cinematic depiction of victory under a blood-red moon"
          className="w-full h-full object-cover filter grayscale brightness-50 contrast-125"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_kqqlOswqdfJ_RluBs6z8Z7YvLM2uZ-ps1IFEmhFb-loyIFVmEfK2nA5b1EB0gUIRIL_BDIh4OxwQdb2cHGVf2oYySW8DB0KyjjdVZxOBh9KfuEzMT_miQdOSmUNSo8dvuQA9ovkF-HyCTfQjZH1ce2Vg1HcWm4bLn-n2Y6JmBAXISxH_xmEo0N8tbxX61b7-T14zDHLJDNuEqAyw64X8Bn6DhwmDrzc3wupxEIUc_k7v2Zkozu-g3UMdl4DzEQhGr_ZiJUFY73Ol"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>
      {/* Particle container */}
      <div ref={particleContainerRef} className="fixed inset-0 z-5 pointer-events-none overflow-hidden" />
    </>
  );
}