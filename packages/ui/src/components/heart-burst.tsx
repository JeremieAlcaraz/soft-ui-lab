import { useCallback, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { cn } from '../lib/cn';

export interface HeartBurstProps {
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  count?: number;
  label?: string;
  className?: string;
}

interface Burst { id: number; hearts: { dx: number; dy: number; rot: number; s: number }[]; dots: { a: number; d: number }[] }

const tones = ['var(--ui-accent)', 'var(--ui-red-ink)', 'var(--ui-violet-ink)', 'var(--ui-orange-ink)'];

function makeBurst(): Burst {
  return {
    id: Date.now() + Math.random(),
    hearts: Array.from({ length: 6 }, () => ({ dx: (Math.random() - 0.5) * 120, dy: -60 - Math.random() * 70, rot: (Math.random() - 0.5) * 60, s: 0.6 + Math.random() * 0.6 })),
    dots: Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2, d: 28 + Math.random() * 22 })),
  };
}

/** A like button: the heart pops, a ring of sparks bursts and small hearts float away. */
export function HeartBurst({ liked: likedProp, defaultLiked = false, onLikedChange, count, label = 'Like', className }: HeartBurstProps) {
  const [inner, setInner] = useState(defaultLiked);
  const liked = likedProp ?? inner;
  const [bursts, setBursts] = useState<Burst[]>([]);
  const reduce = useReducedMotion();

  const toggle = useCallback(() => {
    const next = !liked;
    if (likedProp === undefined) setInner(next);
    onLikedChange?.(next);
    if (next && !reduce) {
      const b = makeBurst();
      setBursts((all) => [...all, b]);
      setTimeout(() => setBursts((all) => all.filter((x) => x.id !== b.id)), 1600);
    }
  }, [liked, likedProp, onLikedChange, reduce]);

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={label}
      onClick={toggle}
      className={cn('group relative inline-flex cursor-pointer items-center gap-2 rounded-ui-pill bg-surface px-4 py-2 text-sm font-medium text-ink shadow-ui transition hover:shadow-ui-hover', className)}
    >
      <span className="relative grid size-6 place-items-center">
        <motion.span key={String(liked)} initial={reduce ? false : { scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 14 }}>
          <Heart className={cn('size-6 transition-colors', liked ? 'fill-[var(--ui-accent)] text-accent' : 'text-muted group-hover:text-accent')} />
        </motion.span>
        <AnimatePresence>
          {bursts.map((b) => (
            <span key={b.id} className="pointer-events-none absolute inset-0" aria-hidden>
              <motion.span className="absolute inset-0 rounded-full border-2 border-accent" initial={{ scale: 0.6, opacity: 0.9 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 0.5 }} />
              {b.dots.map((d, i) => (
                <motion.span
                  key={i}
                  className="absolute top-1/2 left-1/2 size-1.5 rounded-full"
                  style={{ background: tones[i % tones.length] }}
                  initial={{ x: -3, y: -3, scale: 1, opacity: 1 }}
                  animate={{ x: Math.cos(d.a) * d.d - 3, y: Math.sin(d.a) * d.d - 3, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
                />
              ))}
              {b.hearts.map((h, i) => (
                <motion.span
                  key={`h${i}`}
                  className="absolute top-0 left-0"
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                  animate={{ x: h.dx, y: h.dy, scale: h.s, opacity: 0, rotate: h.rot }}
                  transition={{ duration: 1.3, ease: 'easeOut' }}
                >
                  <Heart className="size-6" style={{ color: tones[i % tones.length], fill: tones[i % tones.length] }} />
                </motion.span>
              ))}
            </span>
          ))}
        </AnimatePresence>
      </span>
      {count !== undefined && <span className="tabular-nums">{count + (liked && !defaultLiked && likedProp === undefined ? 1 : 0)}</span>}
    </button>
  );
}
