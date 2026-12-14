import type { MasteryUnlock, TrainingModule } from '@/lib/types/dojo';

export const TRAINING_MODULES: TrainingModule[] = [
  {
    id: 'breathing',
    title: 'Breathing Mastery',
    description: 'Calm the mind, focus the core. Master the 11 forms of aquatic energy flow.',
    type: 'FOCUS',
    color: 'primary',
    buttonText: 'Master Technique',
    href: '/dojo/training?module=breathing',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAcDlsmtuoNvviBJemBscyi3MKoNykhOtWgb79WTeub9NijN5PkYKBCvyyoE5TwCLj3Q7jCUDsmjvAycvglp2-1uir9lf7o724jfDzCfriWdivt3bge1mb2fSG4sMHP39s1f6pZl4-2jbIOEuAH0_a228Vmhrv2zUZMMOSpUTSLjaIIfbmwsrA3I_KLc0o84__qzpXdwggQHBUShiBD9LIXZVT4RwvtOvUSJy3bPH_5LpzST84z8cBjMhX_5DpTPSsxLTyXWdWjXX-Y',
  },
  {
    id: 'sword',
    title: 'Sword Basics',
    description: 'Perfect your posture and strike velocity. Training for the perfect cut.',
    type: 'COMBAT',
    color: 'secondary',
    buttonText: 'Commence Drill',
    href: '/dojo/training?module=sword',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDynjJ-YpuviN4MRSzJhEAXOZdxezuhZaBUCWoI58L9nT21f-cE_noPec9BM0NMUcVuiVXkVBr0gNsX0NB1pHjc9_ZgL6hxxhHUjqRR8Fc4JC74yn78MbGSaDxXRMhnLbJghqwvBv-0KBN_J6o_zbQJsd7I0YfCfVlHbtWJ8_cleyuHWN801x6qVLzAfmk-MCbmazwyTg-KpKWBISOxdVRwllACB24y3uXVkHfGzPOeWsDQn0-EskcB3jQtuhSZy8yBQz4aqCj2zmYq',
  },
  {
    id: 'focus',
    title: 'Focus Breathing',
    description: 'Increase your oxygen capacity and spiritual endurance through high-altitude flow.',
    type: 'SURVIVAL',
    color: 'tertiary',
    buttonText: 'Enter Flow State',
    href: '/dojo/training?module=focus',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAI-ed6CUJIUknxu937lnea4rmIaCjP8ob9RvWyJ7I9XRjs_Xn7Gr4ZIWq6CrviOk-AtkDWU9-7JJgztwgEuwwJ9yb9IBxRB8VtHjhrtN-IdSZvz0ECJAcvF1nk9UgDj940GbL5j_4En6gNq4cPBTwTSYIUeJMDLQzDCfhlKjSYuFPlF-Fqs6oe6VfsT9l3XdNMn0199gIylrffp_aUAjuRx-JNSY9J_VJrbeRWyP5bun5Q4o1isIPXXmreUJz34GczJFxx2CtzDFln',
  },
];

export const MASTERY_UNLOCKS: MasteryUnlock[] = [
  { id: 'blade', name: 'Nichirin Blade', icon: 'swords', requiredRank: 2 },
  { id: 'aura', name: 'Flame Aura', icon: 'local_fire_department', requiredRank: 4 },
  { id: 'shard', name: 'Spirit Shard', icon: 'diamond', requiredRank: 6 },
  { id: 'haori', name: 'Master Haori', icon: 'apparel', requiredRank: 9 },
];

export const SOUL_SYNC = {
  progress: 0,
  currentXp: 0,
  targetXp: 500,
} as const;
