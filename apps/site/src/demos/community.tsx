import { useMemo, useState } from 'react';
import {
  AddToCalendar, CalendarView, CommentThread, EventCard, HandDrawnArrow, HandDrawnCircle, HandDrawnUnderline, LocalGraph, ShareButton,
  type EventItem, type GraphLinkInput, type GraphNodeInput, type ThreadComment,
} from '@soft-ui-lab/ui';

const startThread: ThreadComment[] = [
  {
    id: 'a', author: 'Paper Crane', time: '2 h ago', likes: 24, tone: 'red',
    content: 'I love how calm these colours feel. It reads like candy floss, but tidy. 🍬',
    replies: [
      { id: 'a1', author: 'Night Owl', time: '1 h ago', likes: 5, liked: true, tone: 'blue', content: 'Same! Forums do not have to be grey and sad. 🌈', replies: [
        { id: 'a1a', author: 'Paper Crane', time: '40 min ago', likes: 2, tone: 'red', content: 'Exactly. Soft is a feature.', replies: [] },
      ] },
    ],
  },
  {
    id: 'b', author: 'Moss Garden', time: '3 h ago', likes: 12, tone: 'violet',
    content: 'How do you get that frosted glass effect on the cards? ✨',
    replies: [
      { id: 'b1', author: 'Tiny Lamp', time: '45 min ago', likes: 8, tone: 'green', content: 'A backdrop blur over a translucent surface token. That is the whole trick. 🪄', replies: [] },
    ],
  },
];
const drafts = ['Thank you, this made my day!', 'Love this, tell us more?', 'So true. Saving this one. ✨'];

export const graphNodes: GraphNodeInput[] = [
  { id: 'p', label: 'Soft UI Lab', kind: 'project' },
  { id: 'a1', label: 'Design system', kind: 'area' },
  { id: 'a2', label: 'Writing', kind: 'area' },
  { id: 't1', label: 'Tokens', kind: 'task', progress: 1 },
  { id: 't2', label: 'Gallery', kind: 'task', progress: 0.8 },
  { id: 't3', label: 'Screenshots', kind: 'task', progress: 0.4 },
  { id: 't4', label: 'Registry', kind: 'task', progress: 0.9 },
  { id: 'r1', label: 'Motion docs', kind: 'resource' },
  { id: 'r2', label: 'WCAG notes', kind: 'resource' },
  { id: 'r3', label: 'Colour study', kind: 'resource' },
  { id: 's1', label: 'Sound themes?', kind: 'seed' },
  { id: 's2', label: 'Print styles', kind: 'seed' },
];
export const graphLinks: GraphLinkInput[] = [
  { source: 'p', target: 'a1' }, { source: 'p', target: 'a2' }, { source: 'p', target: 't1' }, { source: 'p', target: 't2' }, { source: 'p', target: 't3' }, { source: 'p', target: 't4' },
  { source: 'a1', target: 't1' }, { source: 't1', target: 'r3' }, { source: 't2', target: 'r1' }, { source: 't2', target: 'r2' }, { source: 'a2', target: 't3' },
  { source: 'a1', target: 's1' }, { source: 'a2', target: 's2' }, { source: 't4', target: 'a1' },
];

/** Demo events placed around today, so the calendar is never empty. */
export function useDemoEvents(): EventItem[] {
  return useMemo(() => {
    const now = new Date();
    const at = (days: number, h: number, m = 0) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, h, m); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(h)}:${p(m)}`; };
    return [
      { id: 'tea', title: 'Slow morning tea club', start: at(2, 9, 30), end: at(2, 11), location: 'The little greenhouse', category: 'Wellbeing', tone: 'green', description: 'Bring a cup; we bring the quiet.' },
      { id: 'zine', title: 'Make a zine in an evening', start: at(5, 18), end: at(5, 21), location: 'Community workshop', category: 'Workshop', tone: 'orange', description: 'Paper, glue, scissors and stories.' },
      { id: 'sketch', title: 'Sketch walk by the river', start: at(9, 14), location: 'Riverside path', category: 'Art', tone: 'violet', description: 'Pencils provided. Pace: very slow.' },
      { id: 'music', title: 'Acoustic sofa session', start: at(12, 20), location: 'Back room', category: 'Music', tone: 'blue' },
      { id: 'web', title: 'Gentle interfaces meetup', start: at(16, 19), location: 'Online', category: 'Tech', tone: 'indigo', description: 'Short talks about calm software.' },
      { id: 'past', title: 'Autumn swap party', start: at(-6, 15), location: 'Old library', category: 'Social', tone: 'red' },
      { id: 'past2', title: 'Breathing basics', start: at(-11, 8), location: 'Online', category: 'Wellbeing', tone: 'teal' },
    ];
  }, []);
}

export function CommentsDemo() {
  const [thread, setThread] = useState(startThread);
  return (
    <div className="w-full max-w-2xl">
      <CommentThread comments={thread} onCommentsChange={setThread} suggest={async () => { await new Promise((r) => setTimeout(r, 500)); return drafts[Math.floor(Math.random() * drafts.length)]; }} />
    </div>
  );
}

export const GraphDemo = () => <LocalGraph className="w-full" nodes={graphNodes} links={graphLinks} />;

export function CalendarDemo() {
  const events = useDemoEvents();
  const [picked, setPicked] = useState<EventItem | null>(null);
  return (
    <div className="w-full space-y-3">
      <CalendarView events={events} onSelect={setPicked} />
      <p className="h-5 text-center text-sm text-muted">{picked && <>Selected: <span className="text-ink">{picked.title}</span></>}</p>
    </div>
  );
}

export function EventCardsDemo() {
  const events = useDemoEvents();
  const next = events.filter((e) => new Date(e.start) > new Date()).slice(0, 2);
  const past = events.find((e) => e.id === 'past')!;
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {next.map((e) => <EventCard key={e.id} event={e} onOpen={() => {}} />)}
      <EventCard event={past} past />
    </div>
  );
}

export function EventActionsDemo() {
  const events = useDemoEvents();
  const focus = events[0];
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <AddToCalendar event={focus} />
      <ShareButton url="https://ui.jeremiealcaraz.com/components/calendar/" title={focus.title} />
    </div>
  );
}

export function HandDrawnDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10 text-accent">
      <span className="relative font-display text-2xl text-strong">Slow morning<HandDrawnUnderline className="absolute -bottom-3 left-0 h-3 w-full text-accent" /></span>
      <HandDrawnArrow className="h-8 w-16" />
      <span className="relative px-3 py-1 text-sm text-body">save it<HandDrawnCircle className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] text-accent" /></span>
    </div>
  );
}
