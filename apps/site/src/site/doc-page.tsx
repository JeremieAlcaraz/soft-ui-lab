import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Code2, Copy, Eye } from 'lucide-react';
import { cn } from '@soft-ui-lab/ui';
import { Link } from './router';
import { useRegisterCtl } from './layout';
import { allCatalog, allCategories, allPages } from './extras';
import type { Tab } from './catalog';
import { CopyForAI } from './ai-button';
import { neighbours, pagePath, type PageMeta, type Register } from './routes';

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" aria-label={done ? 'Copied' : label} onClick={async () => { await navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }} className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-ui text-muted transition hover:bg-hover hover:text-ink">
      {done ? <Check className="size-3.5 text-accent-ink" /> : <Copy className="size-3.5" />}
    </button>
  );
}

export function RegisterBadge({ register }: { register: Register }) {
  return register === 'calm'
    ? <span className="rounded-ui-pill border border-line-strong px-2.5 py-0.5 text-[11px] font-medium text-body">Calm</span>
    : <span className="rounded-ui-pill border px-2.5 py-0.5 text-[11px] font-medium" style={{ borderColor: 'var(--ui-violet-edge)', color: 'var(--ui-violet-ink)', background: 'var(--ui-violet-bg)' }}>Expressive</span>;
}

function RegisterToggle() {
  const { value, set } = useRegisterCtl();
  return (
    <div role="radiogroup" aria-label="Variant" className="inline-flex rounded-ui-pill border border-line-strong p-0.5 text-[11px] font-medium">
      {(['calm', 'expressive'] as const).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={value === r} onClick={() => set(r)} className={cn('cursor-pointer rounded-ui-pill px-2.5 py-0.5 transition', value === r ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:text-ink')}>{r === 'calm' ? 'Calm' : 'Expressive'}</button>
      ))}
    </div>
  );
}

const anchor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function TabSection({ tab, page, multi }: { tab: Tab; page: PageMeta; multi: boolean }) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const install = tab.install && `npx shadcn add https://ui.jeremiealcaraz.com/r/${tab.install}.json`;
  const props = [...(tab.props ?? []), ...(tab.dual ? [['register', "'calm' | 'expressive'", 'Calm follows the charter, expressive keeps the tints. Defaults to the nearest RegisterProvider, else calm.'] as const] : [])];
  const Demo = tab.demo;
  return (
    <section id={anchor(tab.name)} aria-label={tab.name} className={cn('scroll-mt-20', multi && 'border-t border-line pt-10')}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {multi && <h2 className="mr-1 font-display text-2xl text-strong">{tab.name}</h2>}
          {tab.dual ? <RegisterToggle /> : (multi && <RegisterBadge register={tab.register ?? page.register} />)}
        </div>
        <div className="flex items-center gap-2">
        <CopyForAI page={page} tab={tab} />
        <div role="radiogroup" aria-label={`${tab.name} view`} className="inline-flex gap-0.5 rounded-ui-lg bg-hover p-0.5">
          {([['preview', 'Preview', Eye], ['code', 'Code', Code2]] as const).map(([v, l, I]) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)} className={cn('flex h-7 cursor-pointer items-center gap-1.5 rounded-ui px-2.5 text-xs font-medium transition', view === v ? 'bg-surface text-ink shadow-ui' : 'text-muted hover:text-ink')}><I className="size-3.5" aria-hidden /> {l}</button>
          ))}
        </div>
        </div>
      </div>
      {view === 'preview' ? (
        <div className={cn('flex flex-col items-center justify-center rounded-ui-2xl bg-surface-2/60 p-6 ring-1 ring-line sm:p-10', tab.tall ? 'min-h-[28rem]' : 'min-h-56')}>
          <Demo />
        </div>
      ) : (
        <div className="relative rounded-ui-2xl bg-surface ring-1 ring-line">
          <div className="absolute top-2 right-2"><CopyButton text={tab.code} label="Copy the code" /></div>
          <pre className="overflow-x-auto p-5 pr-12 font-mono text-[12.5px] leading-relaxed text-ink"><code>{tab.code}</code></pre>
        </div>
      )}
      {install && (
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-strong">Install</h3>
          <div className="flex items-center gap-2 rounded-ui-xl bg-surface py-1.5 pr-1.5 pl-4 ring-1 ring-line">
            <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-body">{install}</code>
            <CopyButton text={install} label="Copy the install command" />
          </div>
        </div>
      )}
      {props.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-strong">Props</h3>
          <div className="overflow-x-auto rounded-ui-xl ring-1 ring-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-xs text-muted"><tr><th className="px-4 py-2 font-medium">Name</th><th className="px-4 py-2 font-medium">Type</th><th className="px-4 py-2 font-medium">Description</th></tr></thead>
              <tbody className="divide-y divide-line bg-surface">
                {props.map(([n, t, d]) => (
                  <tr key={n}><td className="px-4 py-2.5 align-top font-mono text-xs whitespace-nowrap text-strong">{n}</td><td className="px-4 py-2.5 align-top font-mono text-xs text-accent-ink">{t}</td><td className="px-4 py-2.5 align-top text-body">{d}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export function DocPage({ page }: { page: PageMeta }) {
  const tabs = allCatalog[page.slug] ?? [];
  const cat = allCategories.find((c) => c.id === page.category)!;
  const { prev, next } = neighbours(page, allPages);
  const multi = tabs.length > 1;
  return (
    <article className="max-w-4xl">
      <p className="text-xs font-medium text-muted">
        {cat.section === 'lab' ? 'Lab' : cat.section === 'foundations' ? 'Foundations' : 'Components'}
        {cat.section !== 'foundations' && <> <span aria-hidden>·</span> {cat.label}</>}
      </p>
      <h1 className="mt-2 font-display text-3xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong sm:text-4xl">{page.title}</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-body">{page.summary}</p>
      {!multi && !tabs[0]?.dual && <div className="mt-4"><RegisterBadge register={tabs[0]?.register ?? page.register} /></div>}
      {multi && (
        <nav aria-label="On this page" className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-xs text-muted">{tabs.length} components:</span>
          {tabs.map((t) => <a key={t.name} href={`#${anchor(t.name)}`} className="rounded-ui-pill border border-line bg-surface px-3 py-1 text-xs text-body transition hover:border-line-strong hover:text-ink">{t.name}</a>)}
        </nav>
      )}
      <div className="mt-8 space-y-10">
        {tabs.map((t) => <TabSection key={`${page.slug}-${t.name}`} tab={t} page={page} multi={multi} />)}
      </div>

      <nav aria-label="Pages" className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
        {prev ? <Link to={pagePath(prev)} className="group rounded-ui-xl p-3 ring-1 ring-line transition hover:bg-surface"><span className="flex items-center gap-1 text-xs text-muted"><ArrowLeft className="size-3.5" /> Previous</span><span className="font-medium text-strong">{prev.title}</span></Link> : <span />}
        {next && <Link to={pagePath(next)} className="group rounded-ui-xl p-3 text-right ring-1 ring-line transition hover:bg-surface"><span className="flex items-center justify-end gap-1 text-xs text-muted">Next <ArrowRight className="size-3.5" /></span><span className="font-medium text-strong">{next.title}</span></Link>}
      </nav>
    </article>
  );
}
