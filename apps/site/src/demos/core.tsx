import { useEffect, useState } from 'react';
import { Command } from 'lucide-react';
import { CommandPalette, GlassCard, MarginNotes, PawEnvelope, ReaderModal, ReactionCounts, ReactionPill, SoftSwitch, type ReactionCount } from '@soft-ui-lab/ui';
import { chapters, commands, messages, notes } from './data';

export function ReactionDemo() {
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

export function ReaderDemo() {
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

export function PaletteDemo() {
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

export const MarginNotesDemo = () => <MarginNotes className="w-full" defaultNotes={notes} author="You">{article}</MarginNotes>;
export const SwitchDemo = () => (
  <div className="w-full max-w-sm space-y-3">
    <SoftSwitch label="Gentle focus" description="Mute everything but the current task." defaultChecked />
    <SoftSwitch label="Evening reminders" description="A soft nudge at 9 pm." />
    <SoftSwitch label="Weekly digest" description="Coming soon." disabled />
  </div>
);
export const GlassCardDemo = () => (
  <GlassCard className="max-w-sm" eyebrow="Definition" title="Wabi-sabi" tone="green">
    Finding beauty in imperfection and impermanence. In interfaces: honest materials, quiet details, nothing forced.
  </GlassCard>
);
export const PawDemo = () => <div className="flex min-h-[460px] items-center justify-center"><PawEnvelope messages={messages} /></div>;
