import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

export type PopTone = 'orange' | 'violet' | 'teal' | 'blue' | 'green' | 'red';

/** Hard "pop" shadow tinted from a token trio. */
const pop = (tone: PopTone, n = 3) => `${n}px ${n}px 0 0 var(--ui-${tone}-edge)`;

export interface PopDropdownProps {
  label: ReactNode;
  icon?: ReactNode;
  tone?: PopTone;
  active?: boolean;
  /** Open on hover as well as on click. */
  hover?: boolean;
  /** Calm: soft shadow and the accent. Expressive: hard tinted shadow. */
  register?: Register;
  children: ReactNode;
  className?: string;
}

/** A playful pill button with a hard tinted shadow that opens a panel. */
export function PopDropdown({ label, icon, tone = 'orange', active, hover = true, register, children, className }: PopDropdownProps) {
  const calm = useRegister(register) === 'calm';
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);
  const on = open || active;
  return (
    <div ref={ref} className={cn('relative inline-block text-left', className)} onMouseEnter={hover ? () => setOpen(true) : undefined} onMouseLeave={hover ? () => setOpen(false) : undefined}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn('flex cursor-pointer items-center gap-2 text-sm transition-all duration-200', calm ? 'rounded-ui-lg border px-4 py-2 font-medium' : 'rounded-ui-xl border-2 px-5 py-2.5 font-semibold tracking-wide hover:-translate-x-0.5 hover:-translate-y-0.5')}
        style={calm
          ? { background: on ? 'var(--ui-accent-soft)' : 'var(--ui-surface)', borderColor: on ? 'color-mix(in oklab, var(--ui-accent) 40%, var(--ui-surface))' : 'var(--ui-line-strong)', color: on ? 'var(--ui-accent-ink)' : 'var(--ui-ink)', boxShadow: 'var(--ui-shadow)' }
          : { background: on ? `var(--ui-${tone}-bg)` : 'var(--ui-surface)', borderColor: `var(--ui-${tone}-edge)`, color: `var(--ui-${tone}-ink)`, boxShadow: pop(tone, open ? 5 : 3) }}
      >
        {icon && <span className={cn('transition-transform', open && 'scale-110')}>{icon}</span>}
        <span>{label}</span>
        <ChevronDown className={cn('size-4 opacity-60 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.96 }} transition={{ duration: 0.16 }} className="absolute top-full left-0 z-30 w-64 origin-top-left pt-3">
            <div className={cn('rounded-ui-xl bg-surface p-4', calm ? 'border border-line' : 'border-2')} style={calm ? { boxShadow: 'var(--ui-shadow-pop)' } : { borderColor: `var(--ui-${tone}-edge)`, boxShadow: pop(tone, 4) }}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface FilterGroup { id: string; title: string; options: string[] }

export interface FilterChipsProps {
  groups: FilterGroup[];
  value: Record<string, string[]>;
  onChange: (value: Record<string, string[]>) => void;
  tone?: PopTone;
  register?: Register;
}

/** Toggle chips grouped by section; selected chips sink into their shadow. */
export function FilterChips({ groups, value, onChange, tone = 'orange', register }: FilterChipsProps) {
  const calm = useRegister(register) === 'calm';
  const toggle = (g: string, o: string) => {
    const cur = value[g] ?? [];
    onChange({ ...value, [g]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] });
  };
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.id}>
          <h4 className="mb-2.5 ml-1 text-[10px] font-black tracking-widest text-faint uppercase">{g.title}</h4>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = (value[g.id] ?? []).includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(g.id, o)}
                  className={cn('cursor-pointer rounded-ui px-3 py-1.5 text-xs transition-all duration-200', calm ? 'border font-medium' : 'border-2 font-bold', !calm && (on ? 'translate-x-px translate-y-px' : 'hover:-translate-x-0.5 hover:-translate-y-0.5'))}
                  style={calm
                    ? (on ? { background: 'var(--ui-accent-soft)', color: 'var(--ui-accent-ink)', borderColor: 'color-mix(in oklab, var(--ui-accent) 40%, var(--ui-surface))' } : { background: 'var(--ui-surface)', color: 'var(--ui-body)', borderColor: 'var(--ui-line-strong)' })
                    : on
                    ? { background: `var(--ui-${tone}-bg)`, color: `var(--ui-${tone}-ink)`, borderColor: `var(--ui-${tone}-edge)`, boxShadow: pop(tone, 2) }
                    : { background: 'var(--ui-surface)', color: 'var(--ui-muted)', borderColor: 'var(--ui-line)', boxShadow: '2px 2px 0 0 var(--ui-line)' }}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface SortListProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  tone?: PopTone;
  register?: Register;
}

/** A single-choice list with a check mark. */
export function SortList<T extends string>({ options, value, onChange, tone = 'violet', register }: SortListProps<T>) {
  const calm = useRegister(register) === 'calm';
  return (
    <div className="flex flex-col gap-1" role="listbox">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="option"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn('flex w-full cursor-pointer items-center justify-between rounded-ui px-3 py-2 text-left text-sm transition', on ? 'font-medium' : 'text-body hover:bg-hover')}
            style={on ? (calm ? { background: 'var(--ui-accent-soft)', color: 'var(--ui-accent-ink)' } : { background: `var(--ui-${tone}-bg)`, color: `var(--ui-${tone}-ink)` }) : undefined}
          >
            <span>{o.label}</span>
            {on && <Check className="size-3.5" />}
          </button>
        );
      })}
    </div>
  );
}
