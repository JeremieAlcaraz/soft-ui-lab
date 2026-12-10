import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CloudRain, Flame, Headphones, Volume2, Wind } from 'lucide-react';
import { AmbienceEngine, type AmbienceMode } from '../lib/ambience';
import { cn } from '../lib/cn';

const tracks: { id: AmbienceMode; label: string; desc: string; icon: ComponentType<{ className?: string }>; tone: string }[] = [
  { id: 'birds', label: 'Dawn birds', desc: 'Soft chords and chirps', icon: Wind, tone: 'orange' },
  { id: 'rain', label: 'Autumn rain', desc: 'Drops on the window', icon: CloudRain, tone: 'blue' },
  { id: 'fire', label: 'Fireplace', desc: 'A warm, muffled crackle', icon: Flame, tone: 'red' },
];

export interface AmbiencePlayerProps {
  label?: string;
  className?: string;
}

/** Ambient sound for reading, generated live in the browser (rain, birds, fire). */
export function AmbiencePlayer({ label = 'Ambience', className }: AmbiencePlayerProps) {
  const engine = useRef<AmbienceEngine | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AmbienceMode | null>(null);
  const [volume, setVolume] = useState(0.35);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => () => engine.current?.stop(), []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const pick = (m: AmbienceMode) => {
    engine.current ??= new AmbienceEngine();
    if (mode === m) { engine.current.stop(); setMode(null); return; }
    engine.current.play(m);
    engine.current.setVolume(volume);
    setMode(m);
  };

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn('flex cursor-pointer items-center gap-2 rounded-ui-pill px-3.5 py-2 text-sm font-medium shadow-ui transition hover:shadow-ui-hover', mode ? 'bg-accent text-on-accent' : 'bg-surface text-ink')}>
        <Headphones className="size-4" />
        {label}
        {mode && (
          <span className="flex h-3 items-end gap-0.5" aria-hidden>
            {[0, 1, 2].map((i) => <motion.span key={i} className="w-0.5 rounded-full bg-current" animate={{ height: ['30%', '100%', '50%', '80%', '30%'] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.18 }} />)}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.97 }} transition={{ duration: 0.16 }} className="absolute left-0 z-30 mt-2 w-72 origin-top-left rounded-ui-2xl border border-line bg-surface p-2 shadow-ui-pop">
            {tracks.map((t) => {
              const on = mode === t.id;
              return (
                <button key={t.id} type="button" aria-pressed={on} onClick={() => pick(t.id)} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-ui-xl border p-2.5 text-left transition', on ? '' : 'border-transparent hover:bg-hover')} style={on ? { background: `var(--ui-${t.tone}-bg)`, borderColor: `var(--ui-${t.tone}-edge)` } : undefined}>
                  <span className="grid size-9 place-items-center rounded-ui" style={{ background: `var(--ui-${t.tone}-bg)`, color: `var(--ui-${t.tone}-ink)` }}><t.icon className="size-4" /></span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-strong">{t.label}</span>
                    <span className="block text-xs text-muted">{t.desc}</span>
                  </span>
                  {on && <span className="text-[10px] font-semibold tracking-wide uppercase" style={{ color: `var(--ui-${t.tone}-ink)` }}>On</span>}
                </button>
              );
            })}
            <label className="mt-1 flex items-center gap-2 px-2.5 py-2 text-muted">
              <Volume2 className="size-4" />
              <input type="range" min={0} max={1} step={0.01} value={volume} aria-label="Volume" onChange={(e) => { const v = Number(e.target.value); setVolume(v); engine.current?.setVolume(v); }} className="flex-1 accent-[var(--ui-accent)]" />
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
