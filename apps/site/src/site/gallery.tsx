import { ArrowRight } from 'lucide-react';
import { cn } from '@soft-ui-lab/ui';
import { Link } from './router';
import { allCatalog, allCategories, allPages } from './extras';
import { pagePath } from './routes';

/** Every component with its live demo, grouped like the sidebar. */
export function Gallery() {
  const groups = allCategories.filter((c) => c.section !== 'foundations');
  const count = groups.reduce((n, c) => n + allPages.filter((p) => p.category === c.id).reduce((m, p) => m + (allCatalog[p.slug]?.length ?? 0), 0), 0);
  return (
    <div>
      <h1 className="font-display text-3xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong sm:text-4xl">All components</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-body">{count} live demos on one page. Open any of them for its code, install command and props.</p>
      <nav aria-label="Groups" className="mt-5 flex flex-wrap gap-2">
        {groups.map((c) => <a key={c.id} href={`#${c.id}`} className="rounded-ui-pill border border-line bg-surface px-3 py-1 text-xs text-body transition hover:border-line-strong hover:text-ink">{c.label}</a>)}
      </nav>
      {groups.map((c) => (
        <section key={c.id} id={c.id} aria-label={c.label} className="mt-12 scroll-mt-20">
          <h2 className="mb-4 flex items-baseline gap-3 font-display text-2xl text-strong">{c.label}<span className="text-xs font-normal text-muted">{c.section === 'lab' ? 'Lab' : 'Components'}</span></h2>
          <div className="grid gap-4 md:grid-cols-2">
            {allPages.filter((p) => p.category === c.id).flatMap((p) => (allCatalog[p.slug] ?? []).map((t) => (
              <figure key={`${p.slug}-${t.name}`} className={cn('flex min-w-0 flex-col rounded-ui-2xl bg-surface p-4 shadow-ui ring-1 ring-line', t.tall && 'md:col-span-2')}>
                <div className="flex min-h-48 flex-1 flex-col items-center justify-center overflow-hidden rounded-ui-xl bg-surface-2/60 p-5"><t.demo /></div>
                <figcaption className="mt-3 flex items-center justify-between gap-3 px-1">
                  <span className="min-w-0"><span className="block truncate text-sm font-medium text-strong">{t.name}</span><span className="text-xs text-muted">{p.title}</span></span>
                  <Link to={pagePath(p)} className="flex shrink-0 items-center gap-1 text-xs font-medium text-accent-ink hover:underline">Docs <ArrowRight className="size-3.5" /></Link>
                </figcaption>
              </figure>
            )))}
          </div>
        </section>
      ))}
    </div>
  );
}
