import type { Tab } from './catalog';
import { pagePath, type PageMeta } from './routes';

/** A prompt to paste into a coding agent so it can bring one component into a project. */
export function aiPrompt(page: PageMeta, tab: Tab, origin: string): string {
  const o = origin.replace(/\/+$/, '');
  const lines = [`Add the Soft UI Lab component “${tab.name}” to this project.`, '', `What it is: ${page.summary}`];
  if (tab.install) {
    lines.push(
      `Source (shadcn registry item, with every file): ${o}/r/${tab.install}.json`,
      `Install: npx shadcn add ${o}/r/${tab.install}.json`,
      'If the project does not use shadcn, read the JSON, create the files it lists and install its dependencies.',
    );
  }
  lines.push('', 'Usage:', '```tsx', tab.code, '```');
  const props = [...(tab.props ?? []), ...(tab.dual ? [['register', "'calm' | 'expressive'", 'Calm (default) uses neutrals and the accent; expressive keeps the tints.']] : [])];
  if (props.length) lines.push('', 'Props:', ...props.map(([n, t, d]) => `- ${n}: ${t}${d ? ` — ${d}` : ''}`));
  lines.push(
    '',
    'Notes:',
    `- Colours, radii, shadows and fonts come from the --ui-* tokens: install them with npx shadcn add ${o}/r/soft-ui-tokens.json, or map them to the project’s own design tokens. Do not hard-code colours.`,
    '- Keep the accessibility attributes and the reduced-motion handling.',
    '- Adapt names, copy and data to the project; there is no runtime dependency on Soft UI Lab.',
    `- Live demo and docs: ${o}${pagePath(page)}`,
  );
  return lines.join('\n');
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
  const area = document.createElement('textarea');
  area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
  document.body.appendChild(area); area.select();
  const ok = document.execCommand('copy'); area.remove();
  if (!ok) throw new Error('copy refused');
}
