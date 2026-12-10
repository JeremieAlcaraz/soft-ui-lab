import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Download, LayoutList, Link2, MapPin, PlayCircle, Share2 } from 'lucide-react';
import { cn } from '../lib/cn';
import { useRegister, type Register } from '../lib/register';

export type EventTone = 'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red';
export interface EventItem {
  id: string;
  title: string;
  /** ISO date-time, local time. */
  start: string;
  end?: string;
  location?: string;
  category?: string;
  tone?: EventTone;
  description?: string;
  /** Anything to show as the cover (an image, an illustration). A tinted pattern is drawn when omitted. */
  cover?: ReactNode;
  url?: string;
}

const trio = (t: EventTone) => ({ background: `var(--ui-${t}-bg)`, borderColor: `var(--ui-${t}-edge)`, color: `var(--ui-${t}-ink)` });
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmtDay = (d: Date, locale?: string) => d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtTime = (d: Date, locale?: string) => d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

/* ------------------------------------------------------------------ */
/* Hand-drawn marks                                                    */

const draw = (reduce: boolean | null, delay = 0) => (reduce ? {} : { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true }, transition: { duration: 0.9, delay, ease: 'easeInOut' as const } });

/** A loose arrow, drawn in when it scrolls into view. */
export function HandDrawnArrow({ className }: { className?: string }) {
  const r = useReducedMotion();
  return (
    <svg viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <motion.path d="M8 30 Q40 6 88 24" {...draw(r)} />
      <motion.path d="M76 13 L89 24 L75 34" {...draw(r, 0.7)} />
    </svg>
  );
}
/** A wobbly underline. */
export function HandDrawnUnderline({ className }: { className?: string }) {
  const r = useReducedMotion();
  return <svg viewBox="0 0 200 20" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className={className} aria-hidden><motion.path d="M4 14 Q60 4 110 12 T196 9" {...draw(r)} /></svg>;
}
/** A sketchy circle around something. */
export function HandDrawnCircle({ className }: { className?: string }) {
  const r = useReducedMotion();
  return <svg viewBox="0 0 120 60" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={className} aria-hidden><motion.path d="M70 6 C30 2 4 16 6 32 C8 50 50 58 86 52 C112 47 120 30 108 18 C98 8 74 4 52 8" {...draw(r)} /></svg>;
}

/* ------------------------------------------------------------------ */
/* Calendar helpers                                                    */

/** The 42 days (6 weeks) shown for a month, starting on Monday by default. */
export function monthGrid(year: number, month: number, weekStart: 0 | 1 = 1): Date[] {
  const first = new Date(year, month, 1);
  const shift = (first.getDay() - weekStart + 7) % 7;
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - shift + i));
}

const icsDate = (d: Date) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}00Z`;
const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const endOf = (e: EventItem) => (e.end ? new Date(e.end) : new Date(new Date(e.start).getTime() + 3600_000));

/** An iCalendar (.ics) file for one event. */
export function toICS(e: EventItem, prodId = '-//soft-ui-lab//events//EN'): string {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:${prodId}`, 'BEGIN:VEVENT',
    `UID:${e.id}@soft-ui-lab`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(new Date(e.start))}`, `DTEND:${icsDate(endOf(e))}`,
    `SUMMARY:${icsText(e.title)}`,
    ...(e.location ? [`LOCATION:${icsText(e.location)}`] : []),
    ...(e.description ? [`DESCRIPTION:${icsText(e.description)}`] : []),
    ...(e.url ? [`URL:${e.url}`] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

/** A Google Calendar "add event" link. */
export function googleCalendarUrl(e: EventItem): string {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${icsDate(new Date(e.start))}/${icsDate(endOf(e))}` });
  if (e.location) p.set('location', e.location);
  if (e.description) p.set('details', e.description);
  return `https://calendar.google.com/calendar/render?${p}`;
}

/* ------------------------------------------------------------------ */
/* Event card                                                          */

