import type { ReactNode } from 'react';

export function Section({ id, title, children, intro, origin, install }: { id: string; title: string; intro: ReactNode; origin?: ReactNode; install?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">{title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-body">{intro}</p>
          {origin && <p className="mt-1 text-xs text-muted">{origin}</p>}
        </div>
        {install && (
          <code className="rounded-ui bg-surface px-2.5 py-1 font-mono text-[11px] text-muted shadow-ui">npx shadcn add https://ui.jeremiealcaraz.com/r/{install}.json</code>
        )}
      </div>
      <div className="rounded-ui-2xl bg-surface-2/60 p-6 ring-1 ring-line sm:p-10">{children}</div>
    </section>
  );
}
