import { useRef, useState } from 'react';
import { ArrowDownUp, BookOpen, Clock, Coffee, Filter, Heart, Users } from 'lucide-react';
import {
  AmbiencePlayer, AvatarWithHeart, BentoGrid, BentoItem, Callout, CatChat, CircularProgress, FilterChips, HeartBurst, HeartScroll, LevelHeart,
  NotificationInbox, NotificationModal, Pill, PopDropdown, Quote, Rating, SortList, StatGrid, Timeline, Toast, useToast, type Notice,
} from '@soft-ui-lab/ui';
import { Section } from '../section';

const startNotices: Notice[] = [
  { id: '1', title: 'A kind word 💌', message: 'Someone thought of you today.', more: 'Whoever it was, they hope your tea is still warm.', time: 'Just now', icon: 'heart', action: 'modal' },
  { id: '2', title: 'Tiny break ✨', message: 'Your effort is paying off.', more: 'Take a deep breath, smile, and keep going.', actionLabel: 'Smile back', time: '1 h ago', icon: 'sparkles', action: 'expand' },
  { id: '3', title: 'Slow moment ☁️', message: 'Take a minute to breathe.', more: 'Sometimes ten seconds with your eyes closed is enough.', actionLabel: 'Breathe', time: '2 h ago', icon: 'coffee', action: 'expand' },
  { id: '4', title: 'New favourite 🌟', message: 'A reader loved your last post.', time: '3 h ago', icon: 'star', read: true },
];

function NotificationsDemo() {
  const [notices, setNotices] = useState(startNotices);
  const [modal, setModal] = useState<Notice | null>(null);
  const toast = useToast();
  return (
    <div className="flex min-h-[460px] flex-col items-center gap-4 pt-4">
      <NotificationInbox notices={notices} onNoticesChange={setNotices} onOpenNotice={setModal} onAction={(n) => toast.show(`“${n.actionLabel}” sent ✨`)} />
      <button type="button" onClick={() => setNotices(startNotices)} className="cursor-pointer text-xs text-muted underline-offset-2 hover:underline">Reset the inbox</button>
      <NotificationModal notice={modal} onClose={() => setModal(null)} />
      <Toast message={toast.message} />
    </div>
  );
}

const groups = [
  { id: 'category', title: 'Category', options: ['Notebooks', 'Stickers', 'Prints', 'Tea'] },
  { id: 'mood', title: 'Mood', options: ['Calm', 'Playful', 'Cosy'] },
];
const sorts = [
  { value: 'new', label: 'Newest first' },
  { value: 'popular', label: 'Most loved' },
  { value: 'price', label: 'Price, low to high' },
] as const;

function FiltersDemo() {
  const [filters, setFilters] = useState<Record<string, string[]>>({ category: ['Stickers'] });
  const [sort, setSort] = useState<(typeof sorts)[number]['value']>('new');
  const count = Object.values(filters).flat().length;
  return (
    <div className="flex min-h-[340px] flex-wrap items-start justify-center gap-4 pt-2">
      <PopDropdown label={count ? `Filters · ${count}` : 'Filters'} icon={<Filter className="size-4" />} tone="orange" active={count > 0}>
        <FilterChips groups={groups} value={filters} onChange={setFilters} tone="orange" />
      </PopDropdown>
      <PopDropdown label="Sort" icon={<ArrowDownUp className="size-4" />} tone="violet">
        <SortList options={[...sorts]} value={sort} onChange={setSort} tone="violet" />
      </PopDropdown>
    </div>
  );
}

function LevelsDemo() {
  const [level, setLevel] = useState(12);
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap items-end justify-center gap-10">
        <AvatarWithHeart level={level} avatar="🐰" size="lg" />
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-end gap-2">{[3, 15, 30, 50, 70, 90].map((l) => <LevelHeart key={l} level={l} size="md" />)}</div>
          <LevelHeart level={level} variant="pill" size="sm" />
        </div>
      </div>
      <label className="flex w-full max-w-xs items-center gap-3 text-sm text-muted">
        Level
        <input type="range" min={1} max={99} value={level} onChange={(e) => setLevel(Number(e.target.value))} className="flex-1 accent-[var(--ui-accent)]" aria-label="Level" />
        <span className="w-6 text-right font-mono text-ink">{level}</span>
      </label>
    </div>
  );
}

function HeartScrollDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
      <div ref={box} className="h-64 overflow-y-auto rounded-ui-xl border border-line bg-surface p-6 text-sm leading-relaxed text-body shadow-ui">
        {Array.from({ length: 8 }, (_, i) => (
          <p key={i} className="mb-4">Scroll this little column. The heart on the right fills as you read, with two waves drifting at different speeds. On a real page, drop the container prop and it follows the whole document. Paragraph {i + 1} of 8.</p>
        ))}
      </div>
      <div className="flex justify-center"><HeartScroll container={box} position="static" label="Read" /></div>
    </div>
  );
}

