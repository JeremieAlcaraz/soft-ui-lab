import { useId, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../lib/cn';
import { accentStep, useRegister, type Register } from '../lib/register';

export type LevelTone = 'red' | 'violet' | 'green' | 'orange' | 'blue' | 'indigo';

export interface LevelTier {
  min: number;
  name: string;
  tone: LevelTone;
}

/** Default tiers: every tier takes a semantic colour trio from the tokens. */
export const DEFAULT_TIERS: LevelTier[] = [
  { min: 1, name: 'Soft dawn', tone: 'red' },
  { min: 10, name: 'Lavender dream', tone: 'violet' },
  { min: 25, name: 'Fresh mint', tone: 'green' },
  { min: 45, name: 'Peach sky', tone: 'orange' },
  { min: 65, name: 'Clear lagoon', tone: 'blue' },
  { min: 85, name: 'Night garden', tone: 'indigo' },
];

export function tierFor(level: number, tiers: LevelTier[] = DEFAULT_TIERS): LevelTier {
  return [...tiers].sort((a, b) => b.min - a.min).find((t) => level >= t.min) ?? tiers[0];
}

const sizes = { xs: 24, sm: 32, md: 44, lg: 56 } as const;
const fonts = { xs: 9, sm: 11, md: 14, lg: 18 } as const;
const HEART = 'M12 21.35 C10.1 19.6 4 14.2 2.5 10.2 C0.8 5.8 4.2 1.8 8 1.8 C10.2 1.8 11.4 3 12 4 C12.6 3 13.8 1.8 16 1.8 C19.8 1.8 23.2 5.8 21.5 10.2 C20 14.2 13.9 19.6 12 21.35 Z';

export interface LevelHeartProps {
  level: number;
  size?: keyof typeof sizes;
  /** "inside": number in the heart; "pill": heart + tier name. */
  variant?: 'inside' | 'pill';
  tiers?: LevelTier[];
  /** Calm: an accent ramp. Expressive: one colour per tier. */
  register?: Register;
  className?: string;
}

/** A chubby level heart whose colour follows the tier. Pops when the level changes. */
export function LevelHeart({ level, size = 'md', variant = 'inside', tiers, register, className }: LevelHeartProps) {
  const tier = tierFor(level, tiers);
  const list = tiers ?? DEFAULT_TIERS;
  const calm = useRegister(register) === 'calm';
  const step = accentStep(list.indexOf(tier) / Math.max(1, list.length - 1));
  const grad = useId();
  const reduce = useReducedMotion();
  const px = sizes[size];
  const edge = calm ? step.edge : `var(--ui-${tier.tone}-edge)`;
  const ink = calm ? step.ink : `var(--ui-${tier.tone}-ink)`;
  const bg = calm ? step.bg : `var(--ui-${tier.tone}-bg)`;

  const heart = (withText: boolean) => (
    <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden style={{ filter: `drop-shadow(0 4px 6px color-mix(in oklab, ${ink} 30%, transparent))` }}>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`color-mix(in oklab, ${ink} 55%, ${bg})`} />
          <stop offset="100%" stopColor={bg} />
        </linearGradient>
      </defs>
      <path d={HEART} fill={`url(#${grad})`} stroke="var(--ui-surface)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.5 4.5 C5.5 5.5 5.1 7 5.5 8 M14.5 4.5 C14 5 13.8 5.8 14 6.5" stroke="var(--ui-surface)" strokeWidth="0.75" strokeLinecap="round" opacity="0.7" fill="none" />
      {withText && (
        <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fill={ink} style={{ fontSize: fonts[size] * (24 / px), fontWeight: 800, fontFamily: 'var(--ui-font-sans)' }}>
          {level}
        </text>
      )}
    </svg>
  );

  return (
    <motion.span
      key={level}
      initial={reduce ? false : { scale: 0.6, rotate: -15 }}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={reduce ? undefined : { scale: 1.1, rotate: 3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={cn('inline-flex select-none items-center', variant === 'pill' && 'gap-1.5 rounded-ui-pill border py-0.5 pr-3 pl-1 text-xs font-semibold', className)}
      style={variant === 'pill' ? { background: bg, borderColor: edge, color: ink } : undefined}
      aria-label={`Level ${level}, ${tier.name}`}
      role="img"
    >
      {heart(variant === 'inside')}
      {variant === 'pill' && <span>Lv {level} · {tier.name}</span>}
    </motion.span>
  );
}

export interface AvatarWithHeartProps {
  level: number;
  /** An emoji, initials or an <img>. */
  avatar: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  tiers?: LevelTier[];
  /** Calm: an accent ramp. Expressive: one colour per tier. */
  register?: Register;
  className?: string;
}

const frames = { sm: 'size-16 text-3xl', md: 'size-24 text-5xl', lg: 'size-32 text-6xl' } as const;
const badge = { sm: 'xs', md: 'sm', lg: 'md' } as const;

/** An avatar in a tier-coloured halo, with its level heart tucked underneath. */
export function AvatarWithHeart({ level, avatar, size = 'md', tiers, register, className }: AvatarWithHeartProps) {
  const tier = tierFor(level, tiers);
  const list = tiers ?? DEFAULT_TIERS;
  const calm = useRegister(register) === 'calm';
  const step = accentStep(list.indexOf(tier) / Math.max(1, list.length - 1));
  const halo = calm ? `conic-gradient(from 0deg, ${step.edge}, ${step.bg}, ${step.edge})` : `conic-gradient(from 0deg, var(--ui-${tier.tone}-edge), var(--ui-${tier.tone}-bg), var(--ui-${tier.tone}-edge))`;
  const reduce = useReducedMotion();
  return (
    <span className={cn('relative inline-flex', className)}>
      <motion.span
        aria-hidden
        className="absolute -inset-1.5 rounded-full"
        style={{ background: halo }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
      />
      <span className={cn('relative grid place-items-center overflow-hidden rounded-full border-4 border-surface bg-surface-2 shadow-ui', frames[size])}>{avatar}</span>
      <span className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2">
        <LevelHeart level={level} size={badge[size]} tiers={tiers} register={register} />
      </span>
    </span>
  );
}
