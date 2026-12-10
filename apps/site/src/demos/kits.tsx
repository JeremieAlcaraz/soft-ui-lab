import { useState, type ReactNode } from 'react';
import { Leaf, MousePointer2, PartyPopper } from 'lucide-react';
import {
  BeforeAfterSlider, BreathingCircle, ConfettiButton, GlassDialog, GratitudeSky, HoldButton, Hourglass, KintsugiCard, MagneticButton, MoodSlider,
  MoonPhaseCard, PodcastMiniPlayer, PomodoroPetals, ReadingProgressBar, SentimentPoll, SkeletonCard, SoftAccordion, SoftBadge, SpotlightReveal,
  TeaTimer, TiltCard, TooltipTerm, TypewriterText, TypingIndicator, VerticalStepper, WaveDivider, WorryShredder, type GratitudeStar,
} from '@soft-ui-lab/ui';
import { Section } from '../section';

function Tile({ name, children, wide, className }: { name: string; children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <figure className={`flex flex-col rounded-ui-xl bg-surface/60 p-5 ring-1 ring-line ${wide ? 'sm:col-span-2' : ''}`}>
      <figcaption className="mb-4 font-mono text-[11px] text-muted">{name}</figcaption>
      <div className={`flex flex-1 items-center justify-center ${className ?? ''}`}>{children}</div>
    </figure>
  );
}
const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-4 sm:grid-cols-2">{children}</div>;

/** A small generated landscape: line art, or painted with the semantic tones. */
function Scene({ painted }: { painted?: boolean }) {
  const f = (tone: string) => (painted ? `var(--ui-${tone})` : 'var(--ui-surface)');
  const s = painted ? 'none' : 'var(--ui-line-strong)';
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
      <rect width="320" height="180" fill={painted ? 'var(--ui-blue-bg)' : 'var(--ui-surface-2)'} />
      <circle cx="250" cy="48" r="22" fill={f('orange-edge')} stroke={s} strokeWidth="1.5" />
      <path d="M0 120 L70 60 L120 100 L170 50 L250 120 L320 80 V180 H0Z" fill={f('violet-bg')} stroke={s} strokeWidth="1.5" />
      <path d="M0 140 Q80 110 160 135 T320 125 V180 H0Z" fill={f('green-edge')} stroke={s} strokeWidth="1.5" />
      <path d="M0 160 Q90 145 170 160 T320 158 V180 H0Z" fill={f('teal-bg')} stroke={s} strokeWidth="1.5" />
      <g stroke={painted ? 'var(--ui-green-ink)' : 'var(--ui-line-strong)'} strokeWidth="1.5" fill={f('green-bg')}>
        <path d="M60 140 l10 -30 l10 30z" /><path d="M85 142 l8 -24 l8 24z" /><path d="M230 134 l12 -34 l12 34z" />
      </g>
    </svg>
  );
}

function MotionKit() {
  return (
    <Grid>
      <Tile name="MagneticButton" className="py-6"><MagneticButton><MousePointer2 className="size-4" /> Come closer</MagneticButton></Tile>
      <Tile name="ConfettiButton" className="py-6"><ConfettiButton><PartyPopper className="size-4" /> Celebrate</ConfettiButton></Tile>
      <Tile name="TiltCard">
        <TiltCard className="w-56">
          <div className="h-28" style={{ background: 'linear-gradient(135deg, var(--ui-violet-bg), var(--ui-accent-soft))' }} />
          <div className="p-5"><p className="font-display text-lg text-strong">Depth</p><p className="mt-1 text-xs text-muted">Move the pointer over the card.</p></div>
        </TiltCard>
      </Tile>
      <Tile name="SpotlightReveal">
        <SpotlightReveal className="h-44 w-full" hint="Move here to reveal the view"><Scene painted /></SpotlightReveal>
      </Tile>
      <Tile name="TypewriterText" wide className="py-4">
        <p className="text-lg text-body">Small things, made <TypewriterText texts={['slowly.', 'with care.', 'to last.']} /></p>
      </Tile>
      <Tile name="WaveDivider" wide className="flex-col items-stretch gap-3">
        <WaveDivider />
        <WaveDivider tone="teal" flip />
      </Tile>
    </Grid>
  );
}

function FeedbackKit() {
  const [busy, setBusy] = useState<number | null>(null);
  const run = () => {
    const start = performance.now();
    const step = () => { const p = Math.min(100, ((performance.now() - start) / 3000) * 100); setBusy(p); if (p < 100) requestAnimationFrame(step); else setTimeout(() => setBusy(null), 700); };
    requestAnimationFrame(step);
  };
  return (
    <Grid>
      <Tile name="SkeletonCard"><SkeletonCard className="w-full max-w-xs" /></Tile>
      <Tile name="HoldButton" className="flex-col gap-3 py-6">
        <HoldButton doneLabel="Sent, on purpose.">Hold to send</HoldButton>
        <p className="text-xs text-muted">Press and hold (or hold Space).</p>
      </Tile>
      <Tile name="Hourglass" className="flex-col gap-4">
        <Hourglass value={busy ?? 0} />
        <button type="button" disabled={busy !== null} onClick={run} className="cursor-pointer rounded-ui-pill border border-line-strong bg-surface px-4 py-1.5 text-xs font-medium text-strong transition hover:bg-hover disabled:opacity-50">{busy === null ? 'Start a slow task' : 'Take a deep breath…'}</button>
      </Tile>
      <Tile name="TypingIndicator"><TypingIndicator /></Tile>
      <Tile name="SentimentPoll"><SentimentPoll className="w-full" /></Tile>
      <Tile name="MoodSlider"><MoodSlider className="w-full" /></Tile>
      <Tile name="ReadingProgressBar" wide className="flex-col items-stretch">
        <p className="mb-2 text-xs text-muted">The bar at the very top of this page follows your reading.</p>
        <ReadingProgressBar position="static" />
      </Tile>
    </Grid>
  );
}