function AtomsDemo() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <Callout kind="info" title="Good to know">Tones come from the semantic trios, so callouts follow the theme.</Callout>
        <Callout kind="tip" title="Tip">Keep one idea per callout.</Callout>
        <Callout kind="warning">Autosave is paused while you are offline.</Callout>
        <Callout kind="danger">This removes the draft for good.</Callout>
      </div>
      <StatGrid stats={[
        { label: 'Readers', value: '2,480', icon: Users, tone: 'blue' },
        { label: 'Hearts', value: '312', icon: Heart, tone: 'red' },
        { label: 'Reading time', value: '6 min', icon: Clock, tone: 'green' },
        { label: 'Chapters', value: '12', icon: BookOpen, tone: 'violet' },
      ]} />
      <BentoGrid>
        <BentoItem tone="violet" className="col-span-2 row-span-2">
          <Pill tone="violet">Bento</Pill>
          <p className="font-display text-2xl">Small blocks, one rhythm.</p>
        </BentoItem>
        <BentoItem className="items-center justify-center"><CircularProgress value={72} label="Progress" /></BentoItem>
        <BentoItem tone="orange"><Coffee className="size-5" /><span className="text-sm font-semibold">Coffee break</span></BentoItem>
        <BentoItem className="col-span-2"><Rating value={4} /><span className="text-sm text-muted">“Calm and clear.” 4 out of 5</span></BentoItem>
      </BentoGrid>
      <div className="grid gap-8 sm:grid-cols-2">
        <Timeline items={[
          { time: 'Monday', title: 'Sketch', description: 'Paper first, ideas second.' },
          { time: 'Wednesday', title: 'Build', description: 'Tokens, then components.' },
          { time: 'Friday', title: 'Share', description: 'A small demo is worth a long doc.' },
        ]} />
        <div className="flex flex-col justify-center gap-4">
          <Quote cite="A tidy desk">Make the gentle thing the default, and people will keep it.</Quote>
          <div className="flex flex-wrap gap-2"><Pill tone="green">Calm</Pill><Pill tone="blue">Clear</Pill><Pill tone="orange">Warm</Pill><Pill>Neutral</Pill></div>
        </div>
      </div>
    </div>
  );
}

export function MoreSections() {
  const [likes] = useState(41);
  return (
    <>
      <Section id="heart-burst" title="Heart burst" install="heart-burst" intro="A like button: the heart pops, sparks ring out and small hearts float away. Spark colours come from the accent and the semantic inks.">
        <div className="flex min-h-[200px] items-center justify-center gap-4"><HeartBurst count={likes} /><HeartBurst defaultLiked label="Love" /></div>
      </Section>

      <Section id="heart-scroll" title="Heart scroll" install="heart-scroll" intro="Reading progress as a heart that fills with a gently waving liquid.">
        <HeartScrollDemo />
      </Section>

      <Section id="level-heart" title="Level heart" install="level-heart" intro="A chubby level badge whose colour follows the tier, and an avatar with a slowly turning halo. Drag the slider to level up.">
        <LevelsDemo />
      </Section>

      <Section id="notifications" title="Notifications" install="notifications" intro="The mail button wiggles while there is unread mail. Notes expand in place or open a dialog; actions confirm with a toast.">
        <NotificationsDemo />
      </Section>

      <Section id="filters" title="Pop filters" install="filter-pills" intro="Playful pills with a hard tinted shadow. Hover to open; selected chips sink into their shadow.">
        <FiltersDemo />
      </Section>

      <Section id="cat-chat" title="Cat chat" install="cat-chat" intro="A cat whose eyes follow your cursor. Stop moving: it grooms, then dozes. Click it to chat; replies are pluggable (canned and offline here).">
        <div className="flex min-h-[520px] items-end justify-center"><CatChat position="static" /></div>
      </Section>

      <Section id="ambience" title="Ambience player" install="ambience-player" intro="Rain, birds or a fireplace, generated live with the Web Audio API: no audio files, nothing to license.">
        <div className="flex min-h-[320px] items-start justify-center pt-2"><AmbiencePlayer /></div>
      </Section>

      <Section id="document-atoms" title="Document atoms" install="doc-atoms" intro="Callouts, pills, stats, bento, progress ring, timeline, quote and rating, for calm long-form pages.">
        <AtomsDemo />
      </Section>
    </>
  );
}
