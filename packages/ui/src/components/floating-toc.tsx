import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp, Check, Copy, List, Pin, PinOff, Search, Sparkles } from 'lucide-react';
import { cn } from '../lib/cn';

export interface TocItem {
  id: string;
  text: string;
  level: number;
  depth: number;
  index: number;
}

export type TocExpandMode = 'hover' | 'click' | 'pinned';
export type TocPosition = 'top-right' | 'middle-right' | 'bottom-right' | 'top-left' | 'static';

export interface FloatingTocProps {
  /** CSS selector of the element whose headings are listed. */
  contentSelector?: string;
  /** Heading levels to include. */
  levels?: number[];
  expandMode?: TocExpandMode;
  position?: TocPosition;
  showSearch?: boolean;
  /** Distance kept above a heading when scrolling to it. */
  scrollOffset?: number;
  labels?: Partial<typeof defaultLabels>;
  className?: string;
}

const defaultLabels = {
  title: 'Contents',
  sections: 'sections',
  search: 'Filter headings…',
  progress: 'Progress',
  done: 'All read',
  noMatch: 'No heading matches',
  open: 'Open table of contents',
  pin: 'Pin',
  unpin: 'Unpin',
  copy: 'Copy link to section',
  top: 'Back to top',
};

const positionClass: Record<TocPosition, string> = {
  'top-right': 'fixed right-4 top-5 z-40',
  'middle-right': 'fixed right-4 top-1/2 -translate-y-1/2 z-40',
  'bottom-right': 'fixed right-4 bottom-6 z-40',
  'top-left': 'fixed left-4 top-5 z-40 items-start',
  static: 'relative',
};

const barWidth = (level: number) => ['w-6', 'w-[18px]', 'w-3', 'w-2'][Math.min(Math.max(level - 1, 0), 3)];

function slugify(text: string, index: number) {
  return `h-${index}-${text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40)}`;
}

/** Scans headings under a root element and returns stable TOC items (adds missing ids). */
export function scanHeadings(root: ParentNode, levels: number[] = [1, 2, 3, 4]): TocItem[] {
  const selector = levels.map((l) => `h${l}`).join(',');
  const els = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.closest('[data-toc-ignore]') && (el.textContent ?? '').trim().length > 0,
  );
  const items = els.map((el, index) => {
    const text = (el.textContent ?? '').replace(/#$/, '').trim();
    if (!el.id) el.id = slugify(text, index);
    return { id: el.id, text, level: Number(el.tagName.slice(1)) || 1, depth: 0, index };
  });
  const min = items.length ? Math.min(...items.map((i) => i.level)) : 1;
  items.forEach((i) => { i.depth = i.level - min; });
  return items;
}

/**
 * A discreet reading companion: a dock of heading bars with a progress ring that
 * expands into a searchable, pinnable table of contents.
 */
