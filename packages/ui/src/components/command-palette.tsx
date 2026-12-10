import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CornerDownLeft, Search } from 'lucide-react';
import { cn } from '../lib/cn';

export type CommandTone = 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';

export interface CommandItem {
  id: string;
  title: string;
  description?: string;
  /** Short badge such as "blog", "shop" or "event". */
  kind?: string;
  tone?: CommandTone;
  icon?: ReactNode;
  /** Extra text shown on the right, e.g. a date. */
  meta?: string;
  keywords?: string[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  onSelect: (item: CommandItem) => void;
  placeholder?: string;
  emptyText?: (query: string) => ReactNode;
  limit?: number;
}

const toneClass: Record<CommandTone, string> = {
  neutral: 'bg-neutral-bg text-neutral-ink',
  teal: 'bg-teal-bg text-teal-ink',
  indigo: 'bg-indigo-bg text-indigo-ink',
  blue: 'bg-blue-bg text-blue-ink',
  violet: 'bg-violet-bg text-violet-ink',
  orange: 'bg-orange-bg text-orange-ink',
  green: 'bg-green-bg text-green-ink',
  red: 'bg-red-bg text-red-ink',
};

export function filterCommands(items: CommandItem[], query: string, limit = 8): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items.slice(0, limit);
  return items
    .filter((it) => [it.title, it.description ?? '', it.kind ?? '', ...(it.keywords ?? [])].some((s) => s.toLowerCase().includes(q)))
    .slice(0, limit);
}

/** A keyboard-first search dialog with tinted kind badges and a gliding active row. */
export function CommandPalette({ open, onOpenChange, items, onSelect, placeholder = 'Search…', emptyText, limit = 8 }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const reduce = useReducedMotion();

  const results = useMemo(() => filterCommands(items, query, limit), [items, query, limit]);

  useEffect(() => {
    if (open) { setQuery(''); setActive(0); }
  }, [open]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const choose = (item: CommandItem | undefined) => {
    if (!item) return;
    onSelect(item);
    onOpenChange(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onOpenChange(false); }
    else if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((i) => (i + 1) % results.length); }
    else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]" onKeyDown={onKeyDown}>
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-scrim backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.35 }}
            className="relative flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-ui-2xl bg-surface shadow-ui-pop"
          >
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <Search className="size-5 text-muted" aria-hidden />
              <input
                ref={inputRef}
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
                className="min-w-0 flex-1 bg-transparent text-lg font-medium text-ink outline-none placeholder:text-faint"
                placeholder={placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd className="rounded-ui-sm bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-muted shadow-ui">esc</kbd>
            </div>

            <ul ref={listRef} id={listId} role="listbox" className="overflow-y-auto p-2">
              {results.length === 0 ? (
                <li className="px-4 py-12 text-center text-sm text-muted">
                  {emptyText ? emptyText(query) : <>No results for “<span className="text-ink">{query}</span>”</>}
                </li>
              ) : (
                results.map((item, index) => {
                  const isActive = index === active;
                  return (
                    <li
                      key={item.id}
                      id={`${listId}-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => setActive(index)}
                      onClick={() => choose(item)}
                      className="relative flex cursor-pointer items-center gap-3 rounded-ui-xl px-3 py-2.5"
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`${listId}-active`}
                          aria-hidden
                          className="absolute inset-0 -z-0 rounded-ui-xl bg-hover"
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        />
                      )}
                      {item.icon && <span className="relative grid size-9 shrink-0 place-items-center rounded-ui-lg bg-surface-2 text-body">{item.icon}</span>}
                      <span className="relative min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          {item.kind && (
                            <span className={cn('rounded-ui-pill px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase', toneClass[item.tone ?? 'neutral'])}>
                              {item.kind}
                            </span>
                          )}
                          <span className={cn('truncate text-sm font-medium', isActive ? 'text-strong' : 'text-ink')}>{item.title}</span>
                        </span>
                        {item.description && <span className="mt-0.5 block truncate text-xs text-muted">{item.description}</span>}
                      </span>
                      {item.meta && <span className="relative shrink-0 text-xs text-muted tabular-nums">{item.meta}</span>}
                      <CornerDownLeft aria-hidden className={cn('relative size-4 shrink-0 text-faint transition-opacity', isActive ? 'opacity-100' : 'opacity-0')} />
                    </li>
                  );
                })
              )}
            </ul>

            <div className="flex items-center justify-end gap-4 border-t border-line bg-surface-2 px-5 py-2.5 text-[11px] text-muted">
              <span className="flex items-center gap-1.5"><kbd className="rounded-ui-sm bg-surface px-1.5 py-0.5 font-mono shadow-ui">↑↓</kbd> navigate</span>
              <span className="flex items-center gap-1.5"><kbd className="rounded-ui-sm bg-surface px-1.5 py-0.5 font-mono shadow-ui">↵</kbd> select</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
