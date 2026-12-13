'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { DEFAULT_PLAYER, SLAYER_RANKS, type PlayerProfile } from '@/lib/types/player';
import { resolveImageSrc } from '@/lib/constants/assets';
import { useAuth } from '@/components/providers/auth-provider';
import { userApi } from '@/lib/api';

interface PlayerContextType {
  player: PlayerProfile;
  addXP: (amount: number) => void;
  takeDamage: (amount: number) => void;
  updatePlayer: (updates: Partial<PlayerProfile>) => void;
  resetToDefault: () => void;
  syncFromServer: () => Promise<void>;
  isLoading: boolean;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const STORAGE_KEY = 'kng-player-v2';

function buildPlayerFromAuth(authUser: NonNullable<ReturnType<typeof useAuth>['user']>): PlayerProfile {
  const rankInfo = SLAYER_RANKS[authUser.level] ?? { rank: authUser.rank ?? 'Mizunoto', rankNumeric: authUser.rankNumeric ?? 1 };
  return {
    ...DEFAULT_PLAYER,
    id:                authUser.id,
    slayerName:        authUser.slayerName,
    avatarUrl:         resolveImageSrc(authUser.avatarUrl),
    bannerUrl:         resolveImageSrc(authUser.bannerUrl),
    breathingStyle:    (authUser.breathingStyle as 'flame' | 'water' | 'sun') || 'flame',
    affiliation:       authUser.affiliation || DEFAULT_PLAYER.affiliation,
    title:             authUser.title || DEFAULT_PLAYER.title,
    level:             authUser.level ?? 1,
    xp:                authUser.xp ?? 0,
    xpInLevel:         authUser.xpInLevel ?? 0,
    xpToNextLevel:     authUser.xpToNextLevel ?? 500,
    rank:              rankInfo.rank,
    rankNumeric:       rankInfo.rankNumeric,
    spiritEnergy:      authUser.spiritEnergy ?? 100,
    maxSpiritEnergy:   authUser.maxSpiritEnergy ?? 100,
    // Combat stats — served from DB, not overridden by local storage
    demonsSlain:       authUser.demonsSlain ?? 0,
    duelsWon:          authUser.duelsWon ?? 0,
    missionsCleared:   authUser.missionsCleared ?? 0,
    totalBattles:      authUser.totalBattles ?? 0,
    // Progression metrics
    breathingMastery:  authUser.breathingMastery ?? 10,
    concentration:     authUser.concentration ?? 10,
    vitalityLevel:     authUser.vitalityLevel ?? 20,
    legendaryFeat:     authUser.legendaryFeat ?? DEFAULT_PLAYER.legendaryFeat,
  };
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { user: authUser, isLoading: authLoading } = useAuth();
  const [player, setPlayer] = useState<PlayerProfile>(DEFAULT_PLAYER);
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Build player from auth user when auth resolves
  useEffect(() => {
    if (authLoading) return;

    if (authUser) {
      const serverPlayer = buildPlayerFromAuth(authUser);
      setPlayer(serverPlayer);
    } else {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setPlayer({ ...DEFAULT_PLAYER, ...JSON.parse(raw) });
        else setPlayer(DEFAULT_PLAYER);
      } catch {
        setPlayer(DEFAULT_PLAYER);
      }
    }

    setIsLoading(false);
    setInitialized(true);
  }, [authUser, authLoading]);

  // Persist only spirit energy + xp locally (non-critical, server is source of truth)
  useEffect(() => {
    if (initialized && !isLoading && authUser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        email:        authUser.email,
        spiritEnergy: player.spiritEnergy,
        xp:           player.xp,
      }));
    }
  }, [player.spiritEnergy, player.xp, isLoading, initialized, authUser]);

  /**
   * Re-fetch the full player profile from /users/stats and /auth/me.
   * Call this after a battle or training session to update combat stats.
   */
  const syncFromServer = useCallback(async () => {
    try {
      const res = await userApi.getStats();
      const stats = res.data.data;
      setPlayer((prev) => ({
        ...prev,
        demonsSlain:      stats.demonsSlain,
        duelsWon:         stats.duelsWon,
        missionsCleared:  stats.missionsCleared,
        totalBattles:     stats.totalBattles,
        breathingMastery: stats.breathingMastery,
        concentration:    stats.concentration,
        vitalityLevel:    stats.vitalityLevel,
        level:            stats.level,
        xp:               stats.xp,
        xpInLevel:        stats.xpInLevel,
        xpToNextLevel:    stats.xpToNextLevel,
        rank:             stats.rank,
        rankNumeric:      SLAYER_RANKS[stats.level]?.rankNumeric ?? prev.rankNumeric,
      }));
    } catch {
      // Server unavailable — current in-memory state remains
    }
  }, []);

  const addXP = useCallback((amount: number) => {
    setPlayer((prev) => {
      const newXp = prev.xp + amount;
      const leveledUp = newXp >= prev.xpToNextLevel;
      const newLevel = leveledUp ? Math.min(prev.level + 1, 10) : prev.level;
      const rankInfo = SLAYER_RANKS[newLevel] ?? { rank: prev.rank, rankNumeric: prev.rankNumeric };

      if (leveledUp) {
        window.setTimeout(() => {
          toast.success(`Level Up! You are now ${rankInfo.rank} — Lv.${newLevel}`, { duration: 4000 });
        }, 100);
      }

      return {
        ...prev,
        xp:            leveledUp ? Math.max(0, newXp - prev.xpToNextLevel) : newXp,
        xpToNextLevel: leveledUp ? Math.round(prev.xpToNextLevel * 1.4) : prev.xpToNextLevel,
        level:         newLevel,
        rank:          rankInfo.rank,
        rankNumeric:   rankInfo.rankNumeric,
      };
    });
  }, []);

  const takeDamage = useCallback((amount: number) => {
    setPlayer((prev) => ({
      ...prev,
      spiritEnergy: Math.max(0, prev.spiritEnergy - amount),
    }));
  }, []);

  const updatePlayer = useCallback((updates: Partial<PlayerProfile>) => {
    setPlayer((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetToDefault = useCallback(() => {
    setPlayer(DEFAULT_PLAYER);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <PlayerContext.Provider value={{ player, addXP, takeDamage, updatePlayer, resetToDefault, syncFromServer, isLoading }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
