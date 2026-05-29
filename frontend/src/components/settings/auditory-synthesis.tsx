'use client';

import { useState } from 'react';

export default function AuditorySynthesis() {
  const [battleOstEnabled, setBattleOstEnabled] = useState(true);
  const [bladeSfxEnabled, setBladeSfxEnabled] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(60);
  const [effectGain, setEffectGain] = useState(100);

  return (
    <section className="glass-panel p-8">
      <h3 className="font-headline-lg text-xl text-primary mb-6 flex items-center gap-3 transition-colors">
        <span className="material-symbols-outlined">volume_up</span>
        <span className="tracking-widest uppercase text-sm">Auditory Synthesis</span>
      </h3>
      <div className="space-y-4">
        <div className={`flex items-center justify-between p-4 bg-primary/5 border-l-4 border-primary transition-all duration-500`}>
          <div>
            <h4 className="font-label-sm text-[11px] text-white uppercase tracking-widest">Battle OST: Gurenge Remix</h4>
            <p className="text-[10px] text-on-surface-variant mt-1">Symphonic energy for peak focus.</p>
          </div>
          <div className={`toggle-switch ${battleOstEnabled ? 'active' : ''}`} onClick={() => setBattleOstEnabled(!battleOstEnabled)}>
            <div className="toggle-knob"></div>
          </div>
        </div>
        <div className="flex items-center justify-between p-4 bg-surface-container-low border border-outline-variant/30">
          <div>
            <h4 className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-widest">Blade SFX Feedback</h4>
            <p className="text-[10px] text-on-surface-variant mt-1">Sharp audio cues on interface interaction.</p>
          </div>
          <div className={`toggle-switch ${bladeSfxEnabled ? 'active' : ''}`} onClick={() => setBladeSfxEnabled(!bladeSfxEnabled)}>
            <div className="toggle-knob"></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 pt-4">
          <div>
            <div className="flex justify-between mb-3">
              <label className="font-label-sm text-[10px] uppercase text-on-surface-variant tracking-widest">Ambient Volume</label>
              <span className="font-label-sm text-[10px] text-primary transition-colors">{ambientVolume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={ambientVolume}
              onChange={(e) => setAmbientVolume(Number(e.target.value))}
              className="custom-slider"
            />
          </div>
          <div>
            <div className="flex justify-between mb-3">
              <label className="font-label-sm text-[10px] uppercase text-on-surface-variant tracking-widest">Effect Gain</label>
              <span className="font-label-sm text-[10px] text-primary transition-colors">{effectGain}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={effectGain}
              onChange={(e) => setEffectGain(Number(e.target.value))}
              className="custom-slider"
            />
          </div>
        </div>
      </div>
    </section>
  );
}