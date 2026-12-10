import { useId, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Heart, Loader2, MessageCircle, Send, Sparkles } from 'lucide-react';
import { cn } from '../lib/cn';
import { RegisterProvider, useRegister, type Register } from '../lib/register';

export type CommentTone = 'red' | 'blue' | 'green' | 'violet' | 'orange' | 'teal' | 'indigo';
export interface ThreadComment {
  id: string;
  author: string;
  content: string;
  time: string;
  likes: number;
  liked?: boolean;
  tone?: CommentTone;
  replies: ThreadComment[];
}

const TONES: CommentTone[] = ['red', 'blue', 'green', 'violet', 'orange', 'teal', 'indigo'];
const toneOf = (c: ThreadComment) => c.tone ?? TONES[[...c.author].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TONES.length];
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

/** Adds a reply under `parentId`, anywhere in the tree. Returns a new tree. */
export function addReply(tree: ThreadComment[], parentId: string, reply: ThreadComment): ThreadComment[] {
  return tree.map((c) => (c.id === parentId ? { ...c, replies: [...c.replies, reply] } : { ...c, replies: addReply(c.replies, parentId, reply) }));
}
/** Likes or unlikes one comment. Returns a new tree. */
export function toggleLike(tree: ThreadComment[], id: string): ThreadComment[] {
  return tree.map((c) => (c.id === id ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) } : { ...c, replies: toggleLike(c.replies, id) }));
}
/** Counts every comment and reply. */
export const countComments = (tree: ThreadComment[]): number => tree.reduce((n, c) => n + 1 + countComments(c.replies), 0);

/* ------------------------------------------------------------------ */

export interface ReplyBoxProps {
  onSubmit: (text: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  /** Optional helper that drafts a reply, e.g. an AI call. Shows a sparkle button when given. */
  suggest?: () => Promise<string>;
  autoFocus?: boolean;
}

/** A soft text box with send, and an optional "draft for me" button. */
export function ReplyBox({ onSubmit, onCancel, placeholder = 'Write a kind word…', suggest, autoFocus }: ReplyBoxProps) {
  const calm = useRegister() === 'calm';
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const id = useId();
  const send = (e: FormEvent) => { e.preventDefault(); if (!text.trim()) return; onSubmit(text.trim()); setText(''); };
  const draft = async () => { if (!suggest) return; setBusy(true); try { setText(await suggest()); } finally { setBusy(false); } };
  return (
    <form onSubmit={send} className="mt-3">
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <div className="relative">
        <textarea id={id} autoFocus={autoFocus} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); if (e.key === 'Escape') onCancel?.(); }} placeholder={placeholder} rows={3}
          className="w-full resize-none rounded-ui-xl border border-line-strong bg-surface p-3.5 pr-24 text-sm text-ink placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent-soft focus:outline-none" />
        <div className="absolute right-2.5 bottom-3.5 flex gap-1.5">
          {suggest && (
            <button type="button" onClick={draft} disabled={busy} aria-label="Draft a reply for me" className="grid size-9 cursor-pointer place-items-center rounded-full transition hover:scale-105 disabled:opacity-50" style={calm ? { background: 'var(--ui-accent-soft)', color: 'var(--ui-accent-ink)' } : { background: 'var(--ui-orange-bg)', color: 'var(--ui-orange-ink)' }}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            </button>
          )}
          <button type="submit" disabled={!text.trim()} aria-label="Send" className="grid size-9 cursor-pointer place-items-center rounded-full bg-accent text-on-accent transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"><Send className="size-4" /></button>
        </div>
      </div>
      {onCancel && <button type="button" onClick={onCancel} className="mt-1 ml-2 cursor-pointer text-xs text-muted underline decoration-dashed underline-offset-2 hover:text-ink">Cancel</button>}
    </form>
  );
}

/* ------------------------------------------------------------------ */

interface NodeProps { comment: ThreadComment; depth: number; onReply: (parentId: string, text: string) => void; onLike: (id: string) => void; suggest?: (c: ThreadComment) => Promise<string>; tilt: boolean }