function ContentKit() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  return (
    <Grid>
      <Tile name="BeforeAfterSlider" wide><BeforeAfterSlider before={<Scene />} after={<Scene painted />} beforeLabel="Sketch" afterLabel="Painted" className="max-w-2xl" /></Tile>
      <Tile name="VerticalStepper" className="justify-start">
        <VerticalStepper current={step} onStepClick={setStep} steps={[
          { title: 'Sketch', description: 'Paper first, ideas second.' },
          { title: 'Tokens', description: 'Colours, radii and type, once.' },
          { title: 'Components', description: 'Small pieces that share them.' },
        ]} />
      </Tile>
      <Tile name="SoftBadge · TooltipTerm" className="flex-col gap-5">
        <div className="flex flex-wrap justify-center gap-2">
          <SoftBadge tone="green" dot pulse>Online</SoftBadge>
          <SoftBadge tone="blue">Draft</SoftBadge>
          <SoftBadge tone="orange" dot>Review</SoftBadge>
          <SoftBadge tone="violet">New</SoftBadge>
        </div>
        <p className="max-w-xs text-center text-sm text-body">A gentle interface respects your <TooltipTerm term="attention">The limited focus you bring to a screen; good design spends it carefully.</TooltipTerm>.</p>
      </Tile>
      <Tile name="SoftAccordion" className="items-start">
        <SoftAccordion className="w-full" defaultOpen={['a']} items={[
          { id: 'a', title: 'Why tokens?', content: 'So a theme is one file, and every component follows it.' },
          { id: 'b', title: 'Can I copy one component?', content: 'Yes: each one installs on its own with the shadcn CLI.' },
          { id: 'c', title: 'Does it respect reduced motion?', content: 'Yes. Motion gets calmer or stops when the system asks for it.' },
        ]} />
      </Tile>
      <Tile name="GlassDialog" className="py-6">
        <button type="button" onClick={() => setOpen(true)} className="cursor-pointer rounded-ui-pill bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-ui">Open the dialog</button>
        <GlassDialog open={open} onClose={() => setOpen(false)} title="A quiet pause" footer={<button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-ui-pill bg-strong px-4 py-2 text-sm font-medium text-canvas">Back to it</button>}>
          Frosted glass over two drifting colour blobs. Escape or a click outside closes it.
        </GlassDialog>
      </Tile>
      <Tile name="PodcastMiniPlayer" wide>
        <PodcastMiniPlayer className="w-full max-w-md" kicker="Episode 12" title="The art of doing nothing, guilt-free" cover={<span className="block size-full" style={{ background: 'linear-gradient(135deg, var(--ui-violet-edge), var(--ui-accent))' }} />} />
      </Tile>
    </Grid>
  );
}

const firstStars: GratitudeStar[] = [
  { id: 'tea', text: 'Warm tea on a cold morning' },
  { id: 'call', text: 'A long call with an old friend' },
  { id: 'sun', text: 'Ten minutes of sun on the balcony' },
];

function WellbeingKit() {
  const [stars, setStars] = useState(firstStars);
  return (
    <Grid>
      <Tile name="BreathingCircle" className="py-4"><BreathingCircle /></Tile>
      <Tile name="PomodoroPetals (60× speed here)" className="py-4"><PomodoroPetals speed={60} /></Tile>
      <Tile name="GratitudeSky" wide className="items-stretch">
        <GratitudeSky className="w-full" stars={stars} onAdd={(text) => setStars((s) => [...s, { id: `${Date.now()}`, text }])} />
      </Tile>
      <Tile name="WorryShredder"><WorryShredder /></Tile>
      <Tile name="KintsugiCard">
        <KintsugiCard>
          <Leaf className="mb-3 size-7 text-accent" aria-hidden />
          <p className="font-display text-base text-strong">There is a crack in everything.</p>
          <p className="mt-1 text-xs text-muted">That is where the gold goes.</p>
        </KintsugiCard>
      </Tile>
      <Tile name="TeaTimer (10× speed here)" className="py-6"><TeaTimer speed={10} /></Tile>
      <Tile name="MoonPhaseCard"><MoonPhaseCard className="w-full" /></Tile>
    </Grid>
  );
}

export function KitSections() {
  return (
    <>
      <ReadingProgressBar />
      <Section id="motion-kit" title="Motion" install="motion-kit" intro="Buttons that lean toward the pointer, a tilting card, confetti, a frosted reveal, a typewriter and drifting waves. All of it calms down under reduced motion.">
        <MotionKit />
      </Section>
      <Section id="feedback-kit" title="Feedback" install="feedback-kit" intro="Soft skeletons, hold-to-confirm, an hourglass progress, a typing indicator, a one-tap poll, a mood slider that changes colour and a reading bar.">
        <FeedbackKit />
      </Section>
      <Section id="content-kit" title="Content" install="content-kit" intro="Before and after, steps, badges, definitions, an accordion, a glass dialog and a mini player (silent here; give it an audio src).">
        <ContentKit />
      </Section>
      <Section id="wellbeing-kit" title="Wellbeing" install="wellbeing-kit" intro="Small calm tools: guided breathing, a pomodoro that blooms, a sky of small joys, a worry shredder, a kintsugi card, a tea timer and tonight's real moon phase.">
        <WellbeingKit />
      </Section>
    </>
  );
}
