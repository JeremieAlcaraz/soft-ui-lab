import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../lib/cn';

export interface ReaderChapter {
  id: string;
  title: string;
  epigraph?: string;
  /** One string per page. Blank lines split paragraphs; a paragraph wrapped in *stars* is set as a centred aside. */
  pages: string[];
}

export type ReaderPaper = 'page' | 'sepia' | 'dim';
export type ReaderSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ReaderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapters: ReaderChapter[];
  title: string;
  /** Small line above the chapter title, e.g. the author or the collection. */
  byline?: string;
  /** Shown under the last page, e.g. a call to action. */
  end?: ReactNode;
  defaultPaper?: ReaderPaper;
  defaultSize?: ReaderSize;
  labels?: Partial<typeof defaultLabels>;
}

const defaultLabels = {
  chapters: 'Chapters',
  previous: 'Previous page',
  next: 'Next page',
  close: 'Close reader',
  serif: 'Serif',
  sans: 'Sans',
  page: 'Page',
  chapter: 'Chapter',
  papers: { page: 'Page', sepia: 'Sepia', dim: 'Dim' } as Record<ReaderPaper, string>,
};

/** Paper tones are mixed from the tokens, so they follow the active theme. */
const papers: Record<ReaderPaper, { bg: string; bar: string }> = {
  page: { bg: 'var(--ui-surface)', bar: 'var(--ui-surface-2)' },
  sepia: {
    bg: 'color-mix(in oklab, var(--ui-orange-bg) 55%, var(--ui-surface))',
    bar: 'color-mix(in oklab, var(--ui-orange-bg) 80%, var(--ui-surface))',
  },
  dim: {
    bg: 'color-mix(in oklab, var(--ui-strong) 7%, var(--ui-surface))',
    bar: 'color-mix(in oklab, var(--ui-strong) 11%, var(--ui-surface))',
  },
};

const sizes: Record<ReaderSize, string> = { sm: 'text-[15px]', md: 'text-[17px]', lg: 'text-[19px]', xl: 'text-[22px]' };
const serif = 'ui-serif, "Iowan Old Style", Georgia, serif';

/** Walks chapter by chapter, page by page. Returns null at either end. */
export function stepPage(chapters: ReaderChapter[], at: { chapter: number; page: number }, dir: 1 | -1) {
  const pages = chapters[at.chapter]?.pages.length ?? 0;
  if (dir === 1) {
    if (at.page < pages - 1) return { chapter: at.chapter, page: at.page + 1 };
    if (at.chapter < chapters.length - 1) return { chapter: at.chapter + 1, page: 0 };
    return null;
  }
  if (at.page > 0) return { chapter: at.chapter, page: at.page - 1 };
  if (at.chapter > 0) return { chapter: at.chapter - 1, page: chapters[at.chapter - 1].pages.length - 1 };
  return null;
}

