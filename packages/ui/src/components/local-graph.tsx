import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type WheelEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { CheckCircle2, Hash, Layers, Maximize, Sprout, Star, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '../lib/cn';

export type GraphKind = 'project' | 'task' | 'resource' | 'seed' | 'area';
export interface GraphNodeInput { id: string; label: string; kind: GraphKind; /** 0 to 1, shown as a ring on tasks. */ progress?: number }
export interface GraphLinkInput { source: string; target: string }
export interface SimNode extends GraphNodeInput { x: number; y: number; vx: number; vy: number; fixed?: boolean }

const KINDS: Record<GraphKind, { label: string; tone: string; icon: typeof Star; r: number }> = {
  project: { label: 'Project', tone: 'accent', icon: Star, r: 26 },
  area: { label: 'Area', tone: 'orange', icon: Layers, r: 20 },
  task: { label: 'Task', tone: 'blue', icon: CheckCircle2, r: 17 },
  resource: { label: 'Resource', tone: 'violet', icon: Hash, r: 15 },
  seed: { label: 'Seed', tone: 'green', icon: Sprout, r: 13 },
};
const fill = (k: GraphKind) => (KINDS[k].tone === 'accent' ? 'var(--ui-accent-soft)' : `var(--ui-${KINDS[k].tone}-bg)`);
const stroke = (k: GraphKind) => (KINDS[k].tone === 'accent' ? 'var(--ui-accent)' : `var(--ui-${KINDS[k].tone}-ink)`);

/** Ids linked to `id`. */
export function neighbors(links: GraphLinkInput[], id: string): Set<string> {
  const s = new Set<string>();
  for (const l of links) { if (l.source === id) s.add(l.target); if (l.target === id) s.add(l.source); }
  return s;
}

/** One step of a small force layout: repulsion, springs on links, a pull to the centre. Mutates and returns the nodes. */
export function layoutStep(nodes: SimNode[], links: GraphLinkInput[], width: number, height: number, alpha: number, distance = 120): SimNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) { dx = (i - j) || 1; dy = 1; d2 = dx * dx + dy * dy; }
      const f = (9000 * alpha) / d2;
      const d = Math.sqrt(d2);
      a.vx -= (dx / d) * f; a.vy -= (dy / d) * f;
      b.vx += (dx / d) * f; b.vy += (dy / d) * f;
    }
  }
  for (const l of links) {
    const a = byId.get(l.source), b = byId.get(l.target);
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const k = ((d - distance) / d) * 0.08 * alpha;
    a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k;
  }
  for (const n of nodes) {
    n.vx += (width / 2 - n.x) * 0.012 * alpha;
    n.vy += (height / 2 - n.y) * 0.012 * alpha;
    if (n.fixed) { n.vx = 0; n.vy = 0; continue; }
    n.vx *= 0.6; n.vy *= 0.6;
    n.x = Math.min(width - 20, Math.max(20, n.x + n.vx));
    n.y = Math.min(height - 20, Math.max(20, n.y + n.vy));
  }
  return nodes;
}

const seed = (nodes: GraphNodeInput[], w: number, h: number): SimNode[] =>
  nodes.map((n, i) => { const a = (i / nodes.length) * Math.PI * 2; const r = Math.min(w, h) * 0.3; return { ...n, x: w / 2 + Math.cos(a) * r, y: h / 2 + Math.sin(a) * r, vx: 0, vy: 0 }; });

export interface LocalGraphProps {
  nodes: GraphNodeInput[];
  links: GraphLinkInput[];
  height?: number;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  className?: string;
}

