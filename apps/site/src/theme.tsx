import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Feather, Moon, Sparkles, Sun, Waves } from 'lucide-react';
import type { Register } from '@soft-ui-lab/ui';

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

const RKEY = 'soft-ui-lab:register';

/** Calm or expressive variants, site-wide. Calm by default. */
export function useRegisterChoice() {
  const [register, setRegister] = useState<Register>(() => { try { return localStorage.getItem(RKEY) === 'expressive' ? 'expressive' : 'calm'; } catch { return 'calm'; } });
  useEffect(() => { try { localStorage.setItem(RKEY, register); } catch { /* private mode */ } }, [register]);
  return [register, setRegister] as const;
}

export function RegisterSwitcher({ value, onChange }: { value: Register; onChange: (r: Register) => void }) {
  const opts = [{ id: 'calm', label: 'Calm', icon: Waves }, { id: 'expressive', label: 'Expressive', icon: Sparkles }] as const;
  return (
    <div role="radiogroup" aria-label="Style" title="Calm follows the charter. Expressive keeps the playful tints." className="inline-flex gap-0.5 rounded-ui-lg bg-hover p-0.5">
      {opts.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        return (
          <button key={id} type="button" role="radio" aria-checked={active} onClick={() => onChange(id)} className="relative flex h-7 cursor-pointer items-center gap-1.5 rounded-ui px-2.5 text-xs font-medium transition-colors">
            {active && <motion.span layoutId="register-pill" aria-hidden className="absolute inset-0 rounded-ui bg-surface shadow-ui" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <Icon className={`relative size-3.5 ${active ? 'text-accent' : 'text-muted'}`} aria-hidden />
            <span className={`relative hidden xl:inline ${active ? 'text-ink' : 'text-muted'}`}>{label}</span>
            <span className="sr-only xl:hidden">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