export function FloatingToc({
  contentSelector = 'article',
  levels = [1, 2, 3, 4],
  expandMode = 'hover',
  position = 'top-right',
  showSearch = true,
  scrollOffset = 90,
  labels: labelOverrides,
  className,
}: FloatingTocProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [pinned, setPinned] = useState(expandMode === 'pinned');
  const [manual, setManual] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const levelsKey = levels.join(',');

  useEffect(() => { setPinned(expandMode === 'pinned'); }, [expandMode]);
  useEffect(() => () => { if (leaveTimer.current) clearTimeout(leaveTimer.current); }, []);

  // Collect headings and keep them in sync with the content.
  useEffect(() => {
    const root = document.querySelector(contentSelector);
    if (!root) return;
    const lv = levelsKey.split(',').map(Number);
    const scan = () => setItems(scanHeadings(root, lv));
    scan();
    const observer = new MutationObserver(scan);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [contentSelector, levelsKey]);

  // Track the active heading and the reading progress through the content.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.querySelector(contentSelector);
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight * 0.6);
      setProgress(Math.round(Math.min(1, Math.max(0, -rect.top / span)) * 100));
      let current = 0;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= scrollOffset + 30) current = item.index;
        else if (el) break;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items, contentSelector, scrollOffset]);

  const expanded = pinned || manual || (expandMode === 'hover' && hovered);

  const goTo = (index: number) => {
    const item = items[index];
    const el = item && document.getElementById(item.id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - scrollOffset;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    const glow = getComputedStyle(el).getPropertyValue('--ui-highlight').trim();
    if (glow && !reduce && el.animate) {
      el.animate(
        [{ backgroundColor: 'transparent' }, { backgroundColor: glow, offset: 0.25 }, { backgroundColor: 'transparent' }],
        { duration: 1500, easing: 'ease-out' },
      );
    }
    setActive(index);
    if (expandMode === 'click' && !pinned) setManual(false);
  };

  const copyLink = (e: React.MouseEvent, item: TocItem) => {
    e.stopPropagation();
    const url = `${location.origin}${location.pathname}#${item.id}`;
    navigator.clipboard?.writeText(url).catch(() => undefined);
    setCopied(item.id);
    setTimeout(() => setCopied(null), 1800);
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.text.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <aside
      aria-label={labels.title}
      className={cn('flex max-w-[calc(100vw-2rem)] flex-col items-end select-none', positionClass[position], className)}
      onMouseEnter={() => { if (leaveTimer.current) clearTimeout(leaveTimer.current); if (expandMode === 'hover') setHovered(true); }}
      onMouseLeave={() => {
        if (expandMode !== 'hover') return;
        leaveTimer.current = setTimeout(() => { setHovered(false); setHoveredBar(null); }, 180);
      }}
    >
      <AnimatePresence initial={false} mode="wait">
        {!expanded ? (
          <motion.button
            type="button"
            key="mini"
            aria-label={labels.open}
            initial={{ opacity: 0, scale: 0.85, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -2 }}
            transition={{ duration: 0.14, ease }}
            onClick={() => setManual(true)}
            className="flex w-11 cursor-pointer flex-col items-center gap-1.5 rounded-ui-xl bg-glass p-2 shadow-ui-pop backdrop-blur-xl transition-shadow"
          >
            <span className="relative grid size-6 place-items-center rounded-full bg-surface-2 text-muted">
              {progress === 100 ? <Sparkles className="size-3.5 text-orange-ink" aria-hidden /> : <List className="size-3.5" aria-hidden />}
              <svg className="pointer-events-none absolute -inset-0.5 size-7 -rotate-90" viewBox="0 0 36 36" aria-hidden>
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--ui-line-strong)" strokeWidth="2" />
                <circle
                  cx="18" cy="18" r="15" fill="none" stroke="var(--ui-accent)" strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray="94.2" strokeDashoffset={94.2 - (94.2 * progress) / 100}
                  style={{ transition: 'stroke-dashoffset 200ms var(--ui-ease)' }}
                />
              </svg>
            </span>
            <span className="flex w-full flex-col items-end gap-1.5 px-0.5 py-1">
              {items.map((item) => {
                const isActive = item.index === active;
                const isHover = hoveredBar === item.index;
                return (
                  <span
                    key={item.id}
                    className="relative flex w-full items-center justify-end py-0.5"
                    onMouseEnter={() => setHoveredBar(item.index)}
                    onMouseLeave={() => setHoveredBar(null)}
                    onClick={(e) => { e.stopPropagation(); goTo(item.index); }}
                  >
                    <span
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-200',
                        barWidth(item.level),
                        isActive ? 'scale-y-125 bg-accent' : 'bg-line-strong',
                        isHover && 'scale-125 bg-accent/70',
                      )}
                    />
                    <AnimatePresence>
                      {isHover && (
                        <motion.span
                          initial={{ opacity: 0, x: -8, scale: 0.9 }}
                          animate={{ opacity: 1, x: -12, scale: 1 }}
                          exit={{ opacity: 0, x: -4, scale: 0.95 }}
                          transition={{ duration: 0.12 }}
                          className="pointer-events-none absolute top-1/2 right-full z-50 flex -translate-y-1/2 items-center gap-1.5 rounded-ui-lg bg-surface px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-ui-pop"
                        >
                          <span className="font-mono text-[10px] text-faint">H{item.level}</span>
                          <span className="max-w-[180px] truncate text-ink">{item.text}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                );
              })}
            </span>
            <span className="text-[9px] font-bold text-muted tabular-nums">{progress}%</span>
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 6 }}
            transition={{ duration: 0.16, ease }}
            className="flex max-h-[80vh] w-80 flex-col overflow-hidden rounded-ui-2xl bg-glass shadow-ui-pop backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-line px-4 pt-3.5 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-ui-lg bg-accent-soft text-accent-ink"><List className="size-4" aria-hidden /></span>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ink uppercase">
                  {labels.title}
                  <span className="rounded-ui-pill bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium tracking-normal text-muted normal-case">
                    {items.length} {labels.sections}
                  </span>
                </h3>
              </div>
              <div className="flex items-center gap-1">
                {showSearch && (
                  <button
                    type="button"
                    aria-label={labels.search}
                    aria-pressed={searchOpen}
                    onClick={() => {
                      setSearchOpen((v) => !v);
                      if (searchOpen) setQuery(''); else setTimeout(() => searchRef.current?.focus(), 80);
                    }}
                    className={cn('cursor-pointer rounded-ui p-1.5 text-muted transition-colors hover:bg-hover hover:text-ink', searchOpen && 'bg-hover text-accent-ink')}
                  >
                    <Search className="size-3.5" aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={pinned ? labels.unpin : labels.pin}
                  aria-pressed={pinned}
                  onClick={() => { setPinned((v) => !v); setManual(false); }}
                  className={cn('cursor-pointer rounded-ui p-1.5 transition-colors', pinned ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:bg-hover hover:text-ink')}
                >
                  {pinned ? <Pin className="size-3.5 rotate-45" aria-hidden /> : <PinOff className="size-3.5" aria-hidden />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="border-b border-line bg-surface-2/60 px-3 py-2"
                >
                  <div className="relative flex items-center">
                    <Search className="absolute left-2.5 size-3.5 text-faint" aria-hidden />
                    <input
                      ref={searchRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={labels.search}
                      aria-label={labels.search}
                      className="w-full rounded-ui-lg bg-surface py-1.5 pr-6 pl-8 text-xs text-ink shadow-ui outline-none placeholder:text-faint focus:ring-2 focus:ring-accent-edge"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <nav className="max-h-[55vh] flex-1 space-y-0.5 overflow-y-auto overscroll-contain p-2">
              {visible.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted">{labels.noMatch} “{query}”</p>
              ) : (
                visible.map((item) => {
                  const isActive = item.index === active;
                  return (
                    <div
                      key={item.id}
                      role="link"
                      tabIndex={0}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => goTo(item.index)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(item.index); } }}
                      style={{ paddingLeft: 10 + item.depth * 14 }}
                      className={cn(
                        'group relative isolate flex cursor-pointer items-center justify-between rounded-ui-xl py-1.5 pr-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent-edge',
                        isActive ? 'text-accent-ink' : 'text-body hover:bg-hover',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="floating-toc-active"
                          aria-hidden
                          className="absolute inset-0 -z-10 rounded-ui-xl bg-accent-soft ring-1 ring-accent-edge"
                          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                        />
                      )}
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          aria-hidden
                          className={cn(
                            'shrink-0 rounded-full transition-transform',
                            item.depth === 0 ? 'size-2' : item.depth === 1 ? 'size-1.5' : 'size-1',
                            isActive ? 'scale-125 bg-accent' : 'bg-faint',
                          )}
                        />
                        <span className={cn('truncate text-xs tracking-tight', item.depth === 0 ? 'font-semibold' : item.depth === 1 ? 'font-medium' : 'text-muted')} title={item.text}>
                          {item.text}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          type="button"
                          aria-label={labels.copy}
                          onClick={(e) => copyLink(e, item)}
                          className="cursor-pointer rounded-ui-sm p-1 text-muted transition-colors hover:bg-surface hover:text-ink"
                        >
                          {copied === item.id ? <Check className="size-3 text-green-ink" aria-hidden /> : <Copy className="size-3" aria-hidden />}
                        </button>
                        <span className="rounded-ui-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-muted">H{item.level}</span>
                      </span>
                    </div>
                  );
                })
              )}
            </nav>

            <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2/60 px-4 py-2.5">
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between text-[10px] font-medium text-muted">
                  {progress === 100 ? <span className="font-semibold text-green-ink">{labels.done}</span> : <span>{labels.progress}</span>}
                  <span className="font-mono font-bold text-body">{progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line-strong">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <button
                type="button"
                aria-label={labels.top}
                onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
                className="cursor-pointer rounded-ui-lg bg-surface p-1.5 text-muted shadow-ui transition hover:scale-105 hover:text-accent-ink"
              >
                <ArrowUp className="size-3.5" aria-hidden />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
