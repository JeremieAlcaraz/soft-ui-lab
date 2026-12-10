import { useMemo, useState } from 'react';
import {
  AddToCalendar, CalendarView, CommentThread, EventCard, HandDrawnArrow, HandDrawnCircle, HandDrawnUnderline, LocalGraph, ShareButton,
  type EventItem, type GraphLinkInput, type GraphNodeInput, type ThreadComment,
} from '@soft-ui-lab/ui';
import { Section } from '../section';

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

const graphNodes: GraphNodeInput[] = [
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
const graphLinks: GraphLinkInput[] = [
  { source: 'p', target: 'a1' }, { source: 'p', target: 'a2' }, { source: 'p', target: 't1' }, { source: 'p', target: 't2' }, { source: 'p', target: 't3' }, { source: 'p', target: 't4' },
  { source: 'a1', target: 't1' }, { source: 't1', target: 'r3' }, { source: 't2', target: 'r1' }, { source: 't2', target: 'r2' }, { source: 'a2', target: 't3' },
  { source: 'a1', target: 's1' }, { source: 'a2', target: 's2' }, { source: 't4', target: 'a1' },
];

/** Demo events placed around today, so the calendar is never empty. */
function useDemoEvents(): EventItem[] {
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

export function CommunitySections() {
  const [thread, setThread] = useState(startThread);
  const [picked, setPicked] = useState<EventItem | null>(null);
  const events = useDemoEvents();
  const next = events.filter((e) => new Date(e.start) > new Date()).slice(0, 2);
  const past = events.find((e) => e.id === 'past')!;
  const focus = picked ?? next[0];
  return (
    <>
      <Section id="comment-thread" title="Comment thread" install="comment-thread" intro="Nested replies on pastel cards with a hard tinted shadow. Like, reply inline, fold a branch. The sparkle button drafts a reply: canned here, plug any AI in.">
        <div className="mx-auto max-w-2xl">
          <CommentThread comments={thread} onCommentsChange={setThread} suggest={async () => { await new Promise((r) => setTimeout(r, 500)); return drafts[Math.floor(Math.random() * drafts.length)]; }} />
        </div>
      </Section>

      <Section id="local-graph" title="Local graph" install="local-graph" intro="The neighbourhood of one project: drag nodes, hover to light up links, click to select, toggle kinds in the legend, pan and zoom. A small built-in force layout, no graph library.">
        <LocalGraph nodes={graphNodes} links={graphLinks} />
      </Section>

      <Section id="events" title="Events and calendar" install="events-kit" intro="Event cards, a month and list calendar with category filters, add-to-calendar (Google or .ics) and share. Plus hand-drawn marks that sketch themselves in.">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {next.map((e) => <EventCard key={e.id} event={e} onOpen={setPicked} />)}
            <EventCard event={past} past />
          </div>
          <CalendarView events={events} onSelect={setPicked} />
          <div className="flex flex-col items-start gap-4 rounded-ui-2xl border border-line bg-surface p-6 shadow-ui sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-muted uppercase">Selected</p>
              <p className="relative inline-block font-display text-xl text-strong">
                {focus.title}
                <HandDrawnUnderline className="absolute -bottom-2 left-0 h-3 w-full text-accent" />
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="relative hidden px-2 text-sm text-muted sm:inline">
                save it
                <HandDrawnCircle className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] text-accent" />
              </span>
              <HandDrawnArrow className="hidden h-6 w-12 text-accent sm:block" />
              <AddToCalendar event={focus} />
              <ShareButton url={`https://ui.jeremiealcaraz.com/#events`} title={focus.title} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
