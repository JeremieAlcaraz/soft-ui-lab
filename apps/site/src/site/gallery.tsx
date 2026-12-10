import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Heart, Maximize2, Search, X } from 'lucide-react';
import { cn } from '@soft-ui-lab/ui';
import { Link } from './router';
import { allCatalog, allCategories, allPages } from './extras';
import { pagePath, type PageMeta } from './routes';
import type { Tab } from './catalog';
import { CopyForAI } from './ai-button';

type Kind = 'all' | 'calm' | 'expressive' | 'lab' | 'favourites';
interface Entry { key: string; page: PageMeta; tab: Tab; category: string; section: string; text: string; calm: boolean; expressive: boolean }

const FAV_KEY = 'soft-ui-lab:favourites';
const COL_KEY = 'soft-ui-lab:columns';
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export function useFavourites() {
  const [favs, setFavs] = useState<string[]>(() => read(FAV_KEY, []));
  const toggle = (k: string) => setFavs((f) => { const n = f.includes(k) ? f.filter((x) => x !== k) : [...f, k]; write(FAV_KEY, n); return n; });
  return [favs, toggle] as const;
}

const entries: Entry[] = allCategories.filter((c) => c.section !== 'foundations').flatMap((c) =>
  allPages.filter((p) => p.category === c.id).flatMap((p) => (allCatalog[p.slug] ?? []).map((t) => {
    const reg = t.register ?? p.register;
    return {
      key: `${p.slug}/${t.name}`, page: p, tab: t, category: c.id, section: c.section,
      text: [t.name, p.title, p.summary, c.label, t.install ?? '', ...(t.props ?? []).map((x) => x[0])].join(' ').toLowerCase(),
      calm: !!t.dual || reg === 'calm', expressive: !!t.dual || reg === 'expressive',
    };
  })));

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={cn('flex cursor-pointer items-center gap-1.5 rounded-ui-pill border px-3 py-1 text-xs transition', on ? 'border-transparent bg-accent-soft font-medium text-accent-ink' : 'border-line bg-surface text-body hover:border-line-strong hover:text-ink')}>{children}</button>;
}

function Expanded({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus(); };
  }, [onClose]);
  const Demo = entry.tab.demo;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={entry.tab.name}>
      <div className="absolute inset-0 bg-scrim" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-ui-2xl bg-canvas shadow-ui-pop ring-1 ring-line focus:outline-none">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <div className="min-w-0"><p className="truncate font-medium text-strong">{entry.tab.name}</p><p className="text-xs text-muted">{entry.page.title}</p></div>
          <div className="flex items-center gap-2">
            <CopyForAI page={entry.page} tab={entry.tab} />
            <Link to={pagePath(entry.page)} onClick={onClose} className="hidden h-7 items-center gap-1 rounded-ui-lg px-2.5 text-xs font-medium text-accent-ink hover:bg-hover sm:flex">Docs <ArrowRight className="size-3.5" /></Link>
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-8 cursor-pointer place-items-center rounded-ui-lg text-muted hover:bg-hover hover:text-ink"><X className="size-4" /></button>
          </div>
        </div>
        <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center overflow-auto p-6 sm:p-10"><Demo /></div>
      </div>
    </div>
  );
}

