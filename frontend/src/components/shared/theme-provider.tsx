'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type Theme = 'flame' | 'water' | 'sun';

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType>({
  theme: 'flame',
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  if (theme === 'flame') {
    root.style.setProperty('--primary-color', '#ff544a');
    root.style.setProperty('--accent-color', '#ff4d4d');
    root.style.setProperty('--accent-glow', 'rgba(255, 77, 77, 0.3)');
    root.style.setProperty('--secondary-accent', '#ff8c00');
    root.style.setProperty('--tertiary-color', '#4cd6ff');
    root.style.setProperty('--on-primary-color', '#690005');
  }

  if (theme === 'water') {
    root.style.setProperty('--primary-color', '#4cd6ff');
    root.style.setProperty('--accent-color', '#00d4ff');
    root.style.setProperty('--accent-glow', 'rgba(0, 212, 255, 0.3)');
    root.style.setProperty('--secondary-accent', '#0077ff');
    root.style.setProperty('--tertiary-color', '#4cd6ff');
    root.style.setProperty('--on-primary-color', '#003543');
  }

  if (theme === 'sun') {
    root.style.setProperty('--primary-color', '#ffbc7c');
    root.style.setProperty('--accent-color', '#ffcc00');
    root.style.setProperty('--accent-glow', 'rgba(255, 204, 0, 0.3)');
    root.style.setProperty('--secondary-accent', '#ffaa00');
    root.style.setProperty('--tertiary-color', '#ffb4ab');
    root.style.setProperty('--on-primary-color', '#4b2800');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('flame');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('slayer-theme') as Theme | null;
    if (saved === 'flame' || saved === 'water' || saved === 'sun') {
      setTheme(saved);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    applyTheme(theme);
    localStorage.setItem('slayer-theme', theme);
  }, [theme, mounted]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
