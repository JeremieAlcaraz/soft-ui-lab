import type { ComponentType } from 'react';
import { FloatingToc } from '@soft-ui-lab/ui';
import { Tokens } from '../demos/tokens';
import { GlassCardDemo, MarginNotesDemo, PaletteDemo, PawDemo, ReactionDemo, ReaderDemo, SwitchDemo } from '../demos/core';
import {
  AmbienceDemo, BentoDemo, CalloutDemo, CatDemo, CircularDemo, FiltersDemo, HeartBurstDemo, HeartScrollDemo, LevelsDemo, NotificationsDemo, PillDemo,
  QuoteDemo, RatingDemo, StatsDemo, TimelineDemo,
} from '../demos/more';
import {
  AccordionDemo, BeforeAfterDemo, BreathingDemo, ConfettiDemo, GlassDialogDemo, GratitudeDemo, HoldDemo, HourglassDemo, KintsugiDemo, MagneticDemo, MoodDemo,
  MoonDemo, PodcastDemo, PollDemo, PomodoroDemo, ReadingBarDemo, ShredderDemo, SkeletonDemo, SoftBadgeDemo, SpotlightDemo, StepperDemo, TeaDemo, TiltDemo,
  TooltipDemo, TypewriterDemo, TypingDemo, WaveDemo,
} from '../demos/kits';
import { CalendarDemo, CommentsDemo, EventActionsDemo, EventCardsDemo, GraphDemo, HandDrawnDemo } from '../demos/community';
import type { Register } from './routes';

export type Prop = [name: string, type: string, description: string];
export interface Tab {
  name: string;
  /** shadcn registry item. */
  install?: string;
  demo: ComponentType;
  code: string;
  props?: Prop[];
  register?: Register;
  /** Stage height hint: compact stages shrink to their content. */
  tall?: boolean;
  /** Has a calm and an expressive variant, driven by the global switch. */
  dual?: boolean;
}

function TocDemo() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-[1fr_auto]">
      <article id="toc-demo" className="space-y-3 rounded-ui-xl border border-line bg-surface p-6 text-sm leading-relaxed text-body shadow-ui">
        {['Why calm', 'Tokens first', 'Motion with care', 'Shipping small'].map((h) => (
          <section key={h}><h2 id={`toc-${h.toLowerCase().replace(/\s+/g, '-')}`} className="mb-1 font-display text-lg text-strong">{h}</h2><p>A short paragraph so the dock has something to list. On a real page the dock floats at the edge and follows your reading.</p></section>
        ))}
      </article>
      <FloatingToc contentSelector="#toc-demo" levels={[2]} position="static" showSearch={false} expandMode="pinned" />
    </div>
  );
}

const tone = (t: string) => `'neutral' | 'teal' | 'indigo' | 'blue' | 'violet' | 'orange' | 'green' | 'red'${t}`;