/** Every component with its live demo: instant search, filters, favourites, columns and a full view. */
export function Gallery() {
  const initial = new URLSearchParams(location.search);
  const [q, setQ] = useState(initial.get('q') ?? '');
  const [cat, setCat] = useState<string>(initial.get('category') ?? 'all');
  const [kind, setKind] = useState<Kind>((initial.get('kind') as Kind) ?? 'all');
  const [cols, setCols] = useState<number>(() => read(COL_KEY, 2));
  const [favs, toggleFav] = useFavourites();
  const [open, setOpen] = useState<Entry | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q); if (cat !== 'all') p.set('category', cat); if (kind !== 'all') p.set('kind', kind);
    const s = p.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}`);
  }, [q, cat, kind]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); search.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = useMemo(() => entries.filter((e) =>
    (cat === 'all' || e.category === cat)
    && (kind === 'all' || (kind === 'lab' ? e.section === 'lab' : kind === 'favourites' ? favs.includes(e.key) : kind === 'calm' ? e.calm && e.section !== 'lab' : e.expressive))
    && words.every((w) => e.text.includes(w))), [cat, kind, favs, words.join(' ')]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = allCategories.filter((c) => c.section !== 'foundations' && shown.some((e) => e.category === c.id));
  const grid = ['', 'grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-2 xl:grid-cols-3'][cols];

  return (
    <div>
      <h1 className="font-display text-3xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong sm:text-4xl">All components</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-body">{entries.length} live demos. Search, filter, keep your favourites, and copy any of them for your AI agent.</p>

      <div className="sticky top-14 z-20 -mx-2 mt-6 space-y-3 bg-canvas/90 px-2 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-ui-xl border border-line-strong bg-surface px-3 shadow-ui focus-within:border-accent focus-within:ring-4 focus-within:ring-accent-soft">
            <Search className="size-4 text-muted" aria-hidden />
            <span className="sr-only">Search components</span>
            <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, use or prop…" className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none" />
            {q ? <button type="button" aria-label="Clear the search" onClick={() => setQ('')} className="cursor-pointer text-muted hover:text-ink"><X className="size-4" /></button> : <kbd className="rounded-ui-sm bg-surface-2 px-1.5 font-mono text-[10px] text-muted">/</kbd>}
          </label>
          <div role="radiogroup" aria-label="Columns" className="hidden gap-0.5 rounded-ui-lg bg-hover p-0.5 md:inline-flex">
            {[1, 2, 3].map((n) => <button key={n} type="button" role="radio" aria-checked={cols === n} aria-label={`${n} column${n > 1 ? 's' : ''}`} onClick={() => { setCols(n); write(COL_KEY, n); }} className={cn('h-8 w-8 cursor-pointer rounded-ui text-xs font-medium transition', cols === n ? 'bg-surface text-ink shadow-ui' : 'text-muted hover:text-ink')}>{n}</button>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Kind">
          {([['all', 'All'], ['calm', 'Calm'], ['expressive', 'Expressive'], ['lab', 'Lab'], ['favourites', `Favourites · ${favs.length}`]] as const).map(([k, l]) => (
            <Chip key={k} on={kind === k} onClick={() => setKind(k)}>{k === 'favourites' && <Heart className={cn('size-3', kind === k && 'fill-current')} aria-hidden />}{l}</Chip>
          ))}
          <span aria-hidden className="mx-1 w-px self-stretch bg-line" />
          <Chip on={cat === 'all'} onClick={() => setCat('all')}>Every category</Chip>
          {allCategories.filter((c) => c.section !== 'foundations').map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => setCat(cat === c.id ? 'all' : c.id)}>{c.label}</Chip>)}
        </div>
        <p role="status" className="text-xs text-muted">{shown.length} of {entries.length}</p>
      </div>

      {shown.length === 0 && (
        <div className="mt-10 rounded-ui-2xl border border-dashed border-line-strong p-10 text-center text-sm text-muted">
          {kind === 'favourites' && !favs.length ? 'No favourites yet. Tap the heart on any card.' : 'Nothing matches. Try another word or clear the filters.'}
        </div>
      )}

      {groups.map((c) => (
        <section key={c.id} aria-label={c.label} className="mt-10">
          <h2 className="mb-4 flex items-baseline gap-3 font-display text-2xl text-strong">{c.label}<span className="text-xs font-normal text-muted">{c.section === 'lab' ? 'Lab' : 'Components'}</span></h2>
          <div className={cn('grid gap-4', grid)}>
            {shown.filter((e) => e.category === c.id).map((e) => {
              const fav = favs.includes(e.key);
              return (
                <figure key={e.key} className={cn('flex min-w-0 flex-col rounded-ui-2xl bg-surface p-4 shadow-ui ring-1 ring-line', e.tab.tall && cols > 1 && 'md:col-span-2')}>
                  <div className={cn('flex flex-col', e.tab.tall ? 'h-[30rem]' : 'h-72', ' items-center justify-center overflow-hidden rounded-ui-xl bg-surface-2/60 p-5')}><e.tab.demo /></div>
                  <figcaption className="mt-3 flex items-center justify-between gap-2 px-1">
                    <Link to={pagePath(e.page)} className="min-w-0 hover:underline"><span className="block truncate text-sm font-medium text-strong">{e.tab.name}</span><span className="text-xs text-muted">{e.page.title}</span></Link>
                    <span className="flex shrink-0 items-center gap-1">
                      <button type="button" aria-pressed={fav} aria-label={fav ? `Remove ${e.tab.name} from favourites` : `Add ${e.tab.name} to favourites`} onClick={() => toggleFav(e.key)} className={cn('grid size-7 cursor-pointer place-items-center rounded-ui-lg transition hover:bg-hover', fav ? 'text-accent' : 'text-muted')}><Heart className={cn('size-3.5', fav && 'fill-current')} /></button>
                      <button type="button" aria-label={`Open ${e.tab.name} in a large view`} onClick={() => setOpen(e)} className="grid size-7 cursor-pointer place-items-center rounded-ui-lg text-muted transition hover:bg-hover hover:text-ink"><Maximize2 className="size-3.5" /></button>
                      <CopyForAI page={e.page} tab={e.tab} compact className="w-7 justify-center border-0 px-0 shadow-none" />
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      ))}
      {open && <Expanded entry={open} onClose={close} />}
    </div>
  );
}