/** A calm reading modal: chapters, pages, paper tones, type size and serif / sans, arrow keys to turn pages. */
export function ReaderModal({ open, onOpenChange, chapters, title, byline, end, defaultPaper = 'page', defaultSize = 'md', labels: labelsProp }: ReaderModalProps) {
  const labels = { ...defaultLabels, ...labelsProp, papers: { ...defaultLabels.papers, ...labelsProp?.papers } };
  const [at, setAt] = useState({ chapter: 0, page: 0 });
  const [paper, setPaper] = useState<ReaderPaper>(defaultPaper);
  const [size, setSize] = useState<ReaderSize>(defaultSize);
  const [family, setFamily] = useState<'serif' | 'sans'>('serif');
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const go = useCallback((dir: 1 | -1) => {
    setAt((cur) => stepPage(chapters, cur, dir) ?? cur);
  }, [chapters]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, go, onOpenChange]);

  useEffect(() => { bodyRef.current?.scrollTo?.({ top: 0 }); }, [at]);

  const chapter = chapters[at.chapter];
  const isFirst = !stepPage(chapters, at, -1);
  const isLast = !stepPage(chapters, at, 1);
  const tone = papers[paper];

  return (
    <AnimatePresence>
      {open && chapter && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-2 backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onOpenChange(false); }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-ui-2xl text-ink shadow-ui-pop outline-none transition-colors"
            style={{ background: tone.bg } as CSSProperties}
          >
            <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6" style={{ background: tone.bar }}>
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-ui bg-accent-soft text-accent-ink"><BookOpen className="size-4" aria-hidden /></span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-strong">{title}</div>
                  <div className="truncate text-xs text-muted">{chapter.title}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setFamily((f) => (f === 'serif' ? 'sans' : 'serif'))} className="cursor-pointer rounded-ui px-2 py-1.5 text-xs font-medium text-body transition hover:bg-hover">
                  {family === 'serif' ? labels.serif : labels.sans}
                </button>
                <div className="hidden items-center rounded-ui border border-line px-0.5 sm:flex" role="group" aria-label="Text size">
                  {(['sm', 'md', 'lg', 'xl'] as ReaderSize[]).map((s, i) => (
                    <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={cn('cursor-pointer px-1.5 py-1 text-ink transition', size === s ? 'font-semibold' : 'text-muted hover:text-ink')} style={{ fontSize: 10 + i * 2 }}>
                      A
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1" role="group" aria-label="Paper">
                  {(Object.keys(papers) as ReaderPaper[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      title={labels.papers[p]}
                      aria-label={labels.papers[p]}
                      aria-pressed={paper === p}
                      onClick={() => setPaper(p)}
                      className={cn('size-6 cursor-pointer rounded-ui-pill border border-line-strong transition', paper === p && 'ring-2 ring-[var(--ui-accent)] ring-offset-1 ring-offset-[var(--ui-surface)]')}
                      style={{ background: papers[p].bg }}
                    />
                  ))}
                </div>
                <button type="button" onClick={() => onOpenChange(false)} aria-label={labels.close} className="ml-1 cursor-pointer rounded-ui p-1.5 text-muted transition hover:bg-hover hover:text-ink">
                  <X className="size-5" />
                </button>
              </div>
            </header>

            <nav className="flex items-center gap-2 overflow-x-auto border-b border-line px-4 py-2 text-xs sm:px-6" aria-label={labels.chapters}>
              <span className="shrink-0 font-semibold tracking-wide text-faint uppercase">{labels.chapters}</span>
              {chapters.map((ch, i) => (
                <button
                  key={ch.id}
                  type="button"
                  aria-current={i === at.chapter ? 'true' : undefined}
                  onClick={() => setAt({ chapter: i, page: 0 })}
                  className={cn('shrink-0 cursor-pointer rounded-ui-pill px-3 py-1 transition', i === at.chapter ? 'bg-accent font-medium text-on-accent' : 'text-muted hover:bg-hover hover:text-ink')}
                >
                  {ch.title}
                </button>
              ))}
            </nav>

            <div ref={bodyRef} className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={`${at.chapter}-${at.page}`}
                  initial={reduce ? false : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="mx-auto w-full max-w-2xl px-6 py-10 sm:px-12"
                  style={{ fontFamily: family === 'serif' ? serif : 'var(--ui-font-sans)' }}
                >
                  {at.page === 0 && (
                    <header className="mb-8 space-y-3 border-b border-line pb-6 text-center">
                      {byline && <div className="text-xs tracking-widest text-faint uppercase" style={{ fontFamily: 'var(--ui-font-sans)' }}>{byline}</div>}
                      <h2 className="text-2xl font-semibold text-strong sm:text-3xl">{chapter.title}</h2>
                      {chapter.epigraph && <p className="mx-auto max-w-md pt-1 text-sm text-muted italic">{chapter.epigraph}</p>}
                    </header>
                  )}
                  <div className={cn('space-y-5 leading-relaxed text-body', sizes[size])}>
                    {chapter.pages[at.page]?.split('\n\n').map((para, i) =>
                      para.startsWith('*') && para.endsWith('*') ? (
                        <p key={i} className="py-1 text-center text-muted italic">{para.slice(1, -1)}</p>
                      ) : (
                        <p key={i} className="indent-6 text-pretty">{para}</p>
                      ),
                    )}
                  </div>
                  {isLast && end && <div className="mt-12">{end}</div>}
                </motion.article>
              </AnimatePresence>
            </div>

            <footer className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-xs sm:px-6" style={{ background: tone.bar }}>
              <button type="button" onClick={() => go(-1)} disabled={isFirst} className="flex cursor-pointer items-center gap-1.5 rounded-ui border border-line px-3 py-1.5 text-body transition hover:bg-hover disabled:pointer-events-none disabled:opacity-30">
                <ChevronLeft className="size-4" aria-hidden />
                <span className="hidden sm:inline">{labels.previous}</span>
              </button>
              <div className="font-medium text-muted tabular-nums" aria-live="polite">
                {labels.chapter} {at.chapter + 1}/{chapters.length} · {labels.page} {at.page + 1}/{chapter.pages.length}
              </div>
              <button type="button" onClick={() => go(1)} disabled={isLast} className="flex cursor-pointer items-center gap-1.5 rounded-ui bg-accent px-3 py-1.5 font-medium text-on-accent shadow-ui transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-30">
                <span>{labels.next}</span>
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