export const catalog: Record<string, Tab[]> = {
  tokens: [{ name: 'Tokens', demo: Tokens, code: `@import '@soft-ui-lab/tokens/tokens.css';
@import '@soft-ui-lab/tokens/theme.css'; /* Tailwind v4 bridge */

<html data-theme="light | dark | soft">

/* Utilities */
bg-surface  bg-surface-2  text-ink  text-muted  border-line
bg-accent  text-on-accent  bg-accent-soft  text-accent-ink
rounded-ui-xl  shadow-ui  shadow-ui-pop  font-display

/* Semantic trios */
var(--ui-green-bg)  var(--ui-green-edge)  var(--ui-green-ink)`, props: [['data-theme', "'light' | 'dark' | 'soft'", 'Set on <html>; every token follows.'], ['--ui-accent', 'colour', 'The single accent of a theme.'], ['--ui-{tone}-{bg|edge|ink}', 'colour', 'Eight semantic trios for status and categories.']] }],

  buttons: [
    { name: 'MagneticButton', install: 'motion-kit', demo: MagneticDemo, code: `<MagneticButton strength={0.3}>
  <MousePointer2 className="size-4" /> Come closer
</MagneticButton>`, props: [['strength', 'number', 'How far it follows the pointer, 0 to 1. Default 0.3.'], ['…button props', 'ButtonHTMLAttributes', 'Passed to the button.']] },
    { name: 'ConfettiButton', install: 'motion-kit', register: 'expressive', demo: ConfettiDemo, code: `<ConfettiButton count={22} onClick={save}>
  <PartyPopper className="size-4" /> Celebrate
</ConfettiButton>`, props: [['count', 'number', 'Pieces per burst.'], ['onClick', '() => void', 'Runs before the burst.']] },
    { name: 'HoldButton', install: 'feedback-kit', demo: HoldDemo, code: `<HoldButton duration={1600} onConfirm={send} doneLabel="Sent, on purpose.">
  Hold to send
</HoldButton>`, props: [['duration', 'number', 'Hold time in ms.'], ['onConfirm', '() => void', 'Called once the hold completes.'], ['doneLabel', 'ReactNode', 'Shown after confirming.']] },
  ],
  switch: [{ name: 'SoftSwitch', install: 'soft-switch', demo: SwitchDemo, code: `<SoftSwitch
  label="Gentle focus"
  description="Mute everything but the current task."
  checked={focus}
  onCheckedChange={setFocus}
/>`, props: [['label', 'ReactNode', 'Accessible name.'], ['description', 'ReactNode', 'Hint under the label.'], ['checked / defaultChecked', 'boolean', 'Controlled or not.'], ['onCheckedChange', '(v: boolean) => void', ''], ['disabled', 'boolean', '']] }],
  reactions: [
    { name: 'ReactionPill', install: 'reaction-pill', demo: ReactionDemo, code: `<ReactionPill onReact={(emoji) => bump(emoji)} />
<ReactionCounts items={counts} onToggle={bump} />`, props: [['onReact', '(emoji: string) => void', 'Called with the picked emoji.'], ['reactions', 'string[]', 'Defaults to DEFAULT_REACTIONS.'], ['items', 'ReactionCount[]', 'Counters, with your own marked mine.']] },
    { name: 'HeartBurst', install: 'heart-burst', demo: HeartBurstDemo, code: `<HeartBurst count={41} liked={liked} onLikedChange={setLiked} />`, props: [['liked / defaultLiked', 'boolean', ''], ['onLikedChange', '(v: boolean) => void', ''], ['count', 'number', 'Shown next to the heart.'], ['label', 'string', 'Accessible name. Default “Like”.']] },
  ],
  filters: [{ name: 'PopDropdown, FilterChips, SortList', dual: true, install: 'filter-pills', demo: FiltersDemo, tall: true, code: `<PopDropdown label="Filters · 1" icon={<Filter />} tone="orange" active>
  <FilterChips groups={groups} value={filters} onChange={setFilters} tone="orange" />
</PopDropdown>
<PopDropdown label="Sort" icon={<ArrowDownUp />} tone="violet">
  <SortList options={sorts} value={sort} onChange={setSort} tone="violet" />
</PopDropdown>`, props: [['tone', tone(''), 'Colour of the pill and its shadow.'], ['groups', 'FilterGroup[]', 'Titled groups of options.'], ['value / onChange', 'Record<string, string[]>', 'Selected chips per group.']] }],
  'mood-slider': [{ name: 'MoodSlider', install: 'feedback-kit', demo: MoodDemo, code: `<MoodSlider
  labels={['Calm', 'Lively']}
  messages={['Calm first.', 'Right in balance.', 'A bit of pep!']}
  from="blue" to="orange"
  onChange={setMood}
/>`, props: [['value / defaultValue', 'number', '0 to 100.'], ['from / to', tone(''), 'The two tones mixed with color-mix.'], ['labels', '[string, string]', 'Ends of the scale.'], ['messages', '[string, string, string]', 'Low, middle, high.']] }],
  'sentiment-poll': [{ name: 'SentimentPoll', install: 'feedback-kit', demo: PollDemo, code: `<SentimentPoll question="A quick feeling?" onChange={(id) => track(id)} />`, props: [['options', 'PollOption[]', 'Id, label, icon and tone. Defaults to three faces.'], ['value / onChange', 'string', ''], ['thanks', 'string', 'Shown after a choice.']] }],

  notifications: [{ name: 'NotificationInbox, NotificationModal, Toast', install: 'notifications', demo: NotificationsDemo, tall: true, code: `const toast = useToast();

<NotificationInbox
  notices={notices}
  onNoticesChange={setNotices}
  onOpenNotice={setModal}
  onAction={(n) => toast.show(\`“\${n.actionLabel}” sent\`)}
/>
<NotificationModal notice={modal} onClose={() => setModal(null)} />
<Toast message={toast.message} />`, props: [['notices', 'Notice[]', 'Title, message, time, read, icon, action: expand | modal.'], ['onNoticesChange', '(n: Notice[]) => void', 'Read and dismiss update the list.'], ['onAction', '(n: Notice) => void', 'The inline action button.']] }],
  skeleton: [{ name: 'Skeleton, SkeletonCard', install: 'feedback-kit', demo: SkeletonDemo, code: `<SkeletonCard lines={3} avatar media />
<Skeleton className="h-3 w-1/3" />`, props: [['lines', 'number', 'Text lines in the card.'], ['avatar / media', 'boolean', 'Show the round avatar and the media block.'], ['label', 'string', 'Announced while loading.']] }],
  'typing-indicator': [{ name: 'TypingIndicator', install: 'feedback-kit', demo: TypingDemo, code: `<TypingIndicator label="Thinking…" />`, props: [['label', 'string', 'Text next to the dots; also the status message.']] }],
  badges: [
    { name: 'SoftBadge', install: 'content-kit', demo: SoftBadgeDemo, code: `<SoftBadge tone="green" dot pulse>Online</SoftBadge>
<SoftBadge tone="blue">Draft</SoftBadge>`, props: [['tone', tone(''), ''], ['dot', 'boolean', 'A small status dot.'], ['pulse', 'boolean', 'The dot breathes.']] },
    { name: 'Pill', install: 'doc-atoms', demo: PillDemo, code: `<Pill tone="green">Calm</Pill>`, props: [['tone', tone(''), 'Uppercase label in a semantic trio.']] },
  ],
  progress: [
    { name: 'CircularProgress', install: 'doc-atoms', demo: CircularDemo, code: `<CircularProgress value={72} label="Progress" />`, props: [['value', 'number', '0 to 100.'], ['size / stroke', 'number', 'In pixels.'], ['tone', tone(''), 'Defaults to the accent.']] },
    { name: 'Hourglass', dual: true, install: 'feedback-kit', demo: HourglassDemo, code: `<Hourglass value={progress} label="Uploading" />`, props: [['value', 'number', '0 to 100; the sand follows it.'], ['size', 'number', 'Height in pixels.']] },
    { name: 'LevelHeart, AvatarWithHeart', dual: true, install: 'level-heart', demo: LevelsDemo, code: `<LevelHeart level={12} size="md" />
<LevelHeart level={12} variant="pill" />
<AvatarWithHeart level={12} avatar={<img src={me.avatar} alt="" />} />`, props: [['level', 'number', 'The tier is picked from it.'], ['tiers', 'LevelTier[]', 'Defaults to DEFAULT_TIERS.'], ['variant', "'inside' | 'pill'", '']] },
  ],

  'command-palette': [{ name: 'CommandPalette', install: 'command-palette', demo: PaletteDemo, code: `<CommandPalette
  open={open}
  onOpenChange={setOpen}
  items={[{ id: '1', title: 'Linen notebook', kind: 'shop', tone: 'orange' }]}
  onSelect={(item) => go(item)}
/>`, props: [['items', 'CommandItem[]', 'Title, description, kind, tone, icon, meta, keywords.'], ['onSelect', '(item) => void', ''], ['limit', 'number', 'Results shown.'], ['emptyText', '(q) => ReactNode', '']] }],
  dialogs: [
    { name: 'GlassDialog', install: 'content-kit', demo: GlassDialogDemo, code: `<GlassDialog open={open} onClose={() => setOpen(false)} title="A quiet pause" footer={<Button />}>
  Frosted glass over two drifting colour blobs.
</GlassDialog>`, props: [['open / onClose', 'boolean / () => void', 'Escape and the backdrop close it.'], ['title', 'ReactNode', 'Labels the dialog.'], ['footer', 'ReactNode', 'Actions, aligned right.']] },
    { name: 'ReaderModal', install: 'reader-modal', demo: ReaderDemo, code: `<ReaderModal
  open={open}
  onOpenChange={setOpen}
  title="The Quiet Hour"
  chapters={[{ id: 'a', title: 'First', pages: ['…', '…'] }]}
/>`, props: [['chapters', 'ReaderChapter[]', 'Each with pages of text.'], ['defaultPaper / defaultSize', 'ReaderPaper / ReaderSize', 'Initial paper tone and type size.'], ['end', 'ReactNode', 'Shown after the last page.']] },
  ],
  tooltip: [{ name: 'TooltipTerm', install: 'content-kit', demo: TooltipDemo, code: `A gentle interface respects your <TooltipTerm term="attention">
  The limited focus you bring to a screen.
</TooltipTerm>.`, props: [['term', 'ReactNode', 'The underlined word.'], ['children', 'ReactNode', 'The definition.']] }],

  'reading-progress': [
    { name: 'FloatingToc', install: 'floating-toc', demo: TocDemo, code: `<FloatingToc contentSelector="article" levels={[2, 3]} position="middle-right" />`, props: [['contentSelector', 'string', 'Where to scan headings.'], ['position', "TocPosition | 'static'", 'Fixed corner, or inline.'], ['expandMode', "'hover' | 'click' | 'pinned'", '']] },
    { name: 'HeartScroll', install: 'heart-scroll', register: 'expressive', demo: HeartScrollDemo, code: `<HeartScroll />                       {/* follows the page */}
<HeartScroll container={ref} position="static" />`, props: [['container', 'RefObject<HTMLElement>', 'Scrollable element; the window when omitted.'], ['position', "'fixed' | 'static'", ''], ['label', 'string', '']] },
    { name: 'ReadingProgressBar', install: 'feedback-kit', demo: ReadingBarDemo, code: `<ReadingProgressBar />                 {/* fixed at the top */}
<ReadingProgressBar container={ref} position="static" />`, props: [['container', 'RefObject<HTMLElement>', ''], ['position', "'fixed' | 'static'", '']] },
  ],
  'margin-notes': [{ name: 'MarginNotes', install: 'margin-notes', demo: MarginNotesDemo, tall: true, code: `<MarginNotes defaultNotes={notes} onCreate={save} author="You">
  <article>…</article>
</MarginNotes>`, props: [['notes / defaultNotes', 'MarginNote[]', 'Anchored by exact text, prefix and suffix.'], ['onCreate', '(note) => void', 'Called with each new note.'], ['author', 'string', 'Name on new notes.']] }],
  callout: [{ name: 'Callout', install: 'doc-atoms', demo: CalloutDemo, code: `<Callout kind="tip" title="Tip">Keep one idea per callout.</Callout>`, props: [['kind', "'info' | 'tip' | 'warning' | 'danger'", ''], ['title', 'ReactNode', '']] }],
  accordion: [{ name: 'SoftAccordion', install: 'content-kit', demo: AccordionDemo, code: `<SoftAccordion
  defaultOpen={['a']}
  items={[{ id: 'a', title: 'Why tokens?', content: 'So a theme is one file.' }]}
/>`, props: [['items', 'AccordionItem[]', 'Id, title, content.'], ['multiple', 'boolean', 'Allow several open rows.'], ['defaultOpen', 'string[]', '']] }],
  steps: [
    { name: 'VerticalStepper', install: 'content-kit', demo: StepperDemo, code: `<VerticalStepper current={1} onStepClick={setStep} steps={[
  { title: 'Sketch', description: 'Paper first.' },
  { title: 'Tokens' },
]} />`, props: [['steps', 'Step[]', 'Title and description.'], ['current', 'number', 'Earlier steps are ticked.'], ['onStepClick', '(i) => void', 'Makes the numbers buttons.']] },
    { name: 'Timeline', install: 'doc-atoms', demo: TimelineDemo, code: `<Timeline items={[{ time: 'Monday', title: 'Sketch', description: 'Paper first.' }]} />`, props: [['items', 'TimelineEntry[]', 'Time, title, description.']] },
  ],
  'quote-rating': [
    { name: 'Quote', install: 'doc-atoms', demo: QuoteDemo, code: `<Quote cite="A tidy desk">Make the gentle thing the default.</Quote>`, props: [['cite', 'ReactNode', 'Source line.']] },
    { name: 'Rating', install: 'doc-atoms', demo: RatingDemo, code: `<Rating value={4} max={5} />`, props: [['value', 'number', ''], ['max', 'number', 'Default 5.']] },
  ],
  cards: [
    { name: 'GlassCard', install: 'glass-card', demo: GlassCardDemo, code: `<GlassCard eyebrow="Definition" title="Wabi-sabi" tone="green">
  Finding beauty in imperfection.
</GlassCard>`, props: [['eyebrow / title', 'ReactNode', ''], ['tone', tone(''), 'Colour of the glow.']] },
    { name: 'TiltCard', install: 'motion-kit', demo: TiltDemo, code: `<TiltCard max={10}>…</TiltCard>`, props: [['max', 'number', 'Maximum tilt in degrees.']] },
    { name: 'SpotlightReveal', install: 'motion-kit', demo: SpotlightDemo, code: `<SpotlightReveal hint="Move here to reveal the view">
  <img src="/view.jpg" alt="The valley at dawn" />
</SpotlightReveal>`, props: [['hint', 'ReactNode', 'Text on the frosted cover.'], ['radius', 'number', 'Size of the clear circle.']] },
  ],
  'before-after': [{ name: 'BeforeAfterSlider', install: 'content-kit', demo: BeforeAfterDemo, code: `<BeforeAfterSlider
  before={<img src="/sketch.png" alt="" />}
  after={<img src="/final.png" alt="" />}
  beforeLabel="Sketch" afterLabel="Painted"
/>`, props: [['before / after', 'ReactNode', 'Two layers of the same size.'], ['beforeLabel / afterLabel', 'string', ''], ['initial', 'number', 'Split position, 0 to 100.']] }],
  typewriter: [{ name: 'TypewriterText', install: 'motion-kit', demo: TypewriterDemo, code: `Small things, made <TypewriterText texts={['slowly.', 'with care.', 'to last.']} />`, props: [['texts', 'string[]', 'Phrases in turn.'], ['speed / pause', 'number', 'Ms per letter, ms before erasing.'], ['loop', 'boolean', '']] }],
  'wave-divider': [{ name: 'WaveDivider', install: 'motion-kit', demo: WaveDemo, code: `<WaveDivider tone="accent" />
<WaveDivider tone="teal" flip animated={false} />`, props: [['tone', `'accent' | ${tone('')}`, ''], ['animated', 'boolean', 'Slow sideways drift.'], ['flip / height', 'boolean / number', '']] }],
  'podcast-player': [{ name: 'PodcastMiniPlayer', dual: true, install: 'content-kit', demo: PodcastDemo, code: `<PodcastMiniPlayer kicker="Episode 12" title="The art of doing nothing" src="/ep12.mp3" />`, props: [['src', 'string', 'Audio URL. Without it, a silent demo.'], ['title / kicker', 'string', ''], ['cover', 'ReactNode', '']] }],

  'stats-bento': [
    { name: 'StatGrid', install: 'doc-atoms', demo: StatsDemo, code: `<StatGrid stats={[{ label: 'Readers', value: '2,480', icon: Users, tone: 'blue' }]} />`, props: [['stats', 'Stat[]', 'Label, value, icon, tone.']] },
    { name: 'BentoGrid', dual: true, install: 'doc-atoms', demo: BentoDemo, code: `<BentoGrid>
  <BentoItem tone="violet" className="col-span-2 row-span-2">…</BentoItem>
  <BentoItem>…</BentoItem>
</BentoGrid>`, props: [['BentoItem tone', tone(''), 'Optional tint.']] },
  ],
  'local-graph': [{ name: 'LocalGraph', install: 'local-graph', demo: GraphDemo, code: `<LocalGraph
  nodes={[{ id: 'p', label: 'Soft UI Lab', kind: 'project' }, { id: 't', label: 'Tokens', kind: 'task', progress: 1 }]}
  links={[{ source: 'p', target: 't' }]}
  onSelect={(id) => open(id)}
/>`, props: [['nodes', 'GraphNodeInput[]', 'Kinds: project, area, task, resource, seed.'], ['links', 'GraphLinkInput[]', ''], ['selected / onSelect', 'string | null', ''], ['height', 'number', '']] }],
  calendar: [
    { name: 'CalendarView', install: 'events-kit', demo: CalendarDemo, code: `<CalendarView events={events} onSelect={(e) => open(e)} locale="en-GB" />`, props: [['events', 'EventItem[]', 'Title, start, end, location, category, tone.'], ['weekStart', '0 | 1', 'Sunday or Monday.'], ['locale', 'string', '']] },
    { name: 'EventCard', dual: true, install: 'events-kit', demo: EventCardsDemo, code: `<EventCard event={event} onOpen={open} />
<EventCard event={past} past />`, props: [['event', 'EventItem', ''], ['past', 'boolean', 'Shows the replay line.'], ['onOpen', '(e) => void', 'Makes the whole card clickable.']] },
    { name: 'AddToCalendar, ShareButton', install: 'events-kit', demo: EventActionsDemo, code: `<AddToCalendar event={event} />
<ShareButton url={location.href} title={event.title} />`, props: [['event', 'EventItem', 'Google Calendar link or an .ics download.'], ['url / title', 'string', 'Native share sheet, else copy.']] },
    { name: 'Hand-drawn marks', install: 'events-kit', demo: HandDrawnDemo, code: `<HandDrawnUnderline className="h-3 w-full text-accent" />
<HandDrawnArrow className="h-8 w-16" />
<HandDrawnCircle />`, props: [['className', 'string', 'Size and colour (currentColor).']] },
  ],
  'comment-thread': [{ name: 'CommentThread', dual: true, install: 'comment-thread', demo: CommentsDemo, tall: true, code: `<CommentThread
  comments={comments}
  onCommentsChange={setComments}
  me="You"
  suggest={async (c) => draftReply(c.content)}
/>`, props: [['comments', 'ThreadComment[]', 'Nested replies.'], ['suggest', '(c) => Promise<string>', 'Optional reply drafter, e.g. an AI call.'], ['tilt', 'boolean', 'Sticky-note tilt on top-level cards.']] }],

  'cat-chat': [{ name: 'CatAvatar, CatChat', install: 'cat-chat', demo: CatDemo, tall: true, code: `<CatChat name="Mochi" reply={async (text) => ask(text)} />`, props: [['reply', '(text) => string | Promise<string>', 'Plug any model; canned and offline by default.'], ['position', "'fixed' | 'static'", ''], ['name / greeting', 'string', '']] }],
  'paw-envelope': [{ name: 'PawEnvelope', install: 'paw-envelope', demo: PawDemo, tall: true, code: `<PawEnvelope messages={[{ id: '1', sender: 'Mittens', subject: 'Emergency!', preview: '…', time: '10:42', unread: true }]} />`, props: [['messages', 'EnvelopeMessage[]', ''], ['open / onOpenChange', 'boolean', 'Controlled or not.'], ['title', 'ReactNode', 'Inbox heading.']] }],
  ambience: [{ name: 'AmbiencePlayer', install: 'ambience-player', demo: AmbienceDemo, code: `<AmbiencePlayer label="Ambience" />`, props: [['label', 'string', 'Button text.']] }],
  breathing: [{ name: 'BreathingCircle', install: 'wellbeing-kit', demo: BreathingDemo, code: `<BreathingCircle pattern={{ inhale: 4, hold: 7, exhale: 8 }} />`, props: [['pattern', 'BreathPattern', 'Seconds for inhale, hold, exhale, rest.'], ['size', 'number', '']] }],
  pomodoro: [{ name: 'PomodoroPetals', install: 'wellbeing-kit', demo: PomodoroDemo, code: `<PomodoroPetals minutes={25} petals={12} onDone={ring} />`, props: [['minutes / petals', 'number', ''], ['onDone', '() => void', ''], ['speed', 'number', 'Speeds the clock up, for demos.']] }],
  'gratitude-sky': [{ name: 'GratitudeSky', dual: true, install: 'wellbeing-kit', demo: GratitudeDemo, code: `<GratitudeSky stars={stars} onAdd={(text) => add(text)} />`, props: [['stars', 'GratitudeStar[]', 'Id and text; positions are stable per id.'], ['onAdd', '(text) => void', '']] }],
  'worry-shredder': [{ name: 'WorryShredder', install: 'wellbeing-kit', demo: ShredderDemo, code: `<WorryShredder doneText="Gone. Take a breath." />`, props: [['placeholder / doneText', 'string', 'Nothing typed is stored.']] }],
  kintsugi: [{ name: 'KintsugiCard', install: 'wellbeing-kit', demo: KintsugiDemo, code: `<KintsugiCard caption={['Something broke…', 'Mended, and more beautiful.']}>
  <p>There is a crack in everything.</p>
</KintsugiCard>`, props: [['caption', '[string, string]', 'Before and after mending.']] }],
  'tea-timer': [{ name: 'TeaTimer', install: 'wellbeing-kit', demo: TeaDemo, code: `<TeaTimer teas={[{ id: 'green', label: 'Green', seconds: 120 }]} />`, props: [['teas', 'TeaKind[]', 'Defaults to green, black and herbal.']] }],
  'moon-phase': [{ name: 'MoonPhaseCard', dual: true, install: 'wellbeing-kit', demo: MoonDemo, code: `<MoonPhaseCard date={new Date()} notes={{ 'Full moon': 'A good night for a walk.' }} />
moonPhase(new Date()) // { age, illumination, name }`, props: [['date', 'Date', 'Defaults to now.'], ['notes', 'Partial<Record<MoonPhaseName, string>>', 'A line per phase.']] }],
};
