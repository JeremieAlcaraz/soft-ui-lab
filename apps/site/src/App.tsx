import { useEffect, useState, type ReactNode } from 'react';
import { Command } from 'lucide-react';
import {
  CommandPalette,
  FloatingToc,
  GlassCard,
  MarginNotes,
  PawEnvelope,
  ReaderModal,
  ReactionCounts,
  ReactionPill,
  SoftSwitch,
  type ReactionCount,
} from '@soft-ui-lab/ui';
import { ThemeSwitcher, useTheme } from './theme';
import { Tokens } from './demos/tokens';
import { chapters, commands, messages, notes } from './demos/data';
import { Section } from './section';
import { MoreSections } from './demos/more';
import { KitSections } from './demos/kits';
import { CommunitySections } from './demos/community';

// Optional gallery sections, included only when the file exists.
const optional = Object.values(import.meta.glob<{ default: () => ReactNode }>('./demos/agents.tsx', { eager: true })).map((m) => m.default);


function ReactionDemo() {
  const [counts, setCounts] = useState<ReactionCount[]>([{ emoji: '❤️', count: 4 }, { emoji: '✨', count: 2, mine: true }]);
  const bump = (emoji: string) => setCounts((list) => {
    const found = list.find((r) => r.emoji === emoji);
    if (!found) return [...list, { emoji, count: 1, mine: true }];
    return list.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine } : r));
  });
  return (
    <div className="mx-auto max-w-md rounded-ui-2xl bg-surface p-5 shadow-ui">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">MR</span>
        <div>
          <p className="text-sm font-semibold text-ink">Mira Rowan</p>
          <p className="text-xs text-muted">2 hours ago</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-body">The part about leaving room for silence in an interface really stayed with me. Saving this one.</p>
      <div className="mt-4 flex items-center gap-2">
        <ReactionPill onReact={bump} />
        <ReactionCounts items={counts} onToggle={bump} />
      </div>
    </div>
  );
}

function ReaderDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex justify-center">
      <button type="button" onClick={() => setOpen(true)} className="flex cursor-pointer items-center gap-2 rounded-ui-xl bg-accent px-5 py-2.5 text-sm font-medium text-on-accent shadow-ui transition hover:shadow-ui-hover">
        Open the reader
      </button>
      <ReaderModal
        open={open}
        onOpenChange={setOpen}
        chapters={chapters}
        title="The Quiet Hour"
        byline="A short story"
        end={<p className="rounded-ui-xl bg-accent-soft p-5 text-center text-sm text-accent-ink" style={{ fontFamily: 'var(--ui-font-sans)' }}>End of the sample. Pass any node here, such as a link to the full text.</p>}
      />
    </div>
  );
}

function PaletteDemo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((v) => !v); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={() => setOpen(true)} className="flex h-10 w-full max-w-sm cursor-pointer items-center gap-2 rounded-ui-xl bg-surface px-3.5 text-sm text-muted shadow-ui transition hover:shadow-ui-hover">
        <Command className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search anything…</span>
        <kbd className="rounded-ui-sm bg-surface-2 px-1.5 font-mono text-[11px]">⌘K</kbd>
      </button>
      <p className="h-4 text-xs text-muted">{picked && <>Selected: <span className="text-ink">{picked}</span></>}</p>
      <CommandPalette open={open} onOpenChange={setOpen} items={commands} onSelect={(it) => setPicked(it.title)} />
    </div>
  );
}

const article = (
  <div className="mx-auto max-w-2xl">
    <h3 className="font-display text-3xl font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">Gentle productivity</h3>
    <p className="mt-5 leading-relaxed text-body">
      In a world obsessed with speed, we forget that deep thinking needs calm. Gentle productivity is not an invitation to idleness, but a case for intention. It is choosing to do less, but with full presence.
    </p>
    <p className="mt-4 leading-relaxed text-body">
      Picture a workspace where every interaction flows. No aggressive notifications, no shouting colours. Just you, your ideas, and an interface that steps aside to make room for the work.
    </p>
    <p className="mt-4 leading-relaxed text-body">
      Select any passage of this text to see a discreet bubble appear. Leave a comment, a passing thought, or a simple trace that you were here.
    </p>
  </div>
);

