'use client';

import { useState } from 'react';
import { useTheme } from '@/components/shared/theme-provider';
import { usePlayer } from '@/components/providers/player-provider';

const BREATHING_LABELS: Record<string, string> = {
  sun: 'Sun Breathing',
  water: 'Water Breathing',
  flame: 'Flame Breathing',
};

type InventoryItem = { id: string; name: string; qty: number; icon: string };

const INVENTORY: InventoryItem[] = [
  { id: 'wisteria', name: 'Wisteria Bombs', qty: 5, icon: 'local_florist' },
  { id: 'talisman', name: 'Spirit Talisman', qty: 3, icon: 'auto_fix_high' },
  { id: 'potion', name: 'Recovery Potion', qty: 2, icon: 'water_drop' },
  { id: 'nichirin', name: 'Nichirin Fragment', qty: 1, icon: 'diamond' },
];

export default function StatusBar() {
  const { theme } = useTheme();
  const { player } = usePlayer();
  const [showInventory, setShowInventory] = useState(false);

  const breathingStyle = BREATHING_LABELS[theme] ?? 'Flame Breathing';

  const healthPct = Math.max(0, Math.min(100, (player.spiritEnergy / player.maxSpiritEnergy) * 100));
  const healthBars = Math.round((healthPct / 100) * 6);
  const spiritBars = 4; // spirit always full at rest

  return (
    <>
      <div className="mt-12 glass-panel p-8 flex flex-wrap justify-between items-center gap-8 border-outline-variant/20 shadow-2xl">
        <div className="flex items-center gap-10">
          {/* Health Status */}
          <div className="flex flex-col">
            <span className="font-label-sm text-[10px] text-primary uppercase mb-2 tracking-widest">Health Status</span>
            <div className="flex gap-1.5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-2 transition-all duration-500 ${i < healthBars ? 'bg-primary' : 'bg-white/10'}`}
                />
              ))}
            </div>
          </div>

          <div className="w-px h-10 bg-white/10" />

          {/* Spirit Gauge */}
          <div className="flex flex-col">
            <span className="font-label-sm text-[10px] text-tertiary uppercase mb-2 tracking-widest">Spirit Gauge</span>
            <div className="flex gap-1.5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-2 ${i < spiritBars ? 'bg-tertiary' : 'bg-tertiary/20'}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <span className="font-label-sm text-xs text-on-surface-variant tracking-widest">
            Current Breathing Style:{' '}
            <span className="text-primary font-bold uppercase">{breathingStyle}</span>
          </span>
          <button
            onClick={() => setShowInventory(true)}
            className="bg-transparent border border-primary/40 text-primary px-8 py-3 font-label-sm text-xs hover:bg-primary/10 transition-colors uppercase tracking-[0.2em] active:scale-95"
          >
            Check Inventory
          </button>
        </div>
      </div>

      {/* Inventory Modal */}
      {showInventory && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-8">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" onClick={() => setShowInventory(false)} />
          <div className="glass-panel w-full max-w-lg p-8 relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-lg text-2xl text-primary tracking-widest uppercase">INVENTORY</h3>
              <button
                className="material-symbols-outlined text-on-surface-variant hover:text-white"
                onClick={() => setShowInventory(false)}
              >
                close
              </button>
            </div>
            <div className="space-y-3">
              {INVENTORY.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-surface-container-high/40 border border-outline-variant/30 hover:border-primary/40 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-primary">{item.icon}</span>
                    <span className="font-label-sm text-[11px] text-white uppercase tracking-widest">{item.name}</span>
                  </div>
                  <span className="font-headline-lg text-primary text-[18px]">×{item.qty}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowInventory(false)}
              className="mt-6 w-full py-3 bg-primary text-on-primary font-label-sm uppercase tracking-widest primary-glow active:scale-95 transition-all"
            >
              Close Inventory
            </button>
          </div>
        </div>
      )}
    </>
  );
}
