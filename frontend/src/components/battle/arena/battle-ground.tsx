// src/components/battle/BattleBackground.tsx
'use client';

import { useEffect, useRef } from 'react';

export default function BattleBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const createEmber = () => {
      const ember = document.createElement('div');
      ember.className = 'ember';
      const size = Math.random() * 2 + 1;
      const startX = Math.random() * window.innerWidth;
      const duration = Math.random() * 3000 + 2000;
      const drift = (Math.random() - 0.5) * 150;

      ember.style.width = `${size}px`;
      ember.style.height = `${size}px`;
      ember.style.left = `${startX}px`;
      ember.style.top = `${window.innerHeight + 10}px`;
      container.appendChild(ember);

      const animation = ember.animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 0.6 },
          { transform: `translate(${drift}px, -${window.innerHeight + 20}px) scale(0)`, opacity: 0 },
        ],
        { duration, easing: 'ease-out' }
      );
      animation.onfinish = () => ember.remove();
    };

    const interval = setInterval(createEmber, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div className="fixed inset-0 left-64 z-0 pointer-events-none">
        <img
          alt="Battle Arena"
          className="w-full h-full object-cover opacity-20 mix-blend-screen scale-110 blur-[2px]"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbpUyz3zWP0s9GxpT1v8C_vZQp8BNxzd0fXQerVsXDxFGwq9GbhXQURxNh91obrRuMK6CNY3-JbKLZuJ5VyrrqsYZ6dElAGBO3KLdbVpV8zEyi93moGlHXkwwCyx_7xz9RUiUbFZxyI7QhkTN8_fV0YpmIh8_wHjyuHXuY8g4Kty_s5SNd5mkRJHFwGScPU2oLXEjdCHH2z14Bi_RDass6MSsjL2DOT4ZR6Q0uvD4QKiKmenUA9gnhnsbAHBdbet8ZFOTrkmxXcK7j"
        />
      </div>
      <div ref={containerRef} className="fixed inset-0 left-64 z-0 pointer-events-none" />
    </>
  );
}