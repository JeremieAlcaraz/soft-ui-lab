import { useRef, useState } from 'react';
import { Leaf, MousePointer2, PartyPopper } from 'lucide-react';
import {
  BeforeAfterSlider, BreathingCircle, ConfettiButton, GlassDialog, GratitudeSky, HoldButton, Hourglass, KintsugiCard, MagneticButton, MoodSlider,
  MoonPhaseCard, PodcastMiniPlayer, PomodoroPetals, ReadingProgressBar, SentimentPoll, SkeletonCard, SoftAccordion, SoftBadge, SpotlightReveal,
  TeaTimer, TiltCard, TooltipTerm, TypewriterText, TypingIndicator, VerticalStepper, WaveDivider, WorryShredder, type GratitudeStar,
} from '@soft-ui-lab/ui';

/** A small generated landscape: line art, or painted with the semantic tones. */
export function Scene({ painted }: { painted?: boolean }) {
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

export const MagneticDemo = () => <MagneticButton><MousePointer2 className="size-4" /> Come closer</MagneticButton>;
export const ConfettiDemo = () => <ConfettiButton><PartyPopper className="size-4" /> Celebrate</ConfettiButton>;
export const HoldDemo = () => (
  <div className="flex flex-col items-center gap-3">
    <HoldButton doneLabel="Sent, on purpose.">Hold to send</HoldButton>
    <p className="text-xs text-muted">Press and hold, or hold Space.</p>
  </div>
);
export const TiltDemo = () => (
  <TiltCard className="w-56">
    <div className="h-28" style={{ background: 'linear-gradient(135deg, var(--ui-violet-bg), var(--ui-accent-soft))' }} />
    <div className="p-5"><p className="font-display text-lg text-strong">Depth</p><p className="mt-1 text-xs text-muted">Move the pointer over the card.</p></div>
  </TiltCard>
);
export const SpotlightDemo = () => <SpotlightReveal className="h-56 w-full max-w-lg" hint="Move here to reveal the view"><Scene painted /></SpotlightReveal>;
export const TypewriterDemo = () => <p className="text-lg text-body">Small things, made <TypewriterText texts={['slowly.', 'with care.', 'to last.']} /></p>;
export const WaveDemo = () => <div className="flex w-full flex-col gap-3"><WaveDivider /><WaveDivider tone="teal" flip /></div>;

export const SkeletonDemo = () => <SkeletonCard className="w-full max-w-xs" />;
export const TypingDemo = () => <TypingIndicator />;
export function HourglassDemo() {
  const [busy, setBusy] = useState<number | null>(null);
  const run = () => {
    const start = performance.now();
    const step = () => { const p = Math.min(100, ((performance.now() - start) / 3000) * 100); setBusy(p); if (p < 100) requestAnimationFrame(step); else setTimeout(() => setBusy(null), 700); };
    requestAnimationFrame(step);
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <Hourglass value={busy ?? 0} />
      <button type="button" disabled={busy !== null} onClick={run} className="cursor-pointer rounded-ui-pill border border-line-strong bg-surface px-4 py-1.5 text-xs font-medium text-strong transition hover:bg-hover disabled:opacity-50">{busy === null ? 'Start a slow task' : 'Take a deep breath…'}</button>
    </div>
  );
}
export const PollDemo = () => <SentimentPoll className="w-full max-w-sm" />;
export const MoodDemo = () => <MoodSlider className="w-full max-w-md" />;
export function ReadingBarDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="w-full max-w-lg overflow-hidden rounded-ui-xl border border-line bg-surface shadow-ui">
      <ReadingProgressBar container={box} position="static" />
      <div ref={box} className="h-56 overflow-y-auto p-6 text-sm leading-relaxed text-body">
        {Array.from({ length: 8 }, (_, i) => <p key={i} className="mb-4">Scroll this column: the bar above fills as you read. On a real page, drop the container prop and it follows the whole document. Paragraph {i + 1} of 8.</p>)}
      </div>
    </div>
  );
}