function CommentNode({ comment: c, depth, onReply, onLike, suggest, tilt }: NodeProps) {
  const reduce = useReducedMotion();
  const [replying, setReplying] = useState(false);
  const [open, setOpen] = useState(true);
  const tone = toneOf(c);
  const calm = useRegister() === 'calm';
  const rotate = !calm && tilt && depth === 0 && !reduce ? ((c.id.charCodeAt(0) % 3) - 1) * 0.8 : 0;
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('relative list-none', depth > 0 ? 'mt-3 pl-6 sm:pl-9' : 'mt-5')}>
      {depth > 0 && <span aria-hidden className="absolute top-0 left-2 h-8 w-4 rounded-bl-ui-xl border-b-2 border-l-2 sm:left-3.5" style={{ borderColor: 'var(--ui-line-strong)' }} />}
      <article aria-label={`${c.author}, ${c.time}`} className={cn('group relative rounded-ui-2xl border p-4 transition', 'hover:-translate-y-0.5', calm && 'border-line bg-surface shadow-ui')} style={calm ? undefined : { rotate: `${rotate}deg`, background: `color-mix(in oklab, var(--ui-${tone}-bg) 70%, var(--ui-surface))`, borderColor: `var(--ui-${tone}-edge)`, boxShadow: `4px 4px 0 0 var(--ui-${tone}-edge)` }}>
        <div className="flex items-start gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border-2 text-xs font-bold" style={calm ? { background: 'var(--ui-accent-soft)', borderColor: 'var(--ui-surface)', color: 'var(--ui-accent-ink)' } : { background: `var(--ui-${tone}-bg)`, borderColor: 'var(--ui-surface)', color: `var(--ui-${tone}-ink)` }}>{initials(c.author)}</span>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-strong" style={calm ? undefined : { color: `var(--ui-${tone}-ink)` }}>{c.author}</h4>
              <span className="rounded-ui-pill bg-glass px-2 py-0.5 text-[11px] text-muted">{c.time}</span>
            </div>
            <p className="mb-2.5 text-sm leading-relaxed text-ink">{c.content}</p>
            <div className="flex items-center gap-4 text-xs font-semibold text-muted">
              <button type="button" aria-pressed={!!c.liked} aria-label={`Like, ${c.likes}`} onClick={() => onLike(c.id)} className={cn('flex cursor-pointer items-center gap-1.5 transition hover:text-ink', c.liked && 'text-accent-ink')}>
                <motion.span animate={c.liked && !reduce ? { scale: [1, 1.35, 1] } : { scale: 1 }}><Heart className={cn('size-4', c.liked && 'fill-current')} /></motion.span>
                {c.likes}
              </button>
              <button type="button" aria-expanded={replying} onClick={() => setReplying((r) => !r)} className="flex cursor-pointer items-center gap-1.5 transition hover:text-ink"><MessageCircle className="size-4" /> Reply</button>
              {c.replies.length > 0 && (
                <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="ml-auto flex cursor-pointer items-center gap-1 transition hover:text-ink">
                  {open ? 'Hide' : 'Show'} {countComments(c.replies)} {countComments(c.replies) === 1 ? 'reply' : 'replies'}
                  <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
                </button>
              )}
            </div>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {replying && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <ReplyBox autoFocus placeholder={`Reply to ${c.author}…`} onCancel={() => setReplying(false)} suggest={suggest ? () => suggest(c) : undefined} onSubmit={(t) => { onReply(c.id, t); setReplying(false); setOpen(true); }} />
            </motion.div>
          )}
        </AnimatePresence>
      </article>
      {open && c.replies.length > 0 && (
        <ul className="relative">
          <span aria-hidden className="absolute top-0 bottom-6 left-2 w-0.5 rounded sm:left-3.5" style={{ background: 'var(--ui-line-strong)' }} />
          {c.replies.map((r) => <CommentNode key={r.id} comment={r} depth={depth + 1} onReply={onReply} onLike={onLike} suggest={suggest} tilt={tilt} />)}
        </ul>
      )}
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */

export interface CommentThreadProps {
  comments: ThreadComment[];
  onCommentsChange: (next: ThreadComment[]) => void;
  /** Name used for new comments. */
  me?: string;
  title?: string;
  /** Optional reply drafter for a comment (plug an AI here). */
  suggest?: (c: ThreadComment) => Promise<string>;
  /** Slight sticky-note tilt on top-level cards. */
  tilt?: boolean;
  /** Calm: plain cards and the accent. Expressive: tinted sticky notes. */
  register?: Register;
  className?: string;
}

let seq = 0;

/** A playful nested comment thread: pastel cards, likes, inline replies and collapsible branches. */
export function CommentThread({ comments, onCommentsChange, me = 'You', title = 'Comments', suggest, tilt = true, register, className }: CommentThreadProps) {
  const reg = useRegister(register);
  const make = (content: string): ThreadComment => ({ id: `c${Date.now()}-${++seq}`, author: me, content, time: 'Just now', likes: 0, replies: [] });
  return (
    <RegisterProvider value={reg}>
    <section aria-label={title} className={cn('w-full', className)}>
      <h3 className="flex items-center gap-2 font-display text-xl text-strong">{title} <span className="rounded-ui-pill bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-ink">{countComments(comments)}</span></h3>
      <ReplyBox placeholder="Join the conversation…" onSubmit={(t) => onCommentsChange([make(t), ...comments])} />
      <ul>
        {comments.map((c) => (
          <CommentNode key={c.id} comment={c} depth={0} tilt={tilt} suggest={suggest} onLike={(id) => onCommentsChange(toggleLike(comments, id))} onReply={(pid, t) => onCommentsChange(addReply(comments, pid, make(t)))} />
        ))}
      </ul>
    </section>
    </RegisterProvider>
  );
}