export function App() {
  const [theme, setTheme] = useTheme();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-ui-lg bg-accent text-on-accent shadow-ui">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden><circle cx="8" cy="8" r="3.2" /><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.3" opacity=".55" /></svg>
            </span>
            <span className="font-display text-[17px] font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">Soft UI Lab</span>
          </a>
          <ThemeSwitcher theme={theme} onChange={setTheme} />
        </div>
      </header>

      <FloatingToc contentSelector="#gallery" levels={[2]} position="middle-right" showSearch={false} scrollOffset={80} />

      <main id="top" className="mx-auto max-w-5xl px-5 pt-16 pb-24">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Components · Tokens · Themes</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.1] font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong sm:text-5xl">
            Small, gentle components that share one design language.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-body">
            Every component below reads the same <code className="font-mono text-[13px] text-ink">--ui-*</code> variables. Switch the theme at the top and the whole page follows: nothing is hard-coded.
          </p>
        </div>

        <div id="gallery" className="mt-16 space-y-20">
          <Section id="tokens" title="Tokens" intro="Surfaces, an ink scale built from a single hue, one accent, eight semantic colour trios, radii, shadows and type. A theme only redefines these.">
            <Tokens />
          </Section>

          <Section id="reaction-pill" title="Reaction pill" install="reaction-pill" intro="Hover or focus the smiley: reactions bloom with a spring. Counters toggle your own reaction.">
            <ReactionDemo />
          </Section>

          <Section id="switch-card" title="Soft switch & glass card" install="soft-switch" intro="An accessible switch with a springy thumb, and a frosted card for definitions or callouts.">
            <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <SoftSwitch label="Gentle focus" description="Mute everything but the current task." defaultChecked />
                <SoftSwitch label="Evening reminders" description="A soft nudge at 9 pm." />
                <SoftSwitch label="Weekly digest" description="Coming soon." disabled />
              </div>
              <GlassCard eyebrow="Definition" title="Wabi-sabi" tone="green">
                Finding beauty in imperfection and impermanence. In interfaces: honest materials, quiet details, nothing forced.
              </GlassCard>
            </div>
          </Section>

          <Section id="command-palette" title="Command palette" install="command-palette" intro="Keyboard first: ⌘K to open, arrows to move, Enter to pick. Kind badges use the semantic colour trios.">
            <PaletteDemo />
          </Section>

          <Section id="paw-envelope" title="Paw envelope" install="paw-envelope" intro="Hover the envelope and a paw waves. Click to squash it open into a little inbox. Its colours are mixed from the accent.">
            <div className="flex min-h-[500px] items-center justify-center"><PawEnvelope messages={messages} /></div>
          </Section>

          <Section id="reader" title="Reader" install="reader-modal" intro="A calm reading modal: chapters, pages, three paper tones mixed from the tokens, type size and serif or sans. Arrow keys turn the pages.">
            <ReaderDemo />
          </Section>

          <Section id="margin-notes" title="Margin notes" install="margin-notes" intro="Select at least three words to leave a note. Highlights are re-anchored with a text quote, so they survive small edits.">
            <MarginNotes defaultNotes={notes} author="You">{article}</MarginNotes>
          </Section>

          <Section id="floating-toc" title="Floating table of contents" install="floating-toc" intro="Look at the right edge of this page: the dock lists these sections, shows your reading progress, and expands on hover into a pinnable menu.">
            <p className="text-center text-sm text-muted">The live instance is the one floating on the right of this page.</p>
          </Section>

          <MoreSections />
          <KitSections />
          <CommunitySections />

          {optional.map((Agents, i) => <Agents key={i} />)}
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-xs text-muted">
          <span>Soft UI Lab · MIT</span>
          <span>React 19 · Tailwind CSS v4 · Motion</span>
        </div>
      </footer>
    </div>
  );
}