function Cover({ e, calm }: { e: EventItem; calm: boolean }) {
  const t = e.tone ?? 'violet';
  if (e.cover) return <>{e.cover}</>;
  return (
    <div aria-hidden className="size-full" style={{ background: calm ? 'linear-gradient(135deg, var(--ui-surface-2), var(--ui-accent-soft))' : `linear-gradient(135deg, var(--ui-${t}-bg), var(--ui-${t}-edge))` }}>
      <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" className="size-full opacity-70" style={{ color: calm ? 'var(--ui-accent-ink)' : `var(--ui-${t}-ink)` }}>
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
          <circle cx="160" cy="28" r="14" /><path d="M0 92 Q50 62 100 86 T200 78" /><path d="M0 106 Q60 84 120 100 T200 96" />
        </g>
        <g fill="currentColor" opacity="0.35"><circle cx="30" cy="30" r="2" /><circle cx="60" cy="18" r="1.5" /><circle cx="110" cy="34" r="2" /></g>
      </svg>
    </div>
  );
}

export interface EventCardProps { event: EventItem; past?: boolean; onOpen?: (e: EventItem) => void; locale?: string; replayLabel?: string; /** Calm: accent cover, no lift. Expressive: tinted by tone. */ register?: Register; className?: string }

/** An event card with a cover, date, place and a springy hover. Past events show a replay line. */
export function EventCard({ event: e, past, onOpen, locale, replayLabel = 'Watch the replay', register, className }: EventCardProps) {
  const reduce = useReducedMotion();
  const calm = useRegister(register) === 'calm';
  const d = new Date(e.start);
  const t = e.tone ?? 'violet';
  const ink = calm ? 'var(--ui-accent-ink)' : `var(--ui-${t}-ink)`;
  return (
    <motion.article whileHover={reduce ? undefined : calm ? { y: -2 } : { y: -5, scale: 1.015 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className={cn('group relative flex h-full flex-col overflow-hidden rounded-ui-2xl border border-line bg-surface transition-shadow', past ? 'shadow-ui' : 'shadow-ui hover:shadow-ui-pop', className)}>
      <div className={cn('relative overflow-hidden', past ? 'aspect-[16/9] opacity-80 grayscale-[30%]' : 'aspect-[4/3]')}>
        <div className={cn('size-full transition-transform duration-700', !calm && 'group-hover:scale-110')}><Cover e={e} calm={calm} /></div>
        {e.category && !past && <span className="absolute top-3 left-3 rounded-ui-pill border bg-surface px-3 py-1 text-[11px] font-bold" style={{ color: ink, borderColor: calm ? 'var(--ui-line-strong)' : `var(--ui-${t}-edge)` }}>{e.category}</span>}
        <span className="absolute right-3 bottom-3 flex flex-col items-center rounded-ui-xl bg-surface px-3 py-1.5 shadow-ui">
          <span className="text-[10px] font-bold uppercase" style={{ color: ink }}>{d.toLocaleDateString(locale, { month: 'short' })}</span>
          <span className="font-display text-xl leading-none text-strong">{d.getDate()}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase" style={{ color: ink }}><Clock className="size-3.5" aria-hidden /> {fmtDay(d, locale)} · {fmtTime(d, locale)}</p>
        <h3 className="mb-2 line-clamp-2 font-display text-lg leading-tight text-strong">
          {onOpen ? <button type="button" onClick={() => onOpen(e)} className="cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:rounded-ui-2xl after:focus-visible:ring-2 after:focus-visible:ring-accent">{e.title}</button> : e.title}
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {e.location && <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted"><MapPin className="size-4 shrink-0" aria-hidden /><span className="truncate">{e.location}</span></span>}
          {past
            ? <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-accent-ink"><PlayCircle className="size-4" aria-hidden /> {replayLabel}</span>
            : <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-hover text-muted transition group-hover:bg-accent group-hover:text-on-accent"><ArrowRight className="size-4" /></span>}
        </div>
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar view                                                       */

export interface CalendarViewProps {
  events: EventItem[];
  /** Month shown first; the current month when omitted. */
  initialMonth?: Date;
  today?: Date;
  locale?: string;
  weekStart?: 0 | 1;
  onSelect?: (e: EventItem) => void;
  allLabel?: string;
  className?: string;
}

/** A month grid or a list of events, with category filters and month navigation. */
export function CalendarView({ events, initialMonth, today = new Date(), locale, weekStart = 1, onSelect, allLabel = 'All', className }: CalendarViewProps) {
  const [month, setMonth] = useState(() => { const d = initialMonth ?? today; return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [view, setView] = useState<'month' | 'list'>('month');
  const [filter, setFilter] = useState<string | null>(null);
  const [dir, setDir] = useState(0);
  const reduce = useReducedMotion();
  const cats = useMemo(() => [...new Set(events.map((e) => e.category).filter(Boolean))] as string[], [events]);
  const shown = useMemo(() => events.filter((e) => !filter || e.category === filter).sort((a, b) => a.start.localeCompare(b.start)), [events, filter]);
  const cells = monthGrid(month.getFullYear(), month.getMonth(), weekStart);
  const weekdays = cells.slice(0, 7).map((d) => d.toLocaleDateString(locale, { weekday: 'short' }));
  const go = (n: number) => { setDir(n); setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1)); };
  const inMonth = shown.filter((e) => { const d = new Date(e.start); return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth(); });
  const title = month.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

  return (
    <div className={cn('rounded-ui-2xl border border-line bg-surface p-4 shadow-ui sm:p-6', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous month" onClick={() => go(-1)} className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"><ChevronLeft className="size-4" /></button>
          <h3 aria-live="polite" className="min-w-40 text-center font-display text-xl text-strong capitalize">{title}</h3>
          <button type="button" aria-label="Next month" onClick={() => go(1)} className="grid size-8 cursor-pointer place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"><ChevronRight className="size-4" /></button>
          <button type="button" onClick={() => { setDir(0); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); }} className="ml-1 cursor-pointer rounded-ui-pill border border-line px-3 py-1 text-xs font-medium text-body transition hover:bg-hover">Today</button>
        </div>
        <div role="radiogroup" aria-label="View" className="flex rounded-ui-lg bg-surface-2 p-1">
          {([['month', 'Month', CalendarDays], ['list', 'List', LayoutList]] as const).map(([v, l, I]) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)} className={cn('flex cursor-pointer items-center gap-1.5 rounded-ui px-3 py-1.5 text-xs font-medium transition', view === v ? 'bg-surface text-strong shadow-ui' : 'text-muted hover:text-ink')}><I className="size-3.5" /> {l}</button>
          ))}
        </div>
      </div>

      {cats.length > 1 && (
        <div role="radiogroup" aria-label="Category" className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {[null, ...cats].map((c) => (
            <button key={c ?? 'all'} type="button" role="radio" aria-checked={filter === c} onClick={() => setFilter(c)} className={cn('shrink-0 cursor-pointer rounded-ui-pill border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition', filter === c ? 'border-strong bg-strong text-canvas' : 'border-line bg-surface text-body hover:bg-hover')}>{c ?? allLabel}</button>
          ))}
        </div>
      )}

      {view === 'month' ? (
        <div className="overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div key={month.toISOString()} custom={dir} initial={reduce ? { opacity: 0 } : { x: dir * 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: dir * -40, opacity: 0 }} transition={{ duration: 0.25 }}>
              <div className="grid grid-cols-7 gap-1">
                {weekdays.map((w, i) => <div key={i} aria-hidden className="pb-1 text-center text-[10px] font-bold tracking-wider text-faint uppercase">{w}</div>)}
                {cells.map((d) => {
                  const out = d.getMonth() !== month.getMonth();
                  const evs = shown.filter((e) => sameDay(new Date(e.start), d));
                  const isToday = sameDay(d, today);
                  return (
                    <div key={d.toISOString()} role="group" aria-label={`${d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}${evs.length ? `, ${evs.length} event${evs.length > 1 ? 's' : ''}` : ''}`} className={cn('flex min-h-20 flex-col gap-1 rounded-ui-lg p-1.5', out ? 'opacity-35' : 'bg-surface-2/60')}>
                      <span className={cn('grid size-6 place-items-center self-end rounded-full text-[11px] font-semibold', isToday ? 'bg-accent text-on-accent' : 'text-muted')}>{d.getDate()}</span>
                      {evs.slice(0, 2).map((e) => (
                        <button key={e.id} type="button" onClick={() => onSelect?.(e)} title={e.title} className="cursor-pointer truncate rounded-ui border px-1.5 py-0.5 text-left text-[10px] font-semibold transition hover:brightness-95" style={trio(e.tone ?? 'violet')}>{fmtTime(new Date(e.start), locale)} {e.title}</button>
                      ))}
                      {evs.length > 2 && <span className="px-1 text-[10px] text-muted">+{evs.length - 2} more</span>}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {inMonth.length === 0 && <li className="py-10 text-center text-sm text-muted">Nothing planned this month.</li>}
          {inMonth.map((e) => {
            const d = new Date(e.start);
            return (
              <li key={e.id}>
                <button type="button" onClick={() => onSelect?.(e)} className="flex w-full cursor-pointer items-center gap-4 rounded-ui-lg px-2 py-3 text-left transition hover:bg-hover">
                  <span className="flex w-12 shrink-0 flex-col items-center rounded-ui-lg border py-1" style={trio(e.tone ?? 'violet')}>
                    <span className="text-[10px] font-bold uppercase">{d.toLocaleDateString(locale, { weekday: 'short' })}</span>
                    <span className="font-display text-lg leading-none">{d.getDate()}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-strong">{e.title}</span>
                    <span className="flex items-center gap-3 text-xs text-muted"><span className="flex items-center gap-1"><Clock className="size-3" aria-hidden />{fmtTime(d, locale)}</span>{e.location && <span className="flex items-center gap-1 truncate"><MapPin className="size-3" aria-hidden />{e.location}</span>}</span>
                  </span>
                  {e.category && <span className="hidden shrink-0 rounded-ui-pill border px-2.5 py-0.5 text-[10px] font-bold sm:inline" style={trio(e.tone ?? 'violet')}>{e.category}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add to calendar and share                                           */

/** A small menu: Google Calendar, or download an .ics for Apple Calendar and Outlook. */
export function AddToCalendar({ event, label = 'Add to calendar', className }: { event: EventItem; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('mousedown', close); window.addEventListener('keydown', close);
    return () => { window.removeEventListener('mousedown', close); window.removeEventListener('keydown', close); };
  }, [open]);
  const download = () => {
    const url = URL.createObjectURL(new Blob([toICS(event)], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${event.id}.ics` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setOpen(false);
  };
  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex cursor-pointer items-center gap-2 rounded-ui-pill bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-ui transition hover:shadow-ui-hover"><CalendarPlus className="size-4" /> {label}</button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} className="absolute top-full left-0 z-30 mt-2 w-56 rounded-ui-xl border border-line bg-surface p-1.5 shadow-ui-pop">
            <a role="menuitem" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-ui-lg px-3 py-2 text-sm text-ink transition hover:bg-hover"><CalendarDays className="size-4 text-muted" /> Google Calendar</a>
            <button role="menuitem" type="button" onClick={download} className="flex w-full cursor-pointer items-center gap-2.5 rounded-ui-lg px-3 py-2 text-left text-sm text-ink transition hover:bg-hover"><Download className="size-4 text-muted" /> Apple, Outlook (.ics)</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Shares a link with the system sheet when there is one, else copies it. */
export function ShareButton({ url, title, label = 'Share', className }: { url: string; title?: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) { try { await nav.share({ url, title }); return; } catch { /* closed */ } }
    await navigator.clipboard?.writeText(url);
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" onClick={share} className={cn('inline-flex cursor-pointer items-center gap-2 rounded-ui-pill border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-strong transition hover:bg-hover', className)}>
      {copied ? <Check className="size-4 text-accent-ink" /> : 'share' in navigator ? <Share2 className="size-4" /> : <Link2 className="size-4" />}
      <span aria-live="polite">{copied ? 'Link copied' : label}</span>
    </button>
  );
}
