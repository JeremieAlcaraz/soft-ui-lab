import { useEffect, useState } from 'react';
import { Bot, Check } from 'lucide-react';
import { cn } from '@soft-ui-lab/ui';
import type { Tab } from './catalog';
import type { PageMeta } from './routes';
import { aiPrompt, copyText } from './ai';

/** Copies a ready-to-paste prompt for a coding agent. */
export function CopyForAI({ page, tab, compact, className }: { page: PageMeta; tab: Tab; compact?: boolean; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  useEffect(() => { if (state === 'idle') return; const t = setTimeout(() => setState('idle'), 1800); return () => clearTimeout(t); }, [state]);
  const label = state === 'done' ? 'Copied' : state === 'error' ? 'Copy failed' : 'Copy for AI';
  return (
    <button
      type="button"
      title="Copy a prompt with the source URL, install command, usage and props"
      aria-label={compact ? `Copy ${tab.name} for AI` : undefined}
      onClick={async () => { try { await copyText(aiPrompt(page, tab, window.location.origin)); setState('done'); } catch { setState('error'); } }}
      className={cn('inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-ui-lg border border-line bg-surface px-2.5 text-xs font-medium text-body shadow-ui transition hover:text-ink', className)}
    >
      {state === 'done' ? <Check className="size-3.5 text-accent-ink" aria-hidden /> : <Bot className="size-3.5" aria-hidden />}
      <span aria-live="polite" className={cn(compact && 'sr-only')}>{label}</span>
    </button>
  );
}
