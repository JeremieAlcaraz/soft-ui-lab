import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode, type RefObject } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Check, Frown, Meh, Smile } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

type Tone = 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';

/* ------------------------------------------------------------------ */

/** One soft loading block. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('rounded-ui-pill bg-hover motion-safe:animate-pulse', className)} />;
}

/** A gentle placeholder card while content loads. */
export function SkeletonCard({ lines = 3, avatar = true, media = true, label = 'Loading', className }: { lines?: number; avatar?: boolean; media?: boolean; label?: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={cn('space-y-4 rounded-ui-2xl border border-line bg-surface p-6 shadow-ui', className)}>
      {avatar && (
        <div className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-2 w-1/4" /></div>
        </div>
      )}
      {media && <Skeleton className="h-32 w-full rounded-ui-xl" />}
      <div className="space-y-2">
        {Array.from({ length: lines }, (_, i) => <Skeleton key={i} className={cn('h-2.5', i === lines - 1 ? 'w-2/3' : 'w-full')} />)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Three bouncing dots and a short line, for "someone is typing". */
export function TypingIndicator({ label = 'Thinking…', className }: { label?: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div role="status" className={cn('inline-flex items-center gap-1.5 rounded-ui-pill border border-line bg-surface px-4 py-2.5 shadow-ui', className)}>
      {[0, 1, 2].map((i) => (
        <motion.span key={i} aria-hidden className="size-2 rounded-full bg-accent" animate={reduce ? { opacity: [0.4, 1, 0.4] } : { y: [0, -5, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }} />
      ))}
      <span className="ml-1.5 text-xs text-muted">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface HoldButtonProps { children: ReactNode; /** How long to hold, in ms. */ duration?: number; onConfirm?: () => void; doneLabel?: ReactNode; hint?: string; className?: string }

/** Hold to confirm: a calm guard against impulsive clicks. Works with the pointer, Space and Enter. */
export function HoldButton({ children, duration = 1600, onConfirm, doneLabel = 'Confirmed', hint = 'Press and hold to confirm', className }: HoldButtonProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const holding = useRef(false);
  const frame = useRef(0);
  const last = useRef(0);
  const value = useRef(0);
  const tick = (now: number) => {
    const dt = now - last.current;
    last.current = now;
    value.current = holding.current ? Math.min(1, value.current + dt / duration) : Math.max(0, value.current - dt / (duration / 3));
    setProgress(value.current);
    if (value.current >= 1) { holding.current = false; setDone(true); onConfirm?.(); return; }
    if (holding.current || value.current > 0) frame.current = requestAnimationFrame(tick);
  };
  const start = () => { if (done || holding.current) return; holding.current = true; cancelAnimationFrame(frame.current); last.current = performance.now(); frame.current = requestAnimationFrame(tick); };
  const stop = () => { holding.current = false; };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  if (done) {
    return (
      <div className={cn('flex flex-col items-center gap-2', className)}>
        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-11 place-items-center rounded-full" style={{ background: 'var(--ui-green-bg)', color: 'var(--ui-green-ink)' }}><Check className="size-5" /></motion.span>
        <p role="status" className="text-sm font-medium text-strong">{doneLabel}</p>
        <button type="button" onClick={() => { value.current = 0; setProgress(0); setDone(false); }} className="cursor-pointer text-xs text-muted underline-offset-2 hover:underline">Again</button>
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-description={hint}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(); }}
      onContextMenu={(e) => e.preventDefault()}
      className={cn('relative cursor-pointer touch-none overflow-hidden rounded-ui-pill border border-line-strong bg-surface px-7 py-3 text-sm font-semibold text-strong shadow-ui select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent', className)}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 bg-accent-soft" style={{ width: `${progress * 100}%` }} />
      <span className="relative">{children}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */

export interface HourglassProps { /** 0 to 100. */ value: number; size?: number; label?: string; /** Calm: accent sand. Expressive: warm orange sand. */ register?: Register; className?: string }

/** An hourglass whose sand follows a progress value. */
export function Hourglass({ value, size = 96, label = 'Progress', register, className }: HourglassProps) {
  const calm = useRegister(register) === 'calm';
  const sand = calm ? 'var(--ui-accent)' : 'var(--ui-orange-edge)';
  const p = Math.min(100, Math.max(0, value)) / 100;
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, '');
  return (
    <svg role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} viewBox="0 0 60 90" width={size * (60 / 90)} height={size} className={className}>
      <defs>
        <clipPath id={`${id}t`}><path d="M12 10 H48 C48 30 32 38 30 45 C28 38 12 30 12 10Z" /></clipPath>
        <clipPath id={`${id}b`}><path d="M30 45 C32 52 48 60 48 80 H12 C12 60 28 52 30 45Z" /></clipPath>
      </defs>
      <rect x="12" y={10 + 35 * p} width="36" height="35" clipPath={`url(#${id}t)`} fill={sand} />
      <rect x="12" y={80 - 35 * p} width="36" height="35" clipPath={`url(#${id}b)`} fill={sand} />
      {p > 0 && p < 1 && (
        <motion.line x1="30" y1="44" x2="30" y2={80 - 35 * p} stroke={calm ? 'var(--ui-accent-ink)' : 'var(--ui-orange-ink)'} strokeWidth="1" strokeDasharray="2 3" animate={reduce ? undefined : { strokeDashoffset: [0, -10] }} transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }} />
      )}
      <path d="M12 10 H48 C48 30 32 38 30 45 C32 52 48 60 48 80 H12 C12 60 28 52 30 45 C28 38 12 30 12 10Z" fill="none" stroke="var(--ui-line-strong)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="4" width="48" height="6" rx="3" fill="var(--ui-muted)" />
      <rect x="6" y="80" width="48" height="6" rx="3" fill="var(--ui-muted)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */

export interface PollOption { id: string; label: string; icon: ComponentType<{ className?: string }>; tone?: Tone }
export const DEFAULT_POLL: PollOption[] = [
  { id: 'inspired', label: 'Inspired', icon: Smile, tone: 'green' },
  { id: 'curious', label: 'Curious', icon: Meh, tone: 'blue' },
  { id: 'unsure', label: 'Unsure', icon: Frown, tone: 'orange' },
];

/** A one-tap feeling poll. */
export function SentimentPoll({ question = 'A quick feeling?', options = DEFAULT_POLL, value, onChange, thanks = 'Thank you!', className }: { question?: string; options?: PollOption[]; value?: string | null; onChange?: (id: string) => void; thanks?: string; className?: string }) {
  const [inner, setInner] = useState<string | null>(null);
  const selected = value !== undefined ? value : inner;
  const qid = useId();
  return (
    <div className={cn('rounded-ui-2xl border border-line bg-surface p-6 text-center shadow-ui', className)}>
      <p id={qid} className="mb-4 font-semibold text-strong">{question}</p>
      <div role="radiogroup" aria-labelledby={qid} className="flex justify-center gap-3">
        {options.map((o) => {
          const on = selected === o.id;
          const t = o.tone ?? 'neutral';
          return (
            <motion.button
              key={o.id} type="button" role="radio" aria-checked={on}
              whileTap={{ scale: 0.92 }}
              onClick={() => { setInner(o.id); onChange?.(o.id); }}
              className={cn('flex w-24 cursor-pointer flex-col items-center gap-1.5 rounded-ui-xl border px-3 py-3 transition', on ? 'scale-105 shadow-ui' : 'border-transparent text-muted hover:bg-hover')}
              style={on ? { background: `var(--ui-${t}-bg)`, borderColor: `var(--ui-${t}-edge)`, color: `var(--ui-${t}-ink)` } : undefined}
            >
              <o.icon className="size-6" />
              <span className="text-xs font-medium">{o.label}</span>
            </motion.button>
          );
        })}
      </div>
      <p role="status" className="mt-4 h-4 text-xs text-accent-ink">{selected ? thanks : ''}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface MoodSliderProps { value?: number; defaultValue?: number; onChange?: (v: number) => void; question?: string; labels?: [string, string]; messages?: [string, string, string]; from?: Tone; to?: Tone; className?: string }

/** A slider whose card colour drifts between two semantic tones. */
export function MoodSlider({ value, defaultValue = 50, onChange, question = 'How do you feel right now?', labels = ['Calm', 'Lively'], messages = ['Calm first.', 'Right in balance.', 'A bit of pep!'], from = 'blue', to = 'orange', className }: MoodSliderProps) {
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const mid = useId();
  const msg = v < 34 ? messages[0] : v > 66 ? messages[2] : messages[1];
  return (
    <div className={cn('rounded-ui-2xl p-8 text-center transition-colors duration-700', className)} style={{ background: `color-mix(in oklab, var(--ui-${to}-bg) ${v}%, var(--ui-${from}-bg))` }}>
      <label htmlFor={mid} className="mb-6 block font-display text-xl text-strong">{question}</label>
      <div className="mb-3 flex justify-between px-1 text-[10px] font-bold tracking-widest text-muted uppercase" aria-hidden><span>{labels[0]}</span><span>{labels[1]}</span></div>
      <input id={mid} type="range" min={0} max={100} value={v} aria-valuetext={`${v}, ${msg}`} onChange={(e) => { setInner(+e.target.value); onChange?.(+e.target.value); }} className="w-full cursor-pointer accent-[var(--ui-strong)]" />
      <p aria-live="polite" className="mt-4 text-sm text-body italic">{msg}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface ReadingProgressBarProps { /** Scrollable element; the window when omitted. */ container?: RefObject<HTMLElement | null>; position?: 'fixed' | 'static'; label?: string; className?: string }

/** A thin bar that fills as the reader scrolls. */
export function ReadingProgressBar({ container, position = 'fixed', label = 'Reading progress', className }: ReadingProgressBarProps) {
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const [pct, setPct] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPct(Math.round(v * 100)));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className={cn('h-1.5 w-full bg-hover', position === 'fixed' ? 'fixed inset-x-0 top-0 z-50' : 'sticky top-0 z-10 rounded-ui-pill', className)}>
      <motion.div className="h-full origin-left rounded-ui-pill bg-accent" style={{ scaleX }} />
    </div>
  );
}

