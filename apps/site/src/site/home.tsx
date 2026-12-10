import type { ComponentType, ReactNode } from 'react';
import { ArrowRight, BookOpen, FlaskConical, Layers } from 'lucide-react';
import { LocalGraph, cn } from '@soft-ui-lab/ui';
import { PaletteDemo, SwitchDemo } from '../demos/core';
import { HeartBurstDemo } from '../demos/more';
import { BeforeAfterDemo, BreathingDemo, GratitudeDemo, MagneticDemo, TypewriterDemo, TypingDemo } from '../demos/kits';
import { graphLinks, graphNodes } from '../demos/community';
import { Link } from './router';
import { allCategories, allPages } from './extras';
import { pagePath } from './routes';

const byslug = (slug: string) => pagePath(allPages.find((p) => p.slug === slug)!);

function Tile({ title, to, className, children }: { title: string; to: string; className?: string; children: ReactNode }) {
  return (
    <figure className={cn('flex flex-col rounded-ui-2xl bg-surface p-4 shadow-ui ring-1 ring-line', className)}>
      <div className="flex flex-1 items-center justify-center rounded-ui-xl bg-surface-2/60 p-5">{children}</div>
      <figcaption className="mt-3 flex items-center justify-between px-1">
        <Link to={to} className="text-sm font-medium text-strong hover:underline">{title}</Link>
        <ArrowRight className="size-3.5 text-faint" aria-hidden />
      </figcaption>
    </figure>
  );
}

const GraphMini: ComponentType = () => <LocalGraph className="w-full" height={300} nodes={graphNodes} links={graphLinks} />;

export function Home() {
  const count = allPages.length - 1;
  const comps = allPages.filter((p) => allCategories.find((c) => c.id === p.category)?.section === 'components').length;
  const lab = allPages.filter((p) => allCategories.find((c) => c.id === p.category)?.section === 'lab').length;
  return (
    <div>
      <section className="max-w-3xl pt-6">
        <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Components · Tokens · Themes</p>
        <h1 className="mt-3 font-display text-4xl leading-[1.08] font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong sm:text-6xl">Small, gentle components that share one design language.</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-body">Every piece reads the same <code className="font-mono text-[15px] text-ink">--ui-*</code> variables, so a theme is one file. Copy any component into your app with the shadcn CLI.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/components/" className="inline-flex items-center gap-2 rounded-ui-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-ui transition hover:shadow-ui-hover">See all components <ArrowRight className="size-4" /></Link>
          <Link to="/foundations/tokens/" className="inline-flex items-center gap-2 rounded-ui-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-strong transition hover:bg-hover">Foundations</Link>
        </div>
        <p className="mt-6 text-xs text-muted">{count} component pages · 3 themes · no hard-coded colours · reduced motion respected</p>
      </section>

      <section aria-label="Highlights" className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Tile title="Command palette" to={byslug('command-palette')} className="lg:col-span-3"><PaletteDemo /></Tile>
        <Tile title="Typewriter text" to={byslug('typewriter')} className="lg:col-span-3"><TypewriterDemo /></Tile>
        <Tile title="Local graph" to={byslug('local-graph')} className="sm:col-span-2 lg:col-span-4"><GraphMini /></Tile>
        <Tile title="Breathing circle" to={byslug('breathing')} className="lg:col-span-2"><BreathingDemo /></Tile>
        <Tile title="Switch" to={byslug('switch')} className="lg:col-span-2"><SwitchDemo /></Tile>
        <Tile title="Reactions" to={byslug('reactions')} className="lg:col-span-2"><HeartBurstDemo /></Tile>
        <Tile title="Buttons" to={byslug('buttons')} className="lg:col-span-2"><MagneticDemo /></Tile>
        <Tile title="Before / after" to={byslug('before-after')} className="sm:col-span-2 lg:col-span-4"><BeforeAfterDemo /></Tile>
        <Tile title="Typing indicator" to={byslug('typing-indicator')} className="lg:col-span-2"><TypingDemo /></Tile>
        <Tile title="Gratitude sky" to={byslug('gratitude-sky')} className="sm:col-span-2 lg:col-span-6"><GratitudeDemo /></Tile>
      </section>

      <p className="mt-6 text-center"><Link to="/components/" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:underline">See every component, live, on one page <ArrowRight className="size-4" /></Link></p>

      <section aria-label="Sections" className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          { to: '/foundations/tokens/', icon: Layers, title: 'Foundations', text: 'Surfaces, ink, one accent, semantic trios, radii, shadows and type, in three themes.' },
          { to: '/components/', icon: BookOpen, title: `Components · ${comps}`, text: 'Actions, feedback, overlays, reading and organisation. Calm by default, in the charter.' },
          { to: '/lab/cat-chat/', icon: FlaskConical, title: `Lab · ${lab}`, text: 'Companions and small rituals: playful pieces that stretch the charter on purpose.' },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="group rounded-ui-2xl bg-surface p-6 shadow-ui ring-1 ring-line transition hover:shadow-ui-hover">
            <c.icon className="size-5 text-accent" aria-hidden />
            <p className="mt-3 font-display text-xl text-strong">{c.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">{c.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-ink">Open <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" /></span>
          </Link>
        ))}
      </section>
    </div>
  );
}
