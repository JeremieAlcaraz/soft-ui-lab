import type { ReactNode } from 'react';
const surfaces = ['canvas', 'surface', 'surface-2', 'hover'];
const inks = ['strong', 'ink', 'body', 'muted', 'faint', 'line-strong'];
const accents = ['accent', 'accent-ink', 'accent-soft', 'highlight'];
const trios = ['neutral', 'teal', 'indigo', 'blue', 'violet', 'orange', 'green', 'red'];
const radii = ['sm', '', 'lg', 'xl', '2xl', 'pill'];
const shadows = ['shadow', 'shadow-hover', 'shadow-pop'];

function Swatch({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="size-8 shrink-0 rounded-ui ring-1 ring-line" style={{ background: `var(--ui-${name})` }} />
      <code className="font-mono text-[11px] text-muted">{name}</code>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[11px] font-semibold tracking-wider text-muted uppercase">{title}</h3>
      {children}
    </div>
  );
}

export function Tokens() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Group title="Surfaces"><div className="grid grid-cols-2 gap-3">{surfaces.map((n) => <Swatch key={n} name={n} />)}</div></Group>
      <Group title="Ink"><div className="grid grid-cols-2 gap-3">{inks.map((n) => <Swatch key={n} name={n} />)}</div></Group>
      <Group title="Accent"><div className="grid grid-cols-2 gap-3">{accents.map((n) => <Swatch key={n} name={n} />)}</div></Group>
      <Group title="Semantic trios">
        <div className="flex flex-wrap gap-2">
          {trios.map((t) => (
            <span
              key={t}
              className="rounded-ui px-2.5 py-1 text-xs font-medium"
              style={{ background: `var(--ui-${t}-bg)`, color: `var(--ui-${t}-ink)`, boxShadow: `inset 0 0 0 0.5px var(--ui-${t}-edge)` }}
            >
              {t}
            </span>
          ))}
        </div>
      </Group>
      <Group title="Radius">
        <div className="flex flex-wrap items-end gap-3">
          {radii.map((r) => (
            <div key={r} className="flex flex-col items-center gap-1.5">
              <span className="size-11 bg-surface shadow-ui" style={{ borderRadius: `var(--ui-radius${r ? `-${r}` : ''})` }} />
              <code className="font-mono text-[10px] text-muted">{r || 'base'}</code>
            </div>
          ))}
        </div>
      </Group>
      <Group title="Depth">
        <div className="flex flex-wrap gap-4">
          {shadows.map((s) => (
            <div key={s} className="flex flex-col items-center gap-1.5">
              <span className="h-11 w-20 rounded-ui-lg bg-surface" style={{ boxShadow: `var(--ui-${s})` }} />
              <code className="font-mono text-[10px] text-muted">{s.replace('shadow-', '') || 'base'}</code>
            </div>
          ))}
        </div>
      </Group>
      <Group title="Type">
        <p className="font-display text-3xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">Display Aa</p>
        <p className="mt-1 text-sm text-body">Body text in the sans family, quiet and legible.</p>
        <p className="mt-1 font-mono text-xs text-muted">mono 0123456789</p>
      </Group>
    </div>
  );
}
