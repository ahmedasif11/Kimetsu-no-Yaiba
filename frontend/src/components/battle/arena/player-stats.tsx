'use client';

/**
 * PLAYER STATS BAR
 * ─────────────────────────────────────────────────────────────────
 * Shows HP, Spirit Energy, and ability buttons with cooldowns.
 *
 * Volt Dash  — costs 2 Spirit, 3-turn cooldown (Lv1+)
 * Sun Burst  — costs 6 Spirit (full bar), 8-turn cooldown (Lv3+)
 *
 * Strategic design: abilities are powerful but limited.
 * - Can't spam Volt Dash — must charge 2 spirit via correct answers first
 * - Sun Burst requires full spirit (6 correct without using Volt Dash)
 * - After Sun Burst you're spirit-empty for 6+ turns before recharging
 *
 * API integration (uncomment when backend is ready):
 *   // Props come from battle session state managed by the arena
 */

import type { PlayerProfile } from '@/lib/types/player';
import SafeAvatar from '@/components/shared/safe-avatar';
import { VOLT_DASH_SPIRIT_COST, SUN_BURST_SPIRIT_COST } from '@/lib/battle/battle-engine';

export default function PlayerStats({
  player,
  playerHP,
  maxPlayerHP,
  spiritEnergy,
  maxSpirit,
  voltDashCooldown,
  sunBurstCooldown,
  canVoltDash,
  canSunBurst,
  sunBurstUnlocked,
  onVoltDash,
  onSunBurst,
}: {
  player: PlayerProfile;
  playerHP: number;
  maxPlayerHP: number;
  spiritEnergy: number;
  maxSpirit: number;
  voltDashCooldown: number;
  sunBurstCooldown: number;
  canVoltDash: boolean;
  canSunBurst: boolean;
  sunBurstUnlocked: boolean;
  onVoltDash: () => void;
  onSunBurst: () => void;
}) {
  const hpPct = (playerHP / maxPlayerHP) * 100;
  const isLowHP = hpPct < 30;

  return (
    <div className="bg-surface-container-low/80 backdrop-blur-xl border-t border-primary/20 rounded-t-2xl p-4 md:p-5 mx-[-16px]">
      <div className="flex flex-col lg:flex-row justify-between items-center gap-5 max-w-6xl mx-auto">

        {/* ── Player info + HP ─────────────────────────────────── */}
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative h-14 w-14 border-2 border-primary rotate-45 overflow-hidden flex-shrink-0">
            <div className="-rotate-45 h-20 w-20 absolute -top-3 -left-3">
              <SafeAvatar
                alt="Player"
                className="w-full h-full object-cover"
                src={player.avatarUrl}
              />
            </div>
            {isLowHP && (
              <div className="absolute inset-0 bg-error/20 animate-pulse" />
            )}
          </div>

          <div className="space-y-1.5 min-w-[220px] md:min-w-[280px]">
            {/* Name + HP value */}
            <div className="flex justify-between items-end">
              <span className="font-label-sm text-on-surface uppercase font-bold tracking-widest text-[9px]">
                {player.slayerName}
              </span>
              <span className={`font-label-sm text-[9px] ${isLowHP ? 'text-error animate-pulse' : 'text-primary'}`}>
                {Math.round(playerHP)}/{maxPlayerHP} HP
              </span>
            </div>

            {/* HP bar */}
            <div className="h-2 w-full bg-surface-container-highest border border-outline-variant/20 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${isLowHP ? 'bg-error shadow-[0_0_8px_rgba(255,80,80,0.6)]' : 'bg-primary shadow-[0_0_8px_var(--glow-color)]'}`}
                style={{ width: `${hpPct}%` }}
              />
            </div>

            {/* Spirit Energy */}
            <div className="flex justify-between items-center mt-1">
              <span className="font-label-sm text-tertiary uppercase font-bold tracking-widest text-[8px]">
                Spirit Energy
              </span>
              <span className="font-label-sm text-tertiary text-[8px]">
                {spiritEnergy}/{maxSpirit}
              </span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: maxSpirit }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 transition-all duration-300 rounded-[1px] ${
                    i < spiritEnergy
                      ? 'bg-tertiary shadow-[0_0_6px_rgba(76,214,255,0.5)]'
                      : 'bg-tertiary/15 border border-tertiary/20'
                  }`}
                />
              ))}
            </div>

            {/* Low HP warning */}
            {isLowHP && (
              <p className="font-label-sm text-[8px] text-error uppercase tracking-widest animate-pulse">
                ⚠ CRITICAL HP — USE ABILITIES
              </p>
            )}
          </div>
        </div>

        {/* ── Ability buttons ───────────────────────────────────── */}
        <div className="flex gap-3 w-full lg:w-auto">

          {/* VOLT DASH */}
          <AbilityButton
            label="Special Skill"
            name="VOLT DASH"
            description={`${VOLT_DASH_SPIRIT_COST} Spirit · 3-turn CD · 15% boss damage`}
            canUse={canVoltDash}
            cooldown={voltDashCooldown}
            spiritRequired={VOLT_DASH_SPIRIT_COST}
            currentSpirit={spiritEnergy}
            colorClass="border-secondary text-secondary hover:bg-secondary hover:text-on-secondary"
            activeGlow="shadow-[0_0_15px_rgba(76,214,255,0.4)]"
            onClick={onVoltDash}
          />

          {/* SUN BURST */}
          <AbilityButton
            label="Ultimate Art"
            name="SUN BURST"
            description={
              !sunBurstUnlocked
                ? 'Unlock at Level 3'
                : `${SUN_BURST_SPIRIT_COST} Spirit (full) · 8-turn CD · 25% dmg + heal`
            }
            canUse={canSunBurst}
            cooldown={sunBurstCooldown}
            spiritRequired={SUN_BURST_SPIRIT_COST}
            currentSpirit={spiritEnergy}
            locked={!sunBurstUnlocked}
            colorClass="border-primary text-on-primary bg-primary shimmer-effect"
            activeGlow="shadow-[0_0_20px_var(--glow-color)]"
            onClick={onSunBurst}
            isUltimate
          />
        </div>
      </div>
    </div>
  );
}

// ── Ability Button Sub-component ───────────────────────────────────
function AbilityButton({
  label,
  name,
  description,
  canUse,
  cooldown,
  spiritRequired,
  currentSpirit,
  locked = false,
  colorClass,
  activeGlow,
  onClick,
  isUltimate = false,
}: {
  label: string;
  name: string;
  description: string;
  canUse: boolean;
  cooldown: number;
  spiritRequired: number;
  currentSpirit: number;
  locked?: boolean;
  colorClass: string;
  activeGlow: string;
  onClick: () => void;
  isUltimate?: boolean;
}) {
  const spiritShort = currentSpirit < spiritRequired && cooldown === 0 && !locked;
  const reason =
    locked       ? 'LOCKED' :
    cooldown > 0 ? `${cooldown}T CD` :
    spiritShort  ? `${spiritRequired - currentSpirit} MORE SPIRIT` :
    null;

  return (
    <button
      type="button"
      aria-label={`${name}. ${description}`}
      onClick={canUse ? onClick : undefined}
      disabled={!canUse}
      className={`group flex-1 lg:min-w-[170px] relative px-5 py-3 border-2 overflow-hidden active:scale-95 transition-all ${colorClass} ${canUse ? `${activeGlow} hover:brightness-110` : 'opacity-50 cursor-not-allowed grayscale'}`}
    >
      {/* Cooldown/status overlay */}
      {!canUse && reason && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <span className="font-label-sm text-[9px] text-white uppercase tracking-widest font-black">
            {reason}
          </span>
        </div>
      )}

      {/* Cooldown pip bar */}
      {cooldown > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-outline/20">
          <div
            className="h-full bg-outline/60 transition-all duration-300"
            style={{ width: `${(cooldown / (isUltimate ? 8 : 3)) * 100}%` }}
          />
        </div>
      )}

      <div className="relative flex flex-col items-center z-0">
        <span className={`font-label-sm text-[8px] mb-0.5 uppercase ${isUltimate ? 'text-on-primary/80' : ''}`}>
          {label}
        </span>
        <span className={`font-headline-lg font-black tracking-[0.1em] text-sm ${isUltimate ? 'text-on-primary italic' : ''}`}>
          {name}
        </span>
        <span className={`font-label-sm text-[7px] mt-0.5 opacity-70 text-center leading-tight ${isUltimate ? 'text-on-primary/60' : ''}`}>
          {description}
        </span>
      </div>
    </button>
  );
}
