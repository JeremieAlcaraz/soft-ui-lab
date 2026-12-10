import { useEffect, useId, useState, type RefObject } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { cn } from '../lib/cn';

export interface HeartScrollProps {
  /** Scrollable element to follow. Defaults to the page. */
  container?: RefObject<HTMLElement | null>;
  /** Small caption under the heart. */
  label?: string;
  /** "fixed" pins it bottom-left of the viewport; "static" leaves it in the flow. */
  position?: 'fixed' | 'static';
  size?: number;
  className?: string;
}

const HEART = 'M50 85 C50 85 15 65 15 35 C15 15 40 10 50 30 C60 10 85 15 85 35 C85 65 50 85 50 85 Z';
const WAVE_A = 'M-100 0 Q-75 -15 -50 0 T0 0 T50 0 T100 0 T150 0 T200 0 V150 H-100 Z';
const WAVE_B = 'M-100 0 Q-75 15 -50 0 T0 0 T50 0 T100 0 T150 0 T200 0 V150 H-100 Z';

/** Reading progress as a heart that fills with a gently waving liquid. */
export function HeartScroll({ container, label = 'Read', position = 'fixed', size = 112, className }: HeartScrollProps) {
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const fillY = useTransform(smooth, [0, 1], [100, 15]);
  const [percent, setPercent] = useState(0);
  const reduce = useReducedMotion();
  const clip = useId();
  useMotionValueEvent(smooth, 'change', (v) => setPercent(Math.round(v * 100)));
  useEffect(() => setPercent(Math.round(scrollYProgress.get() * 100)), [scrollYProgress]);
  const over = percent > 45;

  return (
    <div
      className={cn('pointer-events-none flex flex-col items-center gap-2', position === 'fixed' && 'fixed bottom-8 left-8 z-40', className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full drop-shadow-[0_10px_18px_color-mix(in_oklab,var(--ui-accent)_30%,transparent)]">
          <defs>
            <clipPath id={clip}><path d={HEART} /></clipPath>
          </defs>
          <path d={HEART} fill="var(--ui-surface)" stroke="var(--ui-accent-soft)" strokeWidth="2" />
          <g clipPath={`url(#${clip})`}>
            <motion.g style={{ y: fillY }}>
              <motion.path d={WAVE_A} fill="var(--ui-accent)" opacity={0.45} animate={reduce ? undefined : { x: [-100, 0] }} transition={{ repeat: Infinity, duration: 2.5, ease: 'linear' }} />
              <motion.path d={WAVE_B} fill="var(--ui-accent)" animate={reduce ? undefined : { x: [0, -100] }} transition={{ repeat: Infinity, duration: 4, ease: 'linear' }} />
            </motion.g>
          </g>
          <path d={HEART} fill="none" stroke="var(--ui-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pt-1">
          <span className={cn('font-mono text-lg font-bold tabular-nums transition-colors', over ? 'text-on-accent' : 'text-accent')}>{percent}%</span>
        </div>
      </div>
      {label && (
        <span className="rounded-ui-pill border border-accent-edge bg-glass px-2 py-0.5 text-[10px] font-bold tracking-[0.2em] text-accent uppercase shadow-ui backdrop-blur-sm">{label}</span>
      )}
    </div>
  );
}
