import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Feather, Moon, Sun } from 'lucide-react';

export type ThemeName = 'light' | 'dark' | 'soft';
const KEY = 'soft-ui-lab:theme';

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(() => (document.documentElement.dataset.theme as ThemeName) || 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
  }, [theme]);
  return [theme, setTheme] as const;
}

const options: { id: ThemeName; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'soft', label: 'Soft', icon: Feather },
];

export function ThemeSwitcher({ theme, onChange }: { theme: ThemeName; onChange: (t: ThemeName) => void }) {
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex gap-0.5 rounded-ui-lg bg-hover p-0.5">
      {options.map(({ id, label, icon: Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className="relative flex h-7 cursor-pointer items-center gap-1.5 rounded-ui px-2.5 text-xs font-medium transition-colors"
          >
            {active && <motion.span layoutId="theme-pill" aria-hidden className="absolute inset-0 rounded-ui bg-surface shadow-ui" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <Icon className={`relative size-3.5 ${active ? 'text-accent' : 'text-muted'}`} aria-hidden />
            <span className={`relative ${active ? 'text-ink' : 'text-muted'}`}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