export const BeforeAfterDemo = () => <BeforeAfterSlider before={<Scene />} after={<Scene painted />} beforeLabel="Sketch" afterLabel="Painted" className="max-w-2xl" />;
export function StepperDemo() {
  const [step, setStep] = useState(1);
  return (
    <VerticalStepper className="w-full max-w-sm" current={step} onStepClick={setStep} steps={[
      { title: 'Sketch', description: 'Paper first, ideas second.' },
      { title: 'Tokens', description: 'Colours, radii and type, once.' },
      { title: 'Components', description: 'Small pieces that share them.' },
    ]} />
  );
}
export const SoftBadgeDemo = () => (
  <div className="flex flex-wrap justify-center gap-2">
    <SoftBadge tone="green" dot pulse>Online</SoftBadge>
    <SoftBadge tone="blue">Draft</SoftBadge>
    <SoftBadge tone="orange" dot>Review</SoftBadge>
    <SoftBadge tone="violet">New</SoftBadge>
  </div>
);
export const TooltipDemo = () => <p className="max-w-xs text-center text-sm text-body">A gentle interface respects your <TooltipTerm term="attention">The limited focus you bring to a screen; good design spends it carefully.</TooltipTerm>.</p>;
export const AccordionDemo = () => (
  <SoftAccordion className="w-full max-w-lg" defaultOpen={['a']} items={[
    { id: 'a', title: 'Why tokens?', content: 'So a theme is one file, and every component follows it.' },
    { id: 'b', title: 'Can I copy one component?', content: 'Yes: each one installs on its own with the shadcn CLI.' },
    { id: 'c', title: 'Does it respect reduced motion?', content: 'Yes. Motion gets calmer or stops when the system asks for it.' },
  ]} />
);
export function GlassDialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer rounded-ui-pill bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-ui">Open the dialog</button>
      <GlassDialog open={open} onClose={() => setOpen(false)} title="A quiet pause" footer={<button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-ui-pill bg-strong px-4 py-2 text-sm font-medium text-canvas">Back to it</button>}>
        Frosted glass over two drifting colour blobs. Escape or a click outside closes it.
      </GlassDialog>
    </>
  );
}
export const PodcastDemo = () => <PodcastMiniPlayer className="w-full max-w-md" kicker="Episode 12" title="The art of doing nothing, guilt-free" cover={<span className="block size-full" style={{ background: 'linear-gradient(135deg, var(--ui-violet-edge), var(--ui-accent))' }} />} />;

const firstStars: GratitudeStar[] = [
  { id: 'tea', text: 'Warm tea on a cold morning' },
  { id: 'call', text: 'A long call with an old friend' },
  { id: 'sun', text: 'Ten minutes of sun on the balcony' },
];
export const BreathingDemo = () => <BreathingCircle />;
export const PomodoroDemo = () => <div className="flex flex-col items-center gap-2"><PomodoroPetals speed={60} /><p className="text-xs text-muted">Running 60× faster for the demo.</p></div>;
export function GratitudeDemo() {
  const [stars, setStars] = useState(firstStars);
  return <GratitudeSky className="w-full" stars={stars} onAdd={(text) => setStars((s) => [...s, { id: `${Date.now()}`, text }])} />;
}
export const ShredderDemo = () => <WorryShredder />;
export const KintsugiDemo = () => (
  <KintsugiCard>
    <Leaf className="mb-3 size-7 text-accent" aria-hidden />
    <p className="font-display text-base text-strong">There is a crack in everything.</p>
    <p className="mt-1 text-xs text-muted">That is where the gold goes.</p>
  </KintsugiCard>
);
export const TeaDemo = () => <div className="flex flex-col items-center gap-2 pt-6"><TeaTimer speed={10} /><p className="text-xs text-muted">Running 10× faster for the demo.</p></div>;
export const MoonDemo = () => <MoonPhaseCard className="w-full max-w-md" />;
