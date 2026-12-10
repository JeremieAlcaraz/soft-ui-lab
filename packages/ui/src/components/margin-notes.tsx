import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquare, Send } from 'lucide-react';
import { anchorFromSelection, findRange, type TextAnchor } from '../lib/anchoring';
import { cn } from '../lib/cn';

export interface MarginNote extends TextAnchor {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface MarginNotesProps {
  /** The article. Keep it static: highlights are drawn by wrapping its text nodes. */
  children: ReactNode;
  /** Controlled notes. Leave undefined to let the component keep its own list. */
  notes?: MarginNote[];
  defaultNotes?: MarginNote[];
  onCreate?: (note: MarginNote) => void;
  /** Name stored on new notes. */
  author?: string;
  /** Minimum number of selected words before the popover opens. */
  minWords?: number;
  /** Show the list of notes under the article. */
  showThread?: boolean;
  threadTitle?: ReactNode;
  placeholder?: string;
  locale?: string;
  className?: string;
}

type Draft = { anchor: TextAnchor; top: number; left: number };

const MARK_ATTR = 'data-note-id';
const DRAFT_ATTR = 'data-note-draft';

function wrapRange(range: Range, attrs: Record<string, string>, onClick?: () => void) {
  const common = range.commonAncestorContainer;
  const root = common.nodeType === Node.TEXT_NODE ? common.parentNode! : common;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) if (range.intersectsNode(n)) nodes.push(n as Text);

  for (const node of nodes) {
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (start >= end) continue;
    const middle = node.splitText(start);
    middle.splitText(end - start);
    const mark = document.createElement('mark');
    for (const [k, v] of Object.entries(attrs)) mark.setAttribute(k, v);
    mark.style.background = 'var(--ui-highlight)';
    mark.style.color = 'inherit';
    mark.style.borderRadius = '3px';
    mark.style.transition = 'background-color 160ms';
    if (onClick) { mark.style.cursor = 'pointer'; mark.addEventListener('click', onClick); }
    middle.parentNode?.insertBefore(mark, middle);
    mark.appendChild(middle);
  }
}

function unwrap(root: ParentNode, selector: string) {
  root.querySelectorAll(selector).forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent ?? ''), mark);
    parent.normalize();
  });
}

const Article = memo(function Article({ children }: { children: ReactNode }) {
  return <>{children}</>;
});

function Initials({ name }: { name: string }) {
  const initials = name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent-ink">{initials || '?'}</span>;
}

/**
 * Quiet annotations for long-form reading: select a few words, leave a thought,
 * find it again in the margin. Anchors survive small edits to the text.
 */
