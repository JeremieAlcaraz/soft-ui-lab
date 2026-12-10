import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Send, X } from 'lucide-react';
import { cn } from '../lib/cn';

export type CatMood = 'awake' | 'grooming' | 'sleeping';

export interface CatAvatarProps {
  /** Force a mood. By default the cat grooms after `groomAfter` ms idle and sleeps after `sleepAfter` ms. */
  mood?: CatMood;
  groomAfter?: number;
  sleepAfter?: number;
  size?: number;
  className?: string;
}

const fur = 'color-mix(in oklab, var(--ui-strong) 82%, var(--ui-surface))';
const face = 'color-mix(in oklab, var(--ui-strong) 68%, var(--ui-surface))';
const blush = 'var(--ui-accent)';

/** A peeking cat whose eyes follow the cursor. It grooms, then dozes off when you stop moving. */
export function CatAvatar({ mood: moodProp, groomAfter = 5000, sleepAfter = 15000, size = 112, className }: CatAvatarProps) {
  const [idle, setIdle] = useState<CatMood>('awake');
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();
  const mood = moodProp ?? idle;

  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    const wake = (e?: Event) => {
      if (e instanceof MouseEvent) setEye({ x: (e.clientX / window.innerWidth - 0.5) * 6, y: (e.clientY / window.innerHeight - 0.5) * 6 });
      setIdle('awake');
      clearTimeout(t1); clearTimeout(t2);
      t1 = setTimeout(() => setIdle('grooming'), groomAfter);
      t2 = setTimeout(() => setIdle('sleeping'), sleepAfter);
    };
    wake();
    const evs = ['mousemove', 'keydown', 'click'] as const;
    evs.forEach((ev) => window.addEventListener(ev, wake));
    return () => { evs.forEach((ev) => window.removeEventListener(ev, wake)); clearTimeout(t1); clearTimeout(t2); };
  }, [groomAfter, sleepAfter]);

  const breathe = mood === 'sleeping' && !reduce ? { scaleY: [1, 1.03, 1] } : { scaleY: 1 };
  return (
    <motion.div className={cn('relative', className)} style={{ width: size, height: size }} animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }} aria-hidden>
      <svg viewBox="0 0 100 100" className="size-full drop-shadow-lg">
        <motion.path d="M15,100 L85,100 L85,85 Q85,60 50,60 Q15,60 15,85 Z" fill={fur} style={{ originY: 1 }} animate={breathe} transition={{ repeat: Infinity, duration: 3 }} />
        <motion.g style={{ originY: 1 }} animate={breathe} transition={{ repeat: Infinity, duration: 3 }}>
          <path d="M18,55 Q5,0 45,40" fill={fur} stroke={fur} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M82,55 Q95,0 55,40" fill={fur} stroke={fur} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22,52 Q15,20 38,42" fill={blush} opacity="0.8" />
          <path d="M78,52 Q85,20 62,42" fill={blush} opacity="0.8" />
          <ellipse cx="50" cy="58" rx="38" ry="34" fill={face} />
          {mood === 'awake' ? (
            <g>
              <circle cx="34" cy="54" r="8" fill="var(--ui-surface)" />
              <circle cx="66" cy="54" r="8" fill="var(--ui-surface)" />
              <circle cx={34 + eye.x} cy={54 + eye.y} r="5" fill="var(--ui-ink)" />
              <circle cx={66 + eye.x} cy={54 + eye.y} r="5" fill="var(--ui-ink)" />
              <circle cx={31 + eye.x} cy={51 + eye.y} r="2.5" fill="var(--ui-surface)" />
              <circle cx={63 + eye.x} cy={51 + eye.y} r="2.5" fill="var(--ui-surface)" />
            </g>
          ) : (
            <g stroke="var(--ui-surface)" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d="M28,56 Q34,60 40,56" />
              <path d="M60,56 Q66,60 72,56" />
            </g>
          )}
          <path d="M46,65 L54,65 L50,69 Z" fill={blush} stroke={blush} strokeWidth="1" strokeLinejoin="round" />
          <g stroke="var(--ui-surface)" strokeWidth="1.5" fill="none" strokeLinecap="round">
            <path d="M50,69 Q45,75 38,71" />
            <path d="M50,69 Q55,75 62,71" />
          </g>
          <circle cx="20" cy="66" r="5" fill={blush} opacity="0.3" />
          <circle cx="80" cy="66" r="5" fill={blush} opacity="0.3" />
          <g stroke="var(--ui-faint)" strokeWidth="1" strokeLinecap="round">
            <path d="M15,62 L2,60" /><path d="M15,66 L2,68" /><path d="M85,62 L98,60" /><path d="M85,66 L98,68" />
          </g>
          {mood === 'grooming' && (
            <motion.g style={{ originX: '70px', originY: '80px' }} animate={reduce ? undefined : { rotate: [0, -25, 0], x: [0, -15, 0], y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}>
              <path d="M75,85 Q80,55 60,55 Q50,55 55,75 Z" fill={fur} stroke="var(--ui-ink)" strokeWidth="1" />
              <circle cx="60" cy="60" r="2" fill={blush} opacity="0.8" />
              <circle cx="65" cy="58" r="1.5" fill={blush} opacity="0.8" />
              <circle cx="56" cy="62" r="1.5" fill={blush} opacity="0.8" />
            </motion.g>
          )}
        </motion.g>
        {mood === 'sleeping' && [0, 1, 2].map((i) => (
          <motion.text key={i} x={65 + i * 10} y={35 - i * 12} fontSize={8 + i * 4} fontWeight={700} fill="var(--ui-faint)"
            initial={{ opacity: 0 }} animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 0], x: [0, 5, 10], y: [0, -10, -20] }} transition={{ repeat: Infinity, duration: 3, delay: i }}>
            Z
          </motion.text>
        ))}
      </svg>
    </motion.div>
  );
}