/** A small, draggable knowledge graph around one project: hover to see neighbours, click to select, filter kinds in the legend. */
export function LocalGraph({ nodes, links, height = 460, selected: selectedProp, onSelect, className }: LocalGraphProps) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const sim = useRef<SimNode[]>([]);
  const [, setFrame] = useState(0);
  const [hidden, setHidden] = useState<Set<GraphKind>>(new Set());
  const [hover, setHover] = useState<string | null>(null);
  const [inner, setInner] = useState<string | null>(null);
  const selected = selectedProp !== undefined ? selectedProp : inner;
  const select = (id: string | null) => { setInner(id); onSelect?.(id); };
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef<{ id?: string; pan?: { x: number; y: number; vx: number; vy: number } } | null>(null);
  const alpha = useRef(1);
  const raf = useRef(0);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  const visible = useMemo(() => nodes.filter((n) => !hidden.has(n.kind)), [nodes, hidden]);
  const visibleIds = useMemo(() => new Set(visible.map((n) => n.id)), [visible]);
  const liveLinks = useMemo(() => links.filter((l) => visibleIds.has(l.source) && visibleIds.has(l.target)), [links, visibleIds]);

  const kick = (a = 0.8) => {
    alpha.current = Math.max(alpha.current, a);
    if (reduce) { for (let i = 0; i < 300; i++) layoutStep(sim.current, liveLinks, width, height, 0.6); setFrame((f) => f + 1); return; }
    cancelAnimationFrame(raf.current);
    const loop = () => {
      layoutStep(sim.current, liveLinks, width, height, alpha.current);
      alpha.current *= 0.985;
      setFrame((f) => f + 1);
      if (alpha.current > 0.02 || drag.current?.id) raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    const prev = new Map(sim.current.map((n) => [n.id, n]));
    const fresh = seed(visible, width, height);
    sim.current = fresh.map((n) => { const p = prev.get(n.id); return p ? { ...n, x: p.x, y: p.y } : n; });
    alpha.current = 0; kick(1);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, liveLinks, width, height, reduce]);

  const toGraph = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.x) / view.k, y: (e.clientY - r.top - view.y) / view.k };
  };
  const down = (e: RPointerEvent<SVGSVGElement>) => {
    const t = (e.target as Element).closest('[data-node]');
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (t) { const id = t.getAttribute('data-node')!; const n = sim.current.find((x) => x.id === id); if (n) n.fixed = true; drag.current = { id }; kick(0.3); }
    else drag.current = { pan: { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y } };
  };
  const move = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current; if (!d) return;
    if (d.id) { const n = sim.current.find((x) => x.id === d.id); if (n) { const p = toGraph(e); n.x = p.x; n.y = p.y; setFrame((f) => f + 1); } }
    else if (d.pan) setView((v) => ({ ...v, x: d.pan!.vx + e.clientX - d.pan!.x, y: d.pan!.vy + e.clientY - d.pan!.y }));
  };
  const up = () => { const d = drag.current; if (d?.id) { const n = sim.current.find((x) => x.id === d.id); if (n) n.fixed = false; } drag.current = null; };
  const zoom = (f: number) => setView((v) => { const k = Math.min(3, Math.max(0.4, v.k * f)); const cx = width / 2, cy = height / 2; return { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k }; });
  const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 0.9); };

  const focus = hover ?? selected;
  const near = focus ? neighbors(liveLinks, focus) : null;
  const pos = new Map(sim.current.map((n) => [n.id, n]));
  const sel = selected ? nodes.find((n) => n.id === selected) : null;

  return (
    <div className={cn('relative overflow-hidden rounded-ui-2xl border border-line bg-surface shadow-ui', className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(var(--ui-line-strong) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
      <div ref={box} className="relative" style={{ height }}>
        <svg role="group" aria-label="Local graph" width={width} height={height} className="block cursor-grab touch-none active:cursor-grabbing" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} onClick={(e) => { if (!(e.target as Element).closest('[data-node]')) select(null); }}>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            {liveLinks.map((l, i) => {
              const a = pos.get(l.source), b = pos.get(l.target); if (!a || !b) return null;
              const hot = focus && (l.source === focus || l.target === focus);
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? 'var(--ui-accent)' : 'var(--ui-line-strong)'} strokeWidth={hot ? 2.2 : 1.4} strokeDasharray="4 4" opacity={focus && !hot ? 0.35 : 1} />;
            })}
            {sim.current.map((n) => {
              const K = KINDS[n.kind];
              const dim = focus && n.id !== focus && !near?.has(n.id);
              const isSel = selected === n.id;
              return (
                <g key={n.id} data-node={n.id} transform={`translate(${n.x} ${n.y})`} opacity={dim ? 0.3 : 1} className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[var(--ui-accent)]"
                  role="button" tabIndex={0} aria-pressed={isSel} aria-label={`${K.label}: ${n.label}`}
                  onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(n.id)} onBlur={() => setHover(null)}
                  onClick={(e) => { e.stopPropagation(); select(isSel ? null : n.id); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(isSel ? null : n.id); } }}>
                  <circle r={K.r + 7} fill="none" stroke={isSel ? 'var(--ui-accent)' : 'transparent'} strokeWidth={2.5} className={isSel && !reduce ? 'motion-safe:animate-pulse' : undefined} />
                  <circle r={K.r} fill={fill(n.kind)} stroke={stroke(n.kind)} strokeWidth={1.5} />
                  {n.kind === 'task' && n.progress !== undefined && (
                    <circle r={K.r + 3} fill="none" stroke={stroke(n.kind)} strokeWidth={2} strokeLinecap="round" pathLength={1} strokeDasharray={`${n.progress} 1`} transform="rotate(-90)" />
                  )}
                  <K.icon x={-K.r * 0.45} y={-K.r * 0.45} width={K.r * 0.9} height={K.r * 0.9} color={stroke(n.kind)} aria-hidden />
                  <text y={K.r + 15} textAnchor="middle" className="pointer-events-none fill-[var(--ui-body)] text-[11px] font-medium" style={{ paintOrder: 'stroke', stroke: 'var(--ui-surface)', strokeWidth: 3 }}>{n.label}</text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5" role="group" aria-label="Show kinds">
        {(Object.keys(KINDS) as GraphKind[]).filter((k) => nodes.some((n) => n.kind === k)).map((k) => {
          const on = !hidden.has(k);
          const K = KINDS[k];
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => setHidden((h) => { const s = new Set(h); if (on) s.add(k); else s.delete(k); return s; })}
              className={cn('inline-flex cursor-pointer items-center gap-1.5 rounded-ui-pill border bg-surface px-2.5 py-1 text-[11px] font-medium shadow-ui transition', on ? 'text-strong' : 'text-faint line-through')} style={{ borderColor: on ? stroke(k) : 'var(--ui-line)' }}>
              <span className="size-2 rounded-full" style={{ background: on ? stroke(k) : 'var(--ui-line-strong)' }} /> {K.label}
            </button>
          );
        })}
      </div>

      <div className="absolute right-3 bottom-3 flex flex-col gap-1.5">
        {[{ l: 'Zoom in', i: ZoomIn, f: () => zoom(1.25) }, { l: 'Zoom out', i: ZoomOut, f: () => zoom(0.8) }, { l: 'Reset view', i: Maximize, f: () => setView({ k: 1, x: 0, y: 0 }) }].map((b) => (
          <button key={b.l} type="button" aria-label={b.l} onClick={b.f} className="grid size-8 cursor-pointer place-items-center rounded-ui-lg border border-line bg-surface text-muted shadow-ui transition hover:bg-hover hover:text-ink"><b.i className="size-4" /></button>
        ))}
      </div>

      {sel && (
        <div role="status" className="absolute bottom-3 left-3 max-w-64 rounded-ui-xl border border-line bg-glass p-3 shadow-ui-pop backdrop-blur">
          <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: stroke(sel.kind) }}>{KINDS[sel.kind].label}</p>
          <p className="text-sm font-semibold text-strong">{sel.label}</p>
          <p className="text-xs text-muted">{neighbors(links, sel.id).size} links{sel.progress !== undefined ? ` · ${Math.round(sel.progress * 100)}% done` : ''}</p>
        </div>
      )}
    </div>
  );
}