export function MarginNotes({
  children,
  notes: controlled,
  defaultNotes = [],
  onCreate,
  author = 'You',
  minWords = 3,
  showThread = true,
  threadTitle = 'Notes in the margin',
  placeholder = 'A thought…',
  locale,
  className,
}: MarginNotesProps) {
  const [own, setOwn] = useState<MarginNote[]>(defaultNotes);
  const notes = controlled ?? own;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [flash, setFlash] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  const format = useCallback((iso: string) => new Date(iso).toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), [locale]);

  const focusNote = useCallback((id: string) => {
    const el = document.getElementById(`margin-note-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFlash(id);
    setTimeout(() => setFlash(null), 1600);
  }, []);

  // Draw saved highlights and measure their vertical position for the gutter.
  useLayoutEffect(() => {
    const article = articleRef.current;
    const root = rootRef.current;
    if (!article || !root) return;
    const draw = () => {
      unwrap(article, `mark[${MARK_ATTR}]`);
      const next: Record<string, number> = {};
      const base = root.getBoundingClientRect().top;
      for (const note of notes) {
        const range = findRange(article, note);
        if (!range) continue;
        next[note.id] = range.getBoundingClientRect().top - base;
        wrapRange(range, { [MARK_ATTR]: note.id }, () => focusNote(note.id));
      }
      setPositions(next);
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [notes, focusNote]);

  // Open the popover on a long enough selection inside the article.
  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-margin-popover]')) return;
      setTimeout(() => {
        const article = articleRef.current;
        const root = rootRef.current;
        const sel = window.getSelection();
        if (!article || !root || !sel) return;
        const words = sel.toString().trim().split(/\s+/).filter(Boolean).length;
        const anchor = words >= minWords ? anchorFromSelection(sel, article) : null;
        unwrap(article, `mark[${DRAFT_ATTR}]`);
        if (!anchor) { setDraft(null); return; }
        const range = findRange(article, anchor);
        if (!range) return;
        const rect = range.getBoundingClientRect();
        const box = root.getBoundingClientRect();
        wrapRange(range, { [DRAFT_ATTR]: '' });
        sel.removeAllRanges();
        setDraft({ anchor, top: rect.top - box.top, left: rect.left - box.left + rect.width / 2 });
      }, 10);
    };
    document.addEventListener('mouseup', onMouseUp);
    return () => document.removeEventListener('mouseup', onMouseUp);
  }, [minWords]);

  const cancel = () => {
    if (articleRef.current) unwrap(articleRef.current, `mark[${DRAFT_ATTR}]`);
    setDraft(null);
  };

  const publish = (body: string) => {
    if (!draft || !body.trim()) return;
    const note: MarginNote = { ...draft.anchor, id: Math.random().toString(36).slice(2, 10), author, body: body.trim(), createdAt: new Date().toISOString() };
    if (articleRef.current) unwrap(articleRef.current, `mark[${DRAFT_ATTR}]`);
    if (controlled === undefined) setOwn((list) => [...list, note]);
    onCreate?.(note);
    setDraft(null);
  };

  // Group notes that sit on (nearly) the same line.
  const clusters: { top: number; notes: MarginNote[] }[] = [];
  [...notes].filter((n) => positions[n.id] !== undefined).sort((a, b) => positions[a.id] - positions[b.id]).forEach((n) => {
    const last = clusters[clusters.length - 1];
    if (last && positions[n.id] - last.top < 30) last.notes.push(n);
    else clusters.push({ top: positions[n.id], notes: [n] });
  });

  const sorted = [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <AnimatePresence>
        {draft && <Popover key={draft.anchor.exact + draft.top} draft={draft} placeholder={placeholder} onPublish={publish} onCancel={cancel} />}
      </AnimatePresence>

      <div className="hidden lg:block">
        {clusters.map((c) => <Gutter key={c.notes[0].id} cluster={c} onPick={focusNote} format={format} />)}
      </div>

      <div ref={articleRef}><Article>{children}</Article></div>

      {showThread && (
        <section className="mt-16 border-t border-line pt-10">
          <h3 className="mb-6 font-display text-xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">{threadTitle}</h3>
          {sorted.length === 0 && <p className="text-sm text-muted italic">Select a few words to leave the first note.</p>}
          <div className="flex flex-col gap-4">
            {sorted.map((n) => (
              <article
                key={n.id}
                id={`margin-note-${n.id}`}
                className={cn('rounded-ui-2xl p-5 shadow-ui transition-colors duration-500', flash === n.id ? 'bg-accent-soft' : 'bg-surface')}
              >
                <header className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2.5">
                    <Initials name={n.author} />
                    <span className="text-xs font-semibold tracking-widest text-muted uppercase">{n.author}</span>
                  </span>
                  <time dateTime={n.createdAt} className="text-[10px] text-muted">{format(n.createdAt)}</time>
                </header>
                <blockquote className="mb-3 border-l-2 border-line-strong pl-4 font-display text-sm text-muted italic">“{n.exact}”</blockquote>
                <p className="text-sm leading-relaxed text-ink">{n.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Popover({ draft, placeholder, onPublish, onCancel }: { draft: Draft; placeholder: string; onPublish: (body: string) => void; onCancel: () => void }) {
  const [body, setBody] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <motion.div
      data-margin-popover
      role="dialog"
      aria-label="New note"
      initial={{ opacity: 0, y: 5, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      style={{ position: 'absolute', top: draft.top - 8, left: draft.left, x: '-50%', y: '-100%', zIndex: 50 }}
      className="flex w-60 flex-col gap-1.5 rounded-ui-xl bg-surface p-2 shadow-ui-pop"
    >
      <div className="truncate px-1 font-display text-[11px] text-muted italic">“{draft.anchor.exact}”</div>
      <div className="flex items-end gap-1.5 rounded-ui-lg bg-surface-2 p-1 transition focus-within:ring-2 focus-within:ring-accent-edge">
        <textarea
          ref={ref}
          autoFocus
          rows={1}
          value={body}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => {
            setBody(e.target.value);
            if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = `${ref.current.scrollHeight}px`; }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onPublish(body); }
            if (e.key === 'Escape') onCancel();
          }}
          className="max-h-[100px] min-h-[24px] w-full resize-none bg-transparent p-1 text-xs text-ink outline-none placeholder:text-faint"
        />
        <button
          type="button"
          aria-label="Publish note"
          disabled={!body.trim()}
          onClick={() => onPublish(body)}
          className="shrink-0 cursor-pointer rounded-ui p-1.5 text-on-accent transition disabled:cursor-default disabled:opacity-30 bg-accent hover:opacity-90"
        >
          <Send size={12} aria-hidden />
        </button>
      </div>
    </motion.div>
  );
}

function Gutter({ cluster, onPick, format }: { cluster: { top: number; notes: MarginNote[] }; onPick: (id: string) => void; format: (iso: string) => string }) {
  const [hover, setHover] = useState(false);
  const count = cluster.notes.length;
  return (
    <div className="absolute -right-12 z-40" style={{ top: cluster.top - 8 }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button
        type="button"
        aria-label={`${count} note${count > 1 ? 's' : ''}`}
        onClick={() => onPick(cluster.notes[0].id)}
        className={cn('relative cursor-pointer rounded-full p-2 transition-all', hover ? 'scale-110 bg-surface text-body shadow-ui' : 'text-faint')}
      >
        <MessageSquare size={18} aria-hidden />
        {count > 1 && <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-accent text-[10px] text-on-accent">{count}</span>}
      </button>
      <AnimatePresence>
        {hover && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="absolute top-0 right-11 z-50 flex max-h-80 w-72 flex-col gap-1 overflow-y-auto rounded-ui-xl bg-surface p-2 shadow-ui-pop"
          >
            {cluster.notes.map((n) => (
              <button type="button" key={n.id} onClick={() => onPick(n.id)} className="cursor-pointer rounded-ui-lg p-2 text-left transition-colors hover:bg-hover">
                <span className="mb-1.5 block truncate font-display text-[11px] text-muted italic">“{n.exact}”</span>
                <span className="flex items-start gap-2">
                  <Initials name={n.author} />
                  <span className="line-clamp-2 flex-1 text-xs leading-snug text-body">{n.body}</span>
                  <span className="shrink-0 pt-0.5 text-[9px] whitespace-nowrap text-faint">{format(n.createdAt)}</span>
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