export interface ChatMessage { id: string; from: 'cat' | 'you'; text: string }

export interface CatChatProps {
  name?: string;
  greeting?: string;
  /** Produces the cat's answer. Defaults to a few canned, offline replies. */
  reply?: (text: string, history: ChatMessage[]) => string | Promise<string>;
  /** "fixed" pins the widget bottom-right; "static" keeps it in the flow (demos). */
  position?: 'fixed' | 'static';
  placeholder?: string;
}

const canned = [
  'Purr… tell me more.',
  'I knocked a cup off the table while thinking about it. Still thinking.',
  'Good question. Have you tried a nap first?',
  'Mrrp! That sounds lovely.',
  'I would help, but you are sitting on my favourite blanket.',
];

export function cannedReply(text: string) {
  const t = text.toLowerCase();
  if (/\b(hi|hello|hey)\b/.test(t)) return 'Hello, human. Treats first, questions later.';
  if (t.includes('?')) return canned[2];
  return canned[[...t].reduce((a, c) => a + c.charCodeAt(0), 0) % canned.length];
}

/** A cat that peeks from the corner and opens into a tiny chat. Replies are pluggable. */
export function CatChat({ name = 'Mochi', greeting = 'Hello! I am a very small cat with very big opinions.', reply = cannedReply, position = 'fixed', placeholder = 'Say something…' }: CatChatProps) {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [log, setLog] = useState<ChatMessage[]>([{ id: 'g', from: 'cat', text: greeting }]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [log, typing]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const mine: ChatMessage = { id: `${Date.now()}`, from: 'you', text };
    const next = [...log, mine];
    setLog(next); setDraft(''); setTyping(true);
    const [answer] = await Promise.all([reply(text, next), new Promise((r) => setTimeout(r, 700))]);
    setTyping(false);
    setLog((l) => [...l, { id: `${Date.now()}c`, from: 'cat', text: answer }]);
  };

  return (
    <div className={cn('flex flex-col items-end', position === 'fixed' ? 'fixed right-8 bottom-0 z-40' : 'relative')}>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Chat with ${name}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="mb-4 flex h-96 w-80 origin-bottom-right flex-col overflow-hidden rounded-ui-2xl border border-line bg-surface shadow-ui-pop"
          >
            <div className="flex items-center gap-3 border-b border-line bg-accent-soft px-4 py-3">
              <CatAvatar size={36} mood="awake" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-strong">{name}</div>
                <div className="text-[11px] text-accent-ink">{typing ? 'typing…' : 'online, mostly'}</div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="cursor-pointer rounded-ui-pill p-1.5 text-muted transition hover:bg-hover hover:text-ink"><X className="size-4" /></button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4" aria-live="polite">
              {log.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn('max-w-[80%] rounded-ui-xl px-3 py-2 text-sm', m.from === 'you' ? 'ml-auto rounded-br-sm bg-accent text-on-accent' : 'rounded-bl-sm bg-surface-2 text-ink')}>
                  {m.text}
                </motion.div>
              ))}
              {typing && (
                <div className="flex w-14 gap-1 rounded-ui-xl rounded-bl-sm bg-surface-2 px-3 py-3">
                  {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-muted" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}
                </div>
              )}
              <div ref={end} />
            </div>
            <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-2">
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} aria-label="Message" className="h-9 flex-1 rounded-ui-pill bg-surface-2 px-3 text-sm text-ink outline-none placeholder:text-faint focus:ring-2 focus:ring-[var(--ui-accent-edge)]" />
              <button type="submit" aria-label="Send" className="grid size-9 cursor-pointer place-items-center rounded-ui-pill bg-accent text-on-accent transition hover:opacity-90"><Send className="size-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? `Close chat with ${name}` : `Chat with ${name}`} className={cn('cursor-pointer transition-transform duration-300', open && 'scale-75 opacity-70')}>
        <CatAvatar />
      </button>
    </div>
  );
}
