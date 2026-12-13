'use client';

import { useState } from 'react';
import { useTheme } from '@/components/shared/theme-provider';
import { ThemeData } from './types';

const themes: Record<string, ThemeData> = {
  flame: {
    name: 'FLAME',
    primary: '#ff544a',
    onPrimary: '#690005',
    accent: '#fe9400',
    glow: 'rgba(255, 84, 74, 0.3)',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANvTLA4cygLRNNCeO1XqdOYvdjDkMj5sc8TXVQyBRE2cPVUIFWOAYKReN2GYi5u8s-2NRD0HE9HB_t4H8pDdlujA5hVZpeRm_2kddwnuFoCQPBt5s7tEvYHhkF2p65JXFNaFBILIZD-SoF2XC3Svx9Q1ZtBpASB0jFDqudZrNtbjJFbtfpJRqZXEdPDTQlcpMdIRPGWNfCR4RJwOc7qJhcBDt66qcRt3epxdp54QYiXU5QCr3qME4ta8cbV8wVR9KG5tz-GiHcy1K7',
  },
  water: {
    name: 'WATER',
    primary: '#4cd6ff',
    onPrimary: '#003543',
    accent: '#b7eaff',
    glow: 'rgba(76, 214, 255, 0.3)',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkGWvfzniKofrF9q9OsgQ6a3S2_oDplPN8HRo00wLM72_JJqy7-_cJlwPwxPTeDGzrk_2SJozTEm4sbDyVMtLWYuUl5G6Pc7TW24zXUbdZj8vvtEUmh6Ju-7ouV-LbeqwIDpYTIhzL7m7TaCwFDU12XwVbaOC_tgj7ZFzUOoZlHcx3x-zZMPMBapGwyLyxSiVp16FYGTcgUye8zEX4YRI0mthhBRqtWG_rtzPopaTOyH06hSEqvdguv3n0gc92TlfNIUg3GkHmi7kM',
  },
  sun: {
    name: 'SUN',
    primary: '#ffbc7c',
    onPrimary: '#4b2800',
    accent: '#ffb4ab',
    glow: 'rgba(255, 188, 124, 0.25)',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANvTLA4cygLRNNCeO1XqdOYvdjDkMj5sc8TXVQyBRE2cPVUIFWOAYKReN2GYi5u8s-2NRD0HE9HB_t4H8pDdlujA5hVZpeRm_2kddwnuFoCQPBt5s7tEvYHhkF2p65JXFNaFBILIZD-SoF2XC3Svx9Q1ZtBpASB0jFDqudZrNtbjJFbtfpJRqZXEdPDTQlcpMdIRPGWNfCR4RJwOc7qJhcBDt66qcRt3epxdp54QYiXU5QCr3qME4ta8cbV8wVR9KG5tz-GiHcy1K7',
  },
};

export default function AuraManifest() {
  const { theme, setTheme } = useTheme();
  const [auraIntensity, setAuraIntensity] = useState(85);
  const [backgroundBloom, setBackgroundBloom] = useState(40);

  return (
    <section className="glass-panel p-8 relative overflow-hidden">
      <div className="scanline" />
      <h3 className="font-headline-lg text-xl text-primary mb-6 flex items-center gap-3 transition-colors">
        <span className="material-symbols-outlined">auto_awesome</span>
        <span className="tracking-widest uppercase text-sm">Aura Manifest</span>
      </h3>
      <div className="grid grid-cols-3 gap-3">
        {Object.entries(themes).map(([key, t]) => (
          <button
            key={key}
            className={`style-card border border-outline-variant/30 p-4 transition-all text-left group ${theme === key ? 'active' : ''}`}
            onClick={() => setTheme(key as any)}
          >
            <div className="h-24 bg-surface-container-highest mb-3 overflow-hidden relative">
              <img
                alt={t.name}
                className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700"
                src={t.image}
              />
            </div>
            <span className="font-label-sm text-[10px] tracking-widest uppercase">{t.name}</span>
          </button>
        ))}
      </div>
      <div className="mt-8 space-y-6">
        <div>
          <div className="flex justify-between mb-3">
            <label className="font-label-sm text-[10px] uppercase text-on-surface-variant tracking-widest">Aura Intensity</label>
            <span className="font-label-sm text-[10px] text-primary transition-colors">{auraIntensity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={auraIntensity}
            onChange={(e) => setAuraIntensity(Number(e.target.value))}
            className="custom-slider"
          />
        </div>
        <div>
          <div className="flex justify-between mb-3">
            <label className="font-label-sm text-[10px] uppercase text-on-surface-variant tracking-widest">Background Bloom</label>
            <span className="font-label-sm text-[10px] text-primary transition-colors">{backgroundBloom}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={backgroundBloom}
            onChange={(e) => setBackgroundBloom(Number(e.target.value))}
            className="custom-slider"
          />
        </div>
      </div>
    </section>
  );
}