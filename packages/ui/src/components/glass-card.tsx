import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface GlassCardProps {
  title: ReactNode;
  children?: ReactNode;
  /** Small label shown above the title. */
  eyebrow?: ReactNode;
  /** Colour of the blurred glow, taken from the semantic palette. */
  tone?: 'accent' | 'teal' | 'indigo' | 'violet' | 'orange' | 'green';
  className?: string;
}

const glow: Record<NonNullable<GlassCardProps['tone']>, string> = {
  accent: 'bg-accent',
  teal: 'bg-teal-ink',
  indigo: 'bg-indigo-ink',
  violet: 'bg-violet-ink',
  orange: 'bg-orange-ink',
  green: 'bg-green-ink',
};

/** A frosted card with a soft coloured glow, for definitions, callouts or quotes. */
export function GlassCard({ title, children, eyebrow, tone = 'accent', className }: GlassCardProps) {
  return (
    <div className={cn('relative isolate overflow-hidden rounded-ui-2xl bg-glass p-6 shadow-ui backdrop-blur-md', className)}>
      <div aria-hidden className={cn('absolute -top-12 -right-12 -z-10 size-36 rounded-full opacity-20 blur-2xl', glow[tone])} />
      <div aria-hidden className={cn('absolute -bottom-16 -left-10 -z-10 size-32 rounded-full opacity-10 blur-2xl', glow[tone])} />
      {eyebrow && <p className="mb-1 text-[11px] font-medium tracking-wider text-muted uppercase">{eyebrow}</p>}
      <h4 className="font-display text-lg font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">{title}</h4>
      {children && <div className="mt-2 text-sm leading-relaxed text-body">{children}</div>}
    </div>
  );
}
