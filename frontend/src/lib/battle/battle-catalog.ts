import type { ApiBattleListItem, Battle } from '@/lib/types/battle';

/** UI-only fields keyed by battle tier (gameplay rules come from the API). */
const PRESENTATION: Record<
  string,
  Pick<Battle, 'name' | 'description' | 'threatLevel' | 'image' | 'buttonText' | 'bossName'>
> = {
  normal: {
    name: 'NORMAL DEMON',
    description: 'Entry Level Hunt',
    threatLevel: 1,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDSuOyVUCsW2QFPuzNXGCsziAYhDmWFT2EiLGxpz6HtHWXgr0YoenwKlERaGj4O-EdpX2XliugnVpQdHMCwfJAe8HlM7UBf4bstUmlRuTuXRJh6tHQXepoZwrv5ttTCK2LtW2EZeNFlLeexJtektgA7uu_ZCIkQD8FdZNcZ-ELUCLLmCtenq5nrsw1z7fSmdz6jkTfd6PhhrRZYddZ7ks0Tb6TbDvVmNqgAFEFGKzqaq88z4tY2ZwInOVt03eaY21VUaxKDXpTKSbY4',
    buttonText: 'DEPLOY BLADE',
    bossName: 'HAND DEMON',
  },
  elite: {
    name: 'ELITE DEMON',
    description: 'Advanced Tactical Strike',
    threatLevel: 2,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBD4AWfZ4BTUd3b20BB1h7PoPZqkvrmjSm2KDUz34qyUuzeKUg_mfDRWNb5gNv3iwqU3FC2S82-pGEX3fZvwRuLDRpmhRUUw_pGsT7E_st4fEUXKF-TvBfvCmlxt6gxqfGNIG_Kd-WDtctAVP18Yezq3FwCKwUnBAlaGtMz61GA8djqRIKUrHv-3rLEbizt7-6TelgHNxmvwsr1lTjr1ZSW_2nHKwhGayIkOG_1k_j-_71fLYVfV12u9Q9dlAY427Xxeh99Oux4AUN',
    buttonText: 'ENTER COMBAT',
    bossName: 'RUI',
  },
  'lower-moon': {
    name: 'LOWER MOON',
    description: 'Twelve Kizuki Ritual',
    threatLevel: 4,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBxpMS-2Va8a4nZidLp_2u0GKRXHGWBt3JAqLhoaQkrnIWbS70Tl4vFtNvP4x_TdbwRPdAAb650VJbFuLCswt8cFfWL6qcV22gGaZjm0JqBI5Nr65-mWMFD_clJoshnWxOBMOsQ5-tUv9YbRBGpDPTiYiY8iN-3CQbYf1T6y5zWw79FMUP2IaASUPbLrYSR5xpW',
    buttonText: 'INITIATE RITUAL',
    bossName: 'ENMU',
  },
  'upper-moon': {
    name: 'UPPER MOON',
    description: 'Calamity Confrontation',
    threatLevel: 5,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBSLwOSg9rFxAS5lmxLkaZ7mRqWcI_GS5WyGKiRwDyYDADMnos5MnGjgD_iN0RGRe1NeeEbf5NHHj792R_I0HxJi-Ywjqk6bOsnYswyg7qo8hnBvuUY7f-f82mEpnoAr-O-kB2jCiBRu5eyO03vsZMKpnjqqzHsKOI89Qf5nfCTqXCEnCk3rEuEgrDTOSbCD_LCxZvTrJyHrjliT_1SeaMRfe2kb63hzZBWI5vC2R7IqclfNopkD0z3x-Uu_gUnAw0wFK8wo',
    buttonText: 'CHALLENGE',
    bossName: 'AKAZA',
  },
};

/** Used when the API returns no tiers (DB not seeded yet). */
export const FALLBACK_BATTLE_TIERS: ApiBattleListItem[] = [
  {
    id: 'normal',
    name: 'HAND DEMON',
    bossTitle: 'Blood Fiend',
    requiredLevel: 1,
    victoryXp: 300,
    maxPhases: 1,
    unlocked: true,
    phases: [
      { phaseNum: 1, hpFloor: 0, playerDmgPerWrong: 100, bossDmgPerCorrect: 20, dangerLabel: 'HUNTING PHASE' },
    ],
  },
  {
    id: 'elite',
    name: 'RUI',
    bossTitle: 'Lower Moon Five',
    requiredLevel: 3,
    victoryXp: 500,
    maxPhases: 2,
    unlocked: false,
    phases: [
      { phaseNum: 1, hpFloor: 45, playerDmgPerWrong: 120, bossDmgPerCorrect: 14, dangerLabel: 'WEB FORMATION' },
      { phaseNum: 2, hpFloor: 0, playerDmgPerWrong: 180, bossDmgPerCorrect: 11, dangerLabel: 'BLOOD DEMON ART' },
    ],
  },
  {
    id: 'lower-moon',
    name: 'ENMU',
    bossTitle: 'Lower Moon One',
    requiredLevel: 5,
    victoryXp: 800,
    maxPhases: 2,
    unlocked: false,
    phases: [
      { phaseNum: 1, hpFloor: 40, playerDmgPerWrong: 140, bossDmgPerCorrect: 12, dangerLabel: 'DREAM ENCHANTMENT' },
      { phaseNum: 2, hpFloor: 0, playerDmgPerWrong: 200, bossDmgPerCorrect: 9, dangerLabel: 'INFINITE DREAM' },
    ],
  },
  {
    id: 'upper-moon',
    name: 'AKAZA',
    bossTitle: 'Upper Moon Three',
    requiredLevel: 8,
    victoryXp: 1200,
    maxPhases: 3,
    unlocked: false,
    phases: [
      { phaseNum: 1, hpFloor: 60, playerDmgPerWrong: 150, bossDmgPerCorrect: 10, dangerLabel: 'COMPASS NEEDLE' },
      { phaseNum: 2, hpFloor: 30, playerDmgPerWrong: 200, bossDmgPerCorrect: 8, dangerLabel: 'DESTRUCTIVE DEATH' },
      { phaseNum: 3, hpFloor: 0, playerDmgPerWrong: 260, bossDmgPerCorrect: 6, dangerLabel: 'ANNIHILATION TYPE' },
    ],
  },
];

export function mergeApiBattle(item: ApiBattleListItem): Battle {
  const ui = PRESENTATION[item.id] ?? {
    name: item.name,
    description: 'Demon encounter',
    threatLevel: 3,
    image: '',
    buttonText: 'ENTER COMBAT',
    bossName: item.name,
  };

  return {
    id: item.id,
    name: ui.name,
    description: ui.description,
    threatLevel: ui.threatLevel,
    xpYield: item.victoryXp,
    requiredLevel: item.requiredLevel,
    image: ui.image,
    buttonText: ui.buttonText,
    bossName: ui.bossName,
    bossTitle: item.bossTitle,
    unlocked: item.unlocked,
  };
}
