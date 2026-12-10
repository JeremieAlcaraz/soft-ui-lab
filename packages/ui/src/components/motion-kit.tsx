import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { cn } from '../lib/cn';

type Tone = 'accent' | 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';
const ink = (t: Tone) => (t === 'accent' ? 'var(--ui-accent)' : `var(--ui-${t}-ink)`);
const soft = (t: Tone) => (t === 'accent' ? 'var(--ui-accent-soft)' : `var(--ui-${t}-bg)`);

/* ------------------------------------------------------------------ */

export interface MagneticButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> {
  /** How far the button follows the pointer, 0 to 1. */
  strength?: number;
  children: ReactNode;
}

/** A button that leans toward the pointer, then springs back. */
export function MagneticButton({ strength = 0.3, className, children, ...rest }: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 18 });
  const y = useSpring(0, { stiffness: 260, damping: 18 });
  const inner = { x: useTransform(x, (v) => v * 0.4), y: useTransform(y, (v) => v * 0.4) };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength);
    y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.button
      type="button"
      onPointerMove={move}
      onPointerLeave={reset}
      style={{ x, y }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      className={cn('relative inline-flex cursor-pointer items-center gap-2 rounded-ui-pill bg-strong px-7 py-3.5 text-sm font-semibold text-canvas shadow-ui-pop transition-shadow hover:shadow-ui-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent', className)}
      {...rest}
    >
      <motion.span style={inner} className="inline-flex items-center gap-2">{children}</motion.span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */

export interface TiltCardProps { children: ReactNode; /** Maximum tilt in degrees. */ max?: number; className?: string }

/** A card that tilts in 3D under the pointer, with a soft moving glare. */
export function TiltCard({ children, max = 10, className }: TiltCardProps) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 20 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const glare = useTransform([px, py] as const, ([a, b]: number[]) => `radial-gradient(circle at ${a * 100}% ${b * 100}%, color-mix(in oklab, var(--ui-surface) 55%, transparent), transparent 55%)`);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { px.set(0.5); py.set(0.5); };
  return (
    <div className="[perspective:900px]" onPointerMove={move} onPointerLeave={leave}>
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className={cn('relative overflow-hidden rounded-ui-2xl border border-line bg-surface shadow-ui-pop', className)}>
        {children}
        {!reduce && <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glare }} />}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface WaveDividerProps { tone?: Tone; /** Waves drift slowly sideways. */ animated?: boolean; flip?: boolean; height?: number; className?: string }

const WAVE = 'M0 40 Q150 0 300 40 T600 40 T900 40 T1200 40 T1500 40 T1800 40 T2100 40 T2400 40 V80 H0Z';

/** A calm two-layer wave to separate sections. */
export function WaveDivider({ tone = 'accent', animated = true, flip, height = 56, className }: WaveDividerProps) {
  const reduce = useReducedMotion();
  const drift = animated && !reduce;
  const layer = (opacity: number, duration: number, offset: number) => (
    <motion.svg
      aria-hidden
      viewBox="0 0 2400 80"
      preserveAspectRatio="none"
      className="absolute inset-y-0 left-0 h-full w-[200%]"
      style={{ opacity, translateY: offset }}
      animate={drift ? { x: ['0%', '-50%'] } : undefined}
      transition={drift ? { duration, ease: 'linear', repeat: Infinity } : undefined}
    >
      <path d={WAVE} fill={soft(tone)} />
      <path d={WAVE} fill={ink(tone)} opacity={0.12} />
    </motion.svg>
  );
  return (
    <div role="separator" className={cn('relative w-full overflow-hidden', flip && 'rotate-180', className)} style={{ height }}>
      {layer(1, 18, 0)}
      {layer(0.6, 26, 8)}
    </div>
  );
}

/* ------------------------------------------------------------------ */

export interface TypewriterTextProps { texts: string[]; /** Milliseconds per letter. */ speed?: number; pause?: number; loop?: boolean; className?: string }

