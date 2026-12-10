import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Cat, Heart, X } from 'lucide-react';
import { cn } from '../lib/cn';

export interface EnvelopeMessage {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  unread?: boolean;
}

export interface PawEnvelopeProps {
  messages: EnvelopeMessage[];
  title?: string;
  /** Opened state, if controlled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the opened inbox renders: inline in place of the envelope, or as a fixed overlay. */
  mode?: 'inline' | 'overlay';
  className?: string;
}

/* Envelope shades are mixed from the accent so any theme recolours them. */
const mix = (pct: number) => `color-mix(in oklab, var(--ui-accent) ${pct}%, var(--ui-surface))`;

function Paw() {
  return (
    <div className="relative flex h-[70px] w-[60px] justify-center rounded-t-full bg-surface pt-3 shadow-ui">
      <div className="relative size-10">
        <div className="absolute bottom-0 left-1 h-6 w-[30px] rounded-[14px_14px_8px_8px]" style={{ background: mix(55) }} />
        <div className="absolute top-0 left-0 h-3.5 w-3 -rotate-[15deg] rounded-full" style={{ background: mix(55) }} />
        <div className="absolute -top-1 left-3.5 h-3.5 w-3 rounded-full" style={{ background: mix(55) }} />
        <div className="absolute top-0 right-0 h-3.5 w-3 rotate-[15deg] rounded-full" style={{ background: mix(55) }} />
      </div>
    </div>
  );
}

function MessageRow({ message, index }: { message: EnvelopeMessage; index: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -20, y: 10 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay: 0.08 * index, type: 'spring', stiffness: 300, damping: 24 }}
      className={cn(
        'flex cursor-pointer gap-3.5 rounded-ui-xl p-3.5 transition-colors',
        message.unread ? 'bg-surface shadow-ui hover:bg-hover' : 'hover:bg-hover',
      )}
    >
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', message.unread ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-faint')}>
        <Heart className="size-5" fill={message.unread ? 'currentColor' : 'none'} fillOpacity={0.25} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className={cn('truncate text-sm font-semibold', message.unread ? 'text-ink' : 'text-muted')}>{message.sender}</h4>
          <span className="mt-0.5 shrink-0 text-xs text-accent-ink/70">{message.time}</span>
        </div>
        <p className={cn('mt-0.5 truncate text-sm font-medium', message.unread ? 'text-body' : 'text-muted')}>{message.subject}</p>
        <p className="mt-0.5 line-clamp-1 text-[13px] leading-relaxed text-muted">{message.preview}</p>
      </div>
    </motion.li>
  );
}

/** A pastel envelope: a cat paw peeks out on hover, a click squashes it and opens a small inbox. */
export function PawEnvelope({ messages, title = 'Meowbox', open, onOpenChange, mode = 'inline', className }: PawEnvelopeProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  const setOpen = (v: boolean) => { if (open === undefined) setInnerOpen(v); onOpenChange?.(v); };
  const [hover, setHover] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const unread = messages.filter((m) => m.unread).length;

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const handleOpen = () => {
    if (reduce) return setOpen(true);
    setBouncing(true);
    timer.current = setTimeout(() => { setOpen(true); setBouncing(false); }, 250);
  };

  return (
    <div className={cn('relative grid place-items-center', className)}>
      <AnimatePresence mode="popLayout">
        {!isOpen && (
          <motion.button
            type="button"
            key="envelope"
            aria-label={`Open ${title}${unread ? `, ${unread} unread` : ''}`}
            className="relative h-[200px] w-[300px] cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:h-[240px] sm:w-[360px]"
            onHoverStart={() => setHover(true)}
            onHoverEnd={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={() => setHover(false)}
            onClick={handleOpen}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={bouncing ? { opacity: 1, scale: 0.85, y: 15 } : { opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.6, duration: 0.5 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            <motion.div
              aria-hidden
              className="absolute top-0 right-10 z-0"
              initial={{ y: 20, opacity: 0 }}
              animate={hover && !reduce ? {
                y: -60, opacity: 1, rotate: [0, -12, 12, -8, 8, 0],
                transition: { y: { type: 'spring', bounce: 0.4 }, rotate: { delay: 0.15, duration: 1, ease: 'easeInOut' } },
              } : { y: 20, opacity: 0 }}
            >
              <Paw />
            </motion.div>

            <div aria-hidden className="absolute inset-0 z-10 drop-shadow-xl select-none">
              <div className="absolute inset-0 rounded-ui-xl" style={{ background: mix(30) }} />
              <motion.div
                animate={bouncing ? { y: -25 } : { y: 0 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className="absolute inset-x-6 top-6 bottom-3 flex flex-col items-center rounded-t-ui-lg bg-surface pt-8 shadow-ui"
              >
                <div className="mb-3 h-1.5 w-12 rounded-full bg-accent-soft" />
                <div className="mb-2 h-1.5 w-24 rounded-full bg-accent-soft" />
                <div className="h-1.5 w-16 rounded-full bg-accent-soft" />
              </motion.div>
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-b-ui-xl">
                <div className="absolute inset-0" style={{ background: mix(78), clipPath: 'polygon(0% 0%, 50% 50%, 100% 0%, 100% 100%, 0% 100%)' }} />
                <div className="absolute inset-0" style={{ background: mix(58), clipPath: 'polygon(0% 0%, 52% 51%, 0% 100%)' }} />
                <div className="absolute inset-0" style={{ background: mix(58), clipPath: 'polygon(100% 0%, 48% 51%, 100% 100%)' }} />
              </div>
              <div className="pointer-events-none absolute inset-0 z-30 rounded-ui-xl" style={{ filter: 'drop-shadow(0 4px 6px color-mix(in oklab, var(--ui-accent) 18%, transparent))' }}>
                <div className="absolute inset-0 origin-top rounded-t-ui-xl" style={{ background: mix(38), clipPath: 'polygon(0% 0%, 100% 0%, 50% 50%)' }} />
              </div>
            </div>
            {unread > 0 && (
              <span className="absolute -top-2 -right-2 z-40 grid h-7 min-w-7 place-items-center rounded-ui-pill bg-accent px-2 text-xs font-semibold text-on-accent shadow-ui-pop">{unread}</span>
            )}
          </motion.button>
        )}

        {isOpen && (
          <motion.section
            key="inbox"
            aria-label={title}
            className={cn(
              'flex flex-col overflow-hidden rounded-ui-2xl bg-accent-soft p-2 shadow-ui-pop',
              mode === 'overlay' ? 'fixed inset-0 z-50 m-auto h-[600px] max-h-[90vh] w-[420px] max-w-[92vw]' : 'h-[480px] w-full max-w-[420px]',
            )}
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
          >
            <div className="relative flex flex-1 flex-col overflow-hidden rounded-[calc(var(--ui-radius-2xl)-6px)] bg-canvas">
              <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-glass px-5 py-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent ring-4 ring-surface">
                    <Cat className="size-6" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">{title}</h3>
                    <p className="text-sm font-medium text-accent-ink">{unread} new message{unread === 1 ? '' : 's'}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="grid size-9 cursor-pointer place-items-center rounded-full bg-surface text-muted shadow-ui transition hover:text-ink hover:shadow-ui-hover active:scale-95"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </header>
              <ul className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
                {messages.map((m, i) => <MessageRow key={m.id} message={m} index={i} />)}
              </ul>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
