import type { ComponentType, ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, Info, Lightbulb, OctagonAlert, Star } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

export type AtomTone = 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';
const trio = (t: AtomTone) => ({ background: `var(--ui-${t}-bg)`, borderColor: `var(--ui-${t}-edge)`, color: `var(--ui-${t}-ink)` });

const calloutKinds = {
  info: { tone: 'blue', icon: Info },
  tip: { tone: 'green', icon: Lightbulb },
  warning: { tone: 'orange', icon: AlertTriangle },
  danger: { tone: 'red', icon: OctagonAlert },
} as const;

/** A tinted note block: info, tip, warning or danger. */
export function Callout({ kind = 'info', title, children, className }: { kind?: keyof typeof calloutKinds; title?: ReactNode; children: ReactNode; className?: string }) {
  const k = calloutKinds[kind];
  return (
    <div role="note" className={cn('flex gap-3 rounded-ui-lg border p-4', className)} style={trio(k.tone)}>
      <k.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="text-sm leading-relaxed">
        {title && <div className="mb-0.5 font-semibold">{title}</div>}
        {children}
      </div>
    </div>
  );
}

/** A small uppercase label. */
export function Pill({ tone = 'neutral', children, className }: { tone?: AtomTone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-block w-fit self-start rounded-ui-pill border px-3 py-1 text-[10px] font-bold tracking-wider uppercase', className)} style={trio(tone)}>{children}</span>;
}

export interface Stat { label: string; value: ReactNode; icon: ComponentType<{ className?: string }>; tone?: AtomTone }

/** Key numbers in a grid of cards. */
export function StatGrid({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-4', className)}>
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-3 rounded-ui-xl border border-line bg-surface p-4 shadow-ui">
          <span className="grid size-10 shrink-0 place-items-center rounded-ui-lg" style={trio(s.tone ?? 'blue')}><s.icon className="size-5" /></span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold tracking-wider text-faint uppercase">{s.label}</p>
            <p className="text-lg font-black text-strong">{s.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** A 4×2 bento layout. Give items `className="col-span-2 row-span-2"` and so on. */
export function BentoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid auto-rows-[8rem] grid-cols-2 gap-3 sm:grid-cols-4', className)}>{children}</div>;
}

export function BentoItem({ children, tone, register, className }: { children: ReactNode; tone?: AtomTone; /** Calm ignores the tint fill and keeps neutral tiles. */ register?: Register; className?: string }) {
  const expressive = useRegister(register) === 'expressive';
  const tinted = tone && expressive;
  return (
    <div className={cn('flex flex-col justify-between rounded-ui-2xl border p-4', !tinted && 'border-line bg-surface-2 text-ink', className)} style={tinted ? trio(tone) : undefined}>
      {children}
    </div>
  );
}

/** A ring that animates to its value. */
export function CircularProgress({ value, size = 64, stroke = 6, tone, label }: { value: number; size?: number; stroke?: number; tone?: AtomTone; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const reduce = useReducedMotion();
  const color = tone ? `var(--ui-${tone}-ink)` : 'var(--ui-accent)';
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle r={r} cx={size / 2} cy={size / 2} fill="none" stroke="var(--ui-line)" strokeWidth={stroke} />
        <motion.circle r={r} cx={size / 2} cy={size / 2} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c - (v / 100) * c : c }} whileInView={{ strokeDashoffset: c - (v / 100) * c }} viewport={{ once: true }} transition={{ duration: 1, ease: 'easeOut' }} />
      </svg>
      <span className="absolute text-[11px] font-black text-strong tabular-nums">{v}%</span>
    </span>
  );
}

export interface TimelineEntry { title: string; description?: string; time?: string }

/** A vertical timeline with a soft rail. */
export function Timeline({ items, className }: { items: TimelineEntry[]; className?: string }) {
  return (
    <ol className={cn('relative space-y-6 before:absolute before:top-0 before:left-5 before:h-full before:w-0.5 before:-translate-x-px before:bg-[linear-gradient(to_bottom,transparent,var(--ui-line-strong),transparent)]', className)}>
      {items.map((it, i) => (
        <li key={i} className="relative pl-14">
          <span className="absolute top-0 left-0 z-10 grid size-10 place-items-center rounded-full border-2 border-line bg-surface"><span className="size-2 rounded-full bg-accent" /></span>
          {it.time && <span className="text-[10px] font-bold tracking-widest text-accent uppercase">{it.time}</span>}
          <h4 className="font-bold text-strong">{it.title}</h4>
          {it.description && <p className="text-sm text-muted">{it.description}</p>}
        </li>
      ))}
    </ol>
  );
}

/** A pull quote with a large soft quotation mark. */
export function Quote({ children, cite, className }: { children: ReactNode; cite?: ReactNode; className?: string }) {
  return (
    <figure className={cn('relative px-8 py-6', className)}>
      <span aria-hidden className="absolute top-0 left-0 font-display text-7xl leading-none text-accent-edge select-none">“</span>
      <blockquote className="relative text-lg leading-relaxed text-body italic">{children}</blockquote>
      {cite && <figcaption className="mt-3 text-sm font-bold text-strong">— {cite}</figcaption>}
    </figure>
  );
}

/** Read-only star rating. */
export function Rating({ value, max = 5, className }: { value: number; max?: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-1', className)} role="img" aria-label={`${value} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} className="size-4" style={i < value ? { color: 'var(--ui-orange-ink)', fill: 'var(--ui-orange-ink)' } : { color: 'var(--ui-line-strong)' }} />
      ))}
    </span>
  );
}
