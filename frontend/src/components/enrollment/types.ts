export type BreathingStyle = 'flame' | 'water' | 'mist' | null;
export type Affiliation = 'Demon Slayer Corps' | 'Academy Student' | 'Independent Wanderer' | null;
export type SlayerTitle = 'Demon Bane' | 'Silent Blade' | 'Eternal Flame' | null;

export interface FormData {
  moniker: string;
  email: string;
  password: string;
  confirmPassword: string;
  breathingStyle: BreathingStyle;
  affiliation: Affiliation;
  slayerTitle: SlayerTitle;
  auraIntensity: number;
  backgroundBloom: number;
  selectedBanner: string | null;
  avatarFile: File | null;
}