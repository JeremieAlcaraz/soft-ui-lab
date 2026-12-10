import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Coffee, Flower2, Pause, Play, RotateCcw, Scissors, Sparkles, Star } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;

/* ------------------------------------------------------------------ */

export interface BreathPattern { inhale: number; hold?: number; exhale: number; rest?: number }
export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

/** Which phase of a breathing pattern a moment falls in, and how many seconds remain. */
export function breathAt(pattern: BreathPattern, seconds: number): { phase: BreathPhase; left: number } {
  const parts: [BreathPhase, number][] = [['inhale', pattern.inhale], ['hold', pattern.hold ?? 0], ['exhale', pattern.exhale], ['rest', pattern.rest ?? 0]];
  const total = parts.reduce((a, [, d]) => a + d, 0);
  let t = ((seconds % total) + total) % total;
  for (const [phase, d] of parts) {
    if (d === 0) continue;
    if (t < d) return { phase, left: Math.ceil(d - t) };
    t -= d;
  }
  return { phase: 'inhale', left: pattern.inhale };
}

const phaseText: Record<BreathPhase, string> = { inhale: 'Breathe in', hold: 'Hold', exhale: 'Breathe out', rest: 'Rest' };

/** A guided breathing circle. Box breathing (4-4-4-4) by default. */
export function BreathingCircle({ pattern = { inhale: 4, hold: 4, exhale: 4, rest: 4 }, size = 180, className }: { pattern?: BreathPattern; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    const start = performance.now() - t * 1000;
    const id = setInterval(() => setT((performance.now() - start) / 1000), 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  const { phase, left } = breathAt(pattern, t);
  const scale = !on ? 0.7 : phase === 'inhale' || phase === 'hold' ? 1 : 0.7;
  const dur = phase === 'inhale' ? pattern.inhale : phase === 'exhale' ? pattern.exhale : 0.3;
  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      <div className="relative grid place-items-center" style={{ width: size, height: size }}>
        <motion.div aria-hidden className="absolute inset-0 rounded-full" style={{ background: 'var(--ui-teal-bg)' }} animate={{ scale: reduce ? 1 : scale * 1.08, opacity: on ? 0.7 : 0.4 }} transition={{ duration: reduce ? 0 : dur, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="absolute inset-[12%] rounded-full border" style={{ background: 'var(--ui-teal-edge)', borderColor: 'var(--ui-teal-edge)' }} animate={{ scale: reduce ? 1 : scale }} transition={{ duration: reduce ? 0 : dur, ease: 'easeInOut' }} />
        <div className="relative text-center" style={{ color: 'var(--ui-teal-ink)' }}>
          <p aria-live="polite" className="text-sm font-semibold">{on ? phaseText[phase] : 'Ready'}</p>
          <p aria-hidden className="font-mono text-2xl font-bold tabular-nums">{on ? left : '·'}</p>
        </div>
      </div>
      <button type="button" onClick={() => { setOn((o) => !o); if (on) setT(0); }} className="inline-flex cursor-pointer items-center gap-2 rounded-ui-pill border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-strong shadow-ui transition hover:bg-hover">
        {on ? <><Pause className="size-4" /> Stop</> : <><Play className="size-4" /> Start breathing</>}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface PomodoroPetalsProps { minutes?: number; petals?: number; /** Speeds the clock up, for demos. */ speed?: number; onDone?: () => void; className?: string }

/** A focus timer that grows one petal per slice of time until the flower is full. */
export function PomodoroPetals({ minutes = 25, petals = 12, speed = 1, onDone, className }: PomodoroPetalsProps) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setLeft((l) => {
      if (l <= 1) { setOn(false); onDone?.(); return 0; }
      return l - 1;
    }), 1000 / speed);
    return () => clearInterval(id);
  }, [on, speed, onDone]);
  const grown = Math.floor(((total - left) / total) * petals + 1e-9);
  const done = left === 0;
  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      <div role="timer" aria-label={`${fmt(left)} left, ${grown} of ${petals} petals`} className="relative size-52">
        {Array.from({ length: petals }, (_, i) => (
          <motion.span
            key={i} aria-hidden
            className="absolute bottom-1/2 left-1/2 -ml-4 h-[44%] w-8 origin-bottom rounded-[50%_50%_45%_45%/60%_60%_40%_40%] border"
            style={{ rotate: (360 / petals) * i, background: 'linear-gradient(to top, var(--ui-accent-soft), var(--ui-accent))', borderColor: 'var(--ui-surface)' }}
            initial={false}
            animate={{ scale: i < grown ? 1 : 0.9, opacity: i < grown ? 0.9 : 0.12 }}
            transition={{ type: 'spring', stiffness: 140, damping: 14 }}
          />
        ))}
        <div className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full border-4 shadow-ui" style={{ background: 'var(--ui-orange-bg)', borderColor: 'var(--ui-surface)', color: 'var(--ui-orange-ink)' }}>
          <span className="font-mono text-sm font-bold tabular-nums">{done ? <Flower2 className="size-6" /> : fmt(left)}</span>
        </div>
      </div>
      <div className="flex gap-2">
        {!done && (
          <button type="button" onClick={() => setOn((o) => !o)} className="inline-flex cursor-pointer items-center gap-2 rounded-ui-pill bg-accent px-5 py-2 text-sm font-semibold text-on-accent shadow-ui transition hover:shadow-ui-hover">
            {on ? <><Pause className="size-4" /> Pause</> : <><Play className="size-4" /> {left === total ? 'Let time bloom' : 'Resume'}</>}
          </button>
        )}
        {left !== total && !on && (
          <button type="button" onClick={() => setLeft(total)} className="inline-flex cursor-pointer items-center gap-2 rounded-ui-pill border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-strong transition hover:bg-hover"><RotateCcw className="size-4" /> {done ? 'Pick and restart' : 'Reset'}</button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Type a worry, feed it to the shredder, watch it fall apart. Nothing is stored. */
export function WorryShredder({ placeholder = 'Something weighing on you…', doneText = 'Gone. Take a breath.', className }: { placeholder?: string; doneText?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [text, setText] = useState('');
  const [paper, setPaper] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const wid = useId();
  const shred = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || paper) return;
    setPaper(text.trim()); setText(''); setDone(false);
    setTimeout(() => { setPaper(null); setDone(true); }, reduce ? 600 : 2200);
    setTimeout(() => setDone(false), reduce ? 3000 : 5000);
  };
  const strips = 12;
  return (
    <div className={cn('mx-auto flex w-full max-w-sm flex-col items-center', className)}>
      <div className="relative h-44 w-full">
        <div className="absolute inset-x-6 top-0 bottom-14 overflow-hidden">
          <AnimatePresence>
            {paper && (
              <motion.div key={paper} className="absolute inset-x-6 top-2 flex h-28" initial={{ y: 0 }} animate={{ y: reduce ? 0 : 120 }} transition={{ duration: 2, ease: 'linear' }} exit={{ opacity: 0 }}>
                {Array.from({ length: strips }, (_, i) => (
                  <motion.div key={i} className="h-full flex-1 overflow-hidden border-r border-dashed border-line bg-surface shadow-ui last:border-r-0"
                    animate={reduce ? { opacity: 0.3 } : { y: [0, 0, (i % 3) * 6], rotate: [0, 0, (i % 2 ? 1 : -1) * (2 + (i % 3))] }} transition={{ duration: 2, times: [0, 0.35, 1] }}>
                    <p className="w-[1200%] p-3 font-display text-xs leading-relaxed text-body" style={{ marginLeft: `-${i * 100}%` }}>{paper}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 rounded-ui-xl bg-strong shadow-ui-pop">
          <div className="absolute inset-x-8 top-2 h-1.5 rounded-full bg-canvas opacity-30" />
          <Scissors aria-hidden className="absolute right-4 bottom-4 size-4 text-canvas opacity-60" />
        </div>
      </div>
      <form onSubmit={shred} className="mt-5 flex w-full gap-2">
        <label className="sr-only" htmlFor={wid}>Worry</label>
        <input id={wid} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} disabled={!!paper} maxLength={140} className="min-w-0 flex-1 rounded-ui-pill border border-line-strong bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-faint focus:border-accent focus:outline-none disabled:opacity-50" />
        <button type="submit" disabled={!text.trim() || !!paper} className="cursor-pointer rounded-ui-pill bg-strong px-4 text-sm font-semibold text-canvas transition disabled:cursor-not-allowed disabled:opacity-40">Shred</button>
      </form>
      <p role="status" className="mt-3 h-4 text-xs text-accent-ink">{done ? doneText : ''}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** A cracked card. Click to mend the crack with gold, the kintsugi way. */
export function KintsugiCard({ children, caption = ['Something broke…', 'Mended, and more beautiful.'], className }: { children: ReactNode; caption?: [string, string]; className?: string }) {
  const [mended, setMended] = useState(false);
  const crack = 'M0 32 Q18 40 30 24 T52 50 T40 78 T76 70 L100 92';
  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <button type="button" aria-pressed={mended} onClick={() => setMended((m) => !m)} className="group relative w-72 cursor-pointer overflow-hidden rounded-ui-2xl border border-line bg-surface p-8 text-left shadow-ui transition hover:shadow-ui-hover">
        <div className="relative z-10">{children}</div>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
          <path d={crack} fill="none" stroke="var(--ui-line-strong)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <motion.path d={crack} fill="none" stroke="var(--ui-orange-ink)" strokeWidth="3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 6px var(--ui-orange-edge))' }} initial={false} animate={{ pathLength: mended ? 1 : 0, opacity: mended ? 1 : 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
        </svg>
        <span className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1 rounded-ui-pill bg-glass px-2.5 py-1 text-[11px] font-medium text-muted backdrop-blur transition group-hover:text-ink">
          <Sparkles className="size-3" aria-hidden /> {mended ? 'Crack it again' : 'Mend with gold'}
        </span>
      </button>
      <p aria-live="polite" className="text-xs text-muted italic">{mended ? caption[1] : caption[0]}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface GratitudeStar { id: string; text: string }

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** Stable position, 6 to 94 % across and 10 to 70 % down, for a star id. */
export const starPosition = (id: string) => { const h = hash(id); return { x: 6 + (h % 8800) / 100, y: 10 + ((h >>> 13) % 6000) / 100 }; };

/** A night sky that gains a star for each small joy. Focus or hover a star to read it. */
export function GratitudeSky({ stars, onAdd, placeholder = 'A small joy from today…', register, className }: { stars: GratitudeStar[]; onAdd: (text: string) => void; placeholder?: string; /** Calm: a quiet surface and accent stars. Expressive: a night sky. */ register?: Register; className?: string }) {
  const calm = useRegister(register) === 'calm';
  const [text, setText] = useState('');
  const fid = useId();
  return (
    <div className={cn('relative h-80 overflow-hidden rounded-ui-2xl border p-6', className)} style={calm ? { background: 'var(--ui-surface-2)', borderColor: 'var(--ui-line)', color: 'var(--ui-ink)' } : { background: 'var(--ui-indigo-bg)', borderColor: 'var(--ui-indigo-edge)', color: 'var(--ui-indigo-ink)' }}>
      <div aria-hidden className={cn('absolute inset-0', calm ? 'opacity-15' : 'opacity-40')} style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '46px 46px' }} />
      <ul aria-label="Stars" className="contents">
        {stars.map((s) => {
          const p = starPosition(s.id);
          return (
            <motion.li key={s.id} className="group absolute" style={{ left: `${p.x}%`, top: `${p.y}%` }} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
              <button type="button" aria-label={s.text} className="peer block -translate-1/2 cursor-pointer rounded-full p-1 focus-visible:outline-2 focus-visible:outline-current">
                <Star className={cn('size-4 fill-current', calm ? 'text-accent' : 'drop-shadow-[0_0_6px_currentColor] motion-safe:animate-pulse')} />
              </button>
              <span aria-hidden className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 w-max max-w-48 -translate-x-1/2 rounded-ui-lg bg-surface px-2.5 py-1.5 text-xs text-ink opacity-0 shadow-ui-pop transition peer-hover:opacity-100 peer-focus-visible:opacity-100">{s.text}</span>
            </motion.li>
          );
        })}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText(''); } }} className="absolute inset-x-6 bottom-6 flex gap-2 rounded-ui-pill border border-line bg-glass p-1.5 backdrop-blur">
        <label htmlFor={fid} className="sr-only">Small joy</label>
        <input id={fid} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} maxLength={80} className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-faint focus:outline-none" />
        <button type="submit" aria-label="Add a star" className="grid size-9 cursor-pointer place-items-center rounded-full bg-accent text-on-accent"><Star className="size-4 fill-current" /></button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface TeaKind { id: string; label: string; seconds: number }
export const DEFAULT_TEAS: TeaKind[] = [
  { id: 'green', label: 'Green', seconds: 120 },
  { id: 'black', label: 'Black', seconds: 240 },
  { id: 'herbal', label: 'Herbal', seconds: 360 },
];

/** A steeping timer with steam while it runs. */
export function TeaTimer({ teas = DEFAULT_TEAS, speed = 1, className }: { teas?: TeaKind[]; speed?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [tea, setTea] = useState(teas[0]);
  const [left, setLeft] = useState(teas[0].seconds);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setLeft((l) => { if (l <= 1) { setOn(false); return 0; } return l - 1; }), 1000 / speed);
    return () => clearInterval(id);
  }, [on, speed]);
  const pick = (t: TeaKind) => { setTea(t); setLeft(t.seconds); setOn(false); };
  return (
    <div className={cn('relative flex w-64 flex-col items-center rounded-ui-2xl border border-line bg-surface px-6 pt-12 pb-6 shadow-ui', className)}>
      <div aria-hidden className="absolute -top-2 left-1/2 flex -translate-x-1/2 gap-2">
        {on && !reduce && [0, 1, 2].map((i) => (
          <motion.span key={i} className="block h-8 w-1 rounded-full bg-line-strong" animate={{ y: [8, -14], opacity: [0, 0.8, 0], scaleY: [0.6, 1.2] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }} />
        ))}
      </div>
      <Coffee aria-hidden className="absolute top-4 size-6 text-faint" />
      <div role="timer" aria-live={left === 0 ? 'assertive' : 'off'} className="font-mono text-5xl font-bold text-strong tabular-nums">{left === 0 ? 'Ready' : fmt(left)}</div>
      <p className="mt-1 mb-4 text-[10px] tracking-widest text-faint uppercase">{tea.label} tea</p>
      <div role="radiogroup" aria-label="Tea" className="mb-4 flex gap-1 rounded-ui-pill bg-surface-2 p-1">
        {teas.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={t.id === tea.id} onClick={() => pick(t)} className={cn('cursor-pointer rounded-ui-pill px-3 py-1 text-xs font-medium transition', t.id === tea.id ? 'bg-surface text-strong shadow-ui' : 'text-muted hover:text-ink')}>{t.label}</button>
        ))}
      </div>
      <button type="button" onClick={() => { if (left === 0) setLeft(tea.seconds); setOn((o) => !o); }} className="cursor-pointer rounded-ui-pill bg-accent px-6 py-2 text-xs font-bold text-on-accent transition hover:opacity-90">
        {on ? 'Pause' : left === 0 ? 'Another cup' : 'Start'}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const PHASES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'] as const;
export type MoonPhaseName = (typeof PHASES)[number];

/** Moon phase for a date: age 0 to 1 (0 new, 0.5 full), lit fraction and name. */
export function moonPhase(date: Date): { age: number; illumination: number; name: MoonPhaseName } {
  const days = (date.getTime() - NEW_MOON) / 86400000;
  const age = (((days / SYNODIC) % 1) + 1) % 1;
  const illumination = (1 - Math.cos(age * 2 * Math.PI)) / 2;
  return { age, illumination, name: PHASES[Math.round(age * 8) % 8] };
}

/** The lit part of a moon disc of radius r centred on (r, r). */
export function moonPath(age: number, r: number) {
  const rx = Math.abs(Math.cos(age * 2 * Math.PI)) * r;
  const waxing = age < 0.5;
  const crescent = age < 0.25 || age > 0.75;
  const top = `${r} 0`;
  const bottom = `${r} ${2 * r}`;
  return `M${top} A${r} ${r} 0 0 ${waxing ? 1 : 0} ${bottom} A${rx} ${r} 0 0 ${waxing === crescent ? 0 : 1} ${top}Z`;
}

/** Today's moon, drawn from the real phase. */
export function MoonPhaseCard({ date = new Date(), notes = {}, register, className }: { date?: Date; notes?: Partial<Record<MoonPhaseName, string>>; /** Calm: a plain card. Expressive: a night-blue card. */ register?: Register; className?: string }) {
  const calm = useRegister(register) === 'calm';
  const m = moonPhase(date);
  const r = 40;
  return (
    <div className={cn('flex items-center gap-6 rounded-ui-2xl border p-6', calm && 'bg-surface shadow-ui', className)} style={calm ? { borderColor: 'var(--ui-line)', color: 'var(--ui-ink)' } : { background: 'var(--ui-indigo-bg)', borderColor: 'var(--ui-indigo-edge)', color: 'var(--ui-indigo-ink)' }}>
      <svg role="img" aria-label={`${m.name}, ${Math.round(m.illumination * 100)}% lit`} viewBox={`-6 -6 ${2 * r + 12} ${2 * r + 12}`} className="size-24 shrink-0">
        <circle cx={r} cy={r} r={r} fill={calm ? 'var(--ui-surface-2)' : 'var(--ui-indigo-edge)'} stroke={calm ? 'var(--ui-line-strong)' : undefined} />
        <path d={moonPath(m.age, r)} fill={calm ? 'var(--ui-accent-soft)' : 'var(--ui-surface)'} style={calm ? undefined : { filter: 'drop-shadow(0 0 8px var(--ui-surface))' }} />
      </svg>
      <div>
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-70">Tonight</p>
        <h3 className="font-display text-2xl">{m.name}</h3>
        <p className="mt-1 text-sm opacity-80">{notes[m.name] ?? `${Math.round(m.illumination * 100)}% of the disc is lit.`}</p>
      </div>
    </div>
  );
}