/** Types each phrase letter by letter, then erases it. Screen readers get the first phrase at once. */
export function TypewriterText({ texts, speed = 55, pause = 1600, loop = true, className }: TypewriterTextProps) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(reduce ? texts[0] ?? '' : '');
  const [erasing, setErasing] = useState(false);
  useEffect(() => {
    if (reduce || !texts.length) return;
    const full = texts[index % texts.length];
    let t: ReturnType<typeof setTimeout>;
    if (!erasing && shown.length < full.length) t = setTimeout(() => setShown(full.slice(0, shown.length + 1)), speed);
    else if (!erasing) {
      if (!loop && index === texts.length - 1) return;
      t = setTimeout(() => setErasing(true), pause);
    } else if (shown.length > 0) t = setTimeout(() => setShown(shown.slice(0, -1)), speed / 2);
    else { setErasing(false); setIndex((i) => (i + 1) % texts.length); }
    return () => clearTimeout(t);
  }, [shown, erasing, index, texts, speed, pause, loop, reduce]);
  return (
    <span className={cn('inline-flex items-baseline rounded-ui bg-accent-soft px-2 font-mono text-accent-ink', className)}>
      <span className="sr-only">{texts.join(', ')}</span>
      <span aria-hidden>{reduce ? texts[0] : shown}</span>
      <span aria-hidden className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 bg-accent motion-safe:animate-pulse" />
    </span>
  );
}

/* ------------------------------------------------------------------ */

export interface ConfettiButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> { count?: number; children: ReactNode }

const confettiTones: Tone[] = ['accent', 'orange', 'green', 'violet', 'blue', 'red'];
let burstId = 0;

/** A button that throws a small handful of token-coloured confetti. */
export function ConfettiButton({ count = 22, children, onClick, className, ...rest }: ConfettiButtonProps) {
  const reduce = useReducedMotion();
  const [bursts, setBursts] = useState<{ id: number; bits: { x: number; y: number; r: number; tone: Tone; round: boolean }[] }[]>([]);
  const pop: ButtonHTMLAttributes<HTMLButtonElement>['onClick'] = (e) => {
    onClick?.(e);
    if (reduce) return;
    const id = ++burstId;
    const bits = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 60 + Math.random() * 70;
      return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 30, r: Math.random() * 360, tone: confettiTones[i % confettiTones.length], round: i % 3 === 0 };
    });
    setBursts((b) => [...b, { id, bits }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100);
  };
  return (
    <span className="relative inline-flex">
      <motion.button type="button" whileTap={reduce ? undefined : { scale: 0.92 }} onClick={pop} className={cn('inline-flex cursor-pointer items-center gap-2 rounded-ui-pill bg-accent px-6 py-3 text-sm font-semibold text-on-accent shadow-ui transition hover:shadow-ui-hover', className)} {...rest}>
        {children}
      </motion.button>
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2">
        <AnimatePresence>
          {bursts.flatMap((b) => b.bits.map((bit, i) => (
            <motion.span
              key={`${b.id}-${i}`}
              className={cn('absolute block', bit.round ? 'size-2 rounded-full' : 'h-1.5 w-2.5 rounded-[2px]')}
              style={{ background: ink(bit.tone) }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
              animate={{ x: bit.x, y: [0, bit.y, bit.y + 50], opacity: [1, 1, 0], rotate: bit.r, scale: 1 }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          )))}
        </AnimatePresence>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */

export interface SpotlightRevealProps { children: ReactNode; /** Text on the frosted cover. */ hint?: ReactNode; radius?: number; className?: string }

/** Content hidden under frosted glass; the pointer clears a soft circle. Click or press Enter to reveal it all. */
export function SpotlightReveal({ children, hint = 'Move here to reveal', radius = 110, className }: SpotlightRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const mask = pos ? `radial-gradient(circle ${radius}px at ${pos.x}px ${pos.y}px, transparent 0, transparent 60%, black 100%)` : undefined;
  return (
    <div
      ref={ref}
      className={cn('relative overflow-hidden rounded-ui-2xl border border-line', className)}
      onPointerMove={(e) => { const r = ref.current!.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
      onPointerLeave={() => setPos(null)}
    >
      {children}
      <button
        type="button"
        aria-pressed={open}
        aria-label={open ? 'Cover again' : 'Reveal the picture'}
        onClick={() => setOpen((o) => !o)}
        className="absolute inset-0 grid cursor-pointer place-items-center bg-glass backdrop-blur-xl transition-opacity duration-500 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
        style={{ opacity: open ? 0 : 1, maskImage: mask, WebkitMaskImage: mask }}
      >
        <span className={cn('px-8 text-center font-display text-lg text-body italic transition-opacity', pos && 'opacity-0')}>{hint}</span>
      </button>
    </div>
  );
}
