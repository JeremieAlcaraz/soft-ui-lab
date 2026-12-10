import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SmilePlus } from 'lucide-react';
import { cn } from '../lib/cn';

export const DEFAULT_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '✨'];

export interface ReactionPillProps {
  /** Called with the chosen emoji. */
  onReact: (reaction: string) => void;
  reactions?: string[];
  /** Accessible label of the trigger button. */
  label?: string;
  className?: string;
}

/** A small trigger that blooms into a springy row of emoji reactions on hover or focus. */
export function ReactionPill({ onReact, reactions = DEFAULT_REACTIONS, label = 'Add reaction', className }: ReactionPillProps) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="cursor-pointer rounded-ui-pill bg-surface-2 p-1.5 text-muted transition-colors duration-200 hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        <SmilePlus size={20} strokeWidth={2} aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <div className="absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2">
            <motion.div
              role="menu"
              aria-label="Reactions"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 15, scale: 0.8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.9, filter: 'blur(2px)' }}
              transition={{ type: 'spring', bounce: 0.5, duration: 0.5 }}
              className="flex origin-bottom items-center gap-1 rounded-ui-pill bg-glass p-1.5 shadow-ui-pop backdrop-blur-md"
            >
              {reactions.map((emoji, index) => (
                <motion.button
                  key={emoji}
                  type="button"
                  role="menuitem"
                  aria-label={`React with ${emoji}`}
                  onClick={() => { onReact(emoji); setOpen(false); }}
                  initial={reduce ? false : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, type: 'spring', bounce: 0.6 }}
                  whileHover={reduce ? undefined : { scale: 1.4, originY: 0.8 }}
                  className="cursor-pointer select-none rounded-ui-pill px-1.5 py-0.5 text-2xl transition-colors hover:bg-hover"
                >
                  {emoji}
                </motion.button>
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface ReactionCount { emoji: string; count: number; mine?: boolean }

/** Compact counters shown next to a ReactionPill. */
export function ReactionCounts({ items, onToggle }: { items: ReactionCount[]; onToggle?: (emoji: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <AnimatePresence initial={false}>
        {items.filter((r) => r.count > 0).map((r) => (
          <motion.button
            layout
            key={r.emoji}
            type="button"
            onClick={() => onToggle?.(r.emoji)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            aria-pressed={!!r.mine}
            className={cn(
              'inline-flex h-7 cursor-pointer items-center gap-1 rounded-ui-pill px-2.5 text-xs font-medium tabular-nums transition-colors',
              r.mine ? 'bg-accent-soft text-accent-ink ring-1 ring-accent-edge' : 'bg-surface-2 text-body hover:bg-hover',
            )}
          >
            <span aria-hidden>{r.emoji}</span>
            {r.count}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
