import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, Headphones, Pause, Play, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

type Tone = 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';
const trio = (t: Tone) => ({ background: `var(--ui-${t}-bg)`, borderColor: `var(--ui-${t}-edge)`, color: `var(--ui-${t}-ink)` });

/* ------------------------------------------------------------------ */

export interface BeforeAfterProps { before: ReactNode; after: ReactNode; beforeLabel?: string; afterLabel?: string; initial?: number; className?: string }

/** Compare two layers with a draggable split. The handle is a real range input, so keys work too. */
export function BeforeAfterSlider({ before, after, beforeLabel = 'Before', afterLabel = 'After', initial = 50, className }: BeforeAfterProps) {
  const [v, setV] = useState(initial);
  return (
    <div className={cn('relative aspect-video w-full overflow-hidden rounded-ui-2xl border border-line shadow-ui select-none', className)}>
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>{before}</div>
      <span className="absolute top-3 left-3 rounded-ui-pill bg-glass px-2.5 py-1 text-[11px] font-semibold text-strong backdrop-blur" style={{ opacity: v > 12 ? 1 : 0 }}>{beforeLabel}</span>
      <span className="absolute top-3 right-3 rounded-ui-pill bg-glass px-2.5 py-1 text-[11px] font-semibold text-strong backdrop-blur" style={{ opacity: v < 88 ? 1 : 0 }}>{afterLabel}</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-surface shadow-ui" style={{ left: `${v}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-surface text-muted shadow-ui-pop">
          <span className="flex gap-0.5"><span className="h-3 w-0.5 rounded bg-current" /><span className="h-3 w-0.5 rounded bg-current" /></span>
        </span>
      </div>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label={`${beforeLabel} and ${afterLabel} split`} aria-valuetext={`${v}% ${beforeLabel.toLowerCase()}`} className="peer absolute inset-0 size-full cursor-ew-resize opacity-0" />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-ui-2xl ring-accent peer-focus-visible:ring-2" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface Step { title: ReactNode; description?: ReactNode }

/** Numbered steps on a vertical rail; steps before `current` are ticked. */
export function VerticalStepper({ steps, current = 0, onStepClick, className }: { steps: Step[]; current?: number; onStepClick?: (i: number) => void; className?: string }) {
  return (
    <ol className={cn('relative', className)}>
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'next';
        const Tag = onStepClick ? 'button' : 'div';
        return (
          <li key={i} className="relative pb-7 pl-14 last:pb-0" aria-current={state === 'current' ? 'step' : undefined}>
            {i < steps.length - 1 && <span aria-hidden className={cn('absolute top-10 bottom-0 left-[19px] w-0.5 rounded', state === 'done' ? 'bg-accent' : 'bg-line-strong')} />}
            <Tag {...(onStepClick ? { type: 'button' as const, onClick: () => onStepClick(i) } : {})} className={cn('absolute top-0 left-0 grid size-10 place-items-center rounded-full border-2 text-sm font-bold transition', state === 'done' && 'border-accent bg-accent text-on-accent', state === 'current' && 'border-accent bg-accent-soft text-accent-ink shadow-ui', state === 'next' && 'border-line-strong bg-surface text-muted', onStepClick && 'cursor-pointer')}>
              {state === 'done' ? <Check className="size-4" /> : i + 1}
              {onStepClick && <span className="sr-only">Go to step {i + 1}</span>}
            </Tag>
            <h4 className={cn('pt-2 text-base font-semibold', state === 'next' ? 'text-muted' : 'text-strong')}>{s.title}</h4>
            {s.description && <p className="mt-1 text-sm leading-relaxed text-body">{s.description}</p>}
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */

/** A rounded badge with an optional live dot. */
export function SoftBadge({ tone = 'neutral', dot, pulse, children, className }: { tone?: Tone; dot?: boolean; pulse?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-ui-pill border px-2.5 py-0.5 text-xs font-medium', className)} style={trio(tone)}>
      {dot && (
        <span className="relative flex size-1.5">
          {pulse && <span aria-hidden className="absolute inset-0 rounded-full bg-current opacity-60 motion-safe:animate-ping" />}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */

/** A dotted-underline word that shows its definition on hover or focus. */
export function TooltipTerm({ term, children, className }: { term: ReactNode; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-describedby={open ? id : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} className={cn('cursor-help font-medium text-accent-ink underline decoration-accent decoration-dotted decoration-2 underline-offset-4', className)}>
        {term}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span id={id} role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} className="absolute bottom-full left-1/2 z-20 mb-2 w-60 -translate-x-1/2 rounded-ui-lg bg-strong px-3 py-2 text-xs leading-relaxed font-normal text-canvas shadow-ui-pop">
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/* ------------------------------------------------------------------ */

export interface AccordionItem { id: string; title: ReactNode; content: ReactNode }

/** Calm collapsible rows. One open at a time unless `multiple`. */
export function SoftAccordion({ items, multiple, defaultOpen = [], className }: { items: AccordionItem[]; multiple?: boolean; defaultOpen?: string[]; className?: string }) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const base = useId();
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]));
  return (
    <div className={cn('divide-y divide-line overflow-hidden rounded-ui-2xl border border-line bg-surface shadow-ui', className)}>
      {items.map((it) => {
        const on = open.includes(it.id);
        return (
          <div key={it.id}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`${base}-${it.id}`} onClick={() => toggle(it.id)} className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-strong transition hover:bg-hover">
                {it.title}
                <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform duration-300', on && 'rotate-180')} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`${base}-${it.id}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="px-5 pb-5 text-sm leading-relaxed text-body">{it.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface GlassDialogProps { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; className?: string }

/** A frosted dialog over two slowly drifting colour blobs. Escape and the backdrop close it. */
export function GlassDialog({ open, onClose, title, children, footer, className }: GlassDialogProps) {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const tid = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); prev?.focus?.(); };
  }, [open, onClose]);
  const blob = (tone: string, cls: string, d: number) => (
    <motion.div aria-hidden className={cn('absolute size-64 rounded-full blur-3xl', cls)} style={{ background: tone }} animate={reduce ? undefined : { x: [0, 30, -10, 0], y: [0, -20, 20, 0] }} transition={{ duration: d, repeat: Infinity, ease: 'easeInOut' }} />
  );
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-scrim backdrop-blur-sm" onClick={onClose} />
          <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
            <div className="relative size-0">
              {blob('var(--ui-accent)', '-top-48 -left-56 opacity-40', 14)}
              {blob('var(--ui-violet-edge)', '-top-8 left-0 opacity-50', 18)}
            </div>
          </div>
          <motion.div
            ref={panel} role="dialog" aria-modal="true" aria-labelledby={tid} tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className={cn('relative w-full max-w-md rounded-ui-2xl border border-line bg-glass p-6 shadow-ui-pop backdrop-blur-2xl outline-none', className)}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 id={tid} className="font-display text-xl text-strong">{title}</h2>
              <button type="button" aria-label="Close" onClick={onClose} className="-m-1 cursor-pointer rounded-full p-1.5 text-muted transition hover:bg-hover hover:text-ink"><X className="size-4" /></button>
            </div>
            <div className="text-sm leading-relaxed text-body">{children}</div>
            {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */

export interface PodcastMiniPlayerProps {
  title: string;
  kicker?: string;
  /** Length in seconds. Ignored when `src` gives a real duration. */
  duration?: number;
  /** Optional audio URL. Without it the player is a silent demo that only moves the progress. */
  src?: string;
  cover?: ReactNode;
  /** Calm: a light card. Expressive: a dark, contrasted bar. */
  register?: Register;
  className?: string;
}

const BARS = [3, 6, 4, 8, 5, 9, 4, 7, 10, 6, 4, 7, 3, 5, 8, 6, 4, 7, 5, 3, 6, 8, 4, 6];
export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** A compact episode player with a seekable waveform. */
export function PodcastMiniPlayer({ title, kicker = 'Episode', duration = 860, src, cover, register, className }: PodcastMiniPlayerProps) {
  const calm = useRegister(register) === 'calm';
  const reduce = useReducedMotion();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [len, setLen] = useState(duration);
  useEffect(() => {
    if (src || !playing) return;
    const id = setInterval(() => setT((x) => { if (x + 1 >= len) { setPlaying(false); return len; } return x + 1; }), 1000);
    return () => clearInterval(id);
  }, [playing, len, src]);
  const toggle = () => {
    if (src && audio.current) { if (playing) audio.current.pause(); else void audio.current.play(); }
    if (!src && t >= len) setT(0);
    setPlaying((p) => !p);
  };
  const seek = (v: number) => { setT(v); if (audio.current) audio.current.currentTime = v; };
  const played = t / len;
  return (
    <div className={cn('flex items-center gap-4 rounded-ui-2xl p-3 pr-5', calm ? 'border border-line bg-surface text-ink shadow-ui' : 'bg-strong text-canvas shadow-ui-pop', className)}>
      {src && <audio ref={audio} src={src} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setLen(e.currentTarget.duration)} onEnded={() => setPlaying(false)} />}
      <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="relative grid size-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-ui-xl bg-accent text-on-accent">
        {cover && <span aria-hidden className="absolute inset-0 opacity-70">{cover}</span>}
        <span className="relative">{playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 translate-x-0.5 fill-current" />}</span>
      </button>
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 flex items-center gap-1.5 text-[10px] tracking-widest uppercase opacity-60"><Headphones className="size-3" aria-hidden /> {kicker}</p>
        <p className="truncate text-sm font-semibold">{title}</p>
        <div className="relative mt-2 flex h-6 items-end gap-[3px]">
          {BARS.map((h, i) => {
            const on = i / BARS.length < played;
            return (
              <motion.span key={i} aria-hidden className="w-1 flex-1 rounded-full" style={{ background: on ? 'var(--ui-accent)' : 'currentColor', opacity: on ? 1 : 0.3, height: `${h * 10}%` }}
                animate={playing && !reduce ? { scaleY: [1, 0.6 + ((i * 7) % 5) / 10, 1] } : { scaleY: 1 }} transition={{ duration: 0.8 + (i % 4) * 0.15, repeat: playing ? Infinity : 0 }} />
            );
          })}
          <input type="range" min={0} max={Math.round(len)} value={Math.round(t)} onChange={(e) => seek(+e.target.value)} aria-label="Seek" aria-valuetext={`${formatTime(t)} of ${formatTime(len)}`} className="absolute inset-0 cursor-pointer opacity-0" />
        </div>
      </div>
      <span className="shrink-0 font-mono text-[11px] tabular-nums opacity-60">{formatTime(len - t)}</span>
    </div>
  );
}
