import { describe, expect, it } from 'vitest';
import { filterCommands, type CommandItem } from '../packages/ui/src/components/command-palette';
import { findRange, anchorFromSelection } from '../packages/ui/src/lib/anchoring';
import { scanHeadings } from '../packages/ui/src/components/floating-toc';
import { stepPage } from '../packages/ui/src/components/reader-modal';

const items: CommandItem[] = [
  { id: '1', title: 'Linen notebook', kind: 'shop' },
  { id: '2', title: 'Gentle motion', kind: 'blog', keywords: ['spring'] },
];

describe('filterCommands', () => {
  it('returns the first items for an empty query', () => expect(filterCommands(items, '')).toHaveLength(2));
  it('matches title, kind and keywords, case-insensitively', () => {
    expect(filterCommands(items, 'NOTE').map((i) => i.id)).toEqual(['1']);
    expect(filterCommands(items, 'blog').map((i) => i.id)).toEqual(['2']);
    expect(filterCommands(items, 'spring').map((i) => i.id)).toEqual(['2']);
  });
});

describe('text anchoring', () => {
  it('finds the occurrence whose context matches', () => {
    document.body.innerHTML = '<p id="r">one cat here. <b>one cat</b> there.</p>';
    const root = document.getElementById('r')!;
    const range = findRange(root, { exact: 'one cat', prefix: 'here. ', suffix: ' there' })!;
    expect(range.toString()).toBe('one cat');
    expect(range.startContainer.parentElement!.tagName).toBe('B');
  });
  it('round-trips a selection', () => {
    document.body.innerHTML = '<p id="r">alpha beta gamma delta</p>';
    const root = document.getElementById('r')!;
    const text = root.firstChild!;
    const range = document.createRange();
    range.setStart(text, 6); range.setEnd(text, 16);
    const sel = window.getSelection()!; sel.removeAllRanges(); sel.addRange(range);
    const anchor = anchorFromSelection(sel, root)!;
    expect(anchor).toEqual({ exact: 'beta gamma', prefix: 'alpha ', suffix: ' delta' });
    expect(findRange(root, anchor)!.toString()).toBe('beta gamma');
  });
});

describe('scanHeadings', () => {
  it('lists headings with relative depth and stable ids', () => {
    document.body.innerHTML = '<article><h2>Intro</h2><h3>Detail</h3><h2 data-toc-ignore>x</h2><h2 id="keep">Next</h2></article>';
    const toc = scanHeadings(document.querySelector('article')!);
    expect(toc.map((t) => [t.text, t.depth])).toEqual([['Intro', 0], ['Detail', 1], ['Next', 0]]);
    expect(toc[2].id).toBe('keep');
    expect(document.getElementById(toc[0].id)?.textContent).toBe('Intro');
  });
});

describe('stepPage', () => {
  const book = [{ id: 'a', title: 'A', pages: ['1', '2'] }, { id: 'b', title: 'B', pages: ['3'] }];
  it('moves through pages then chapters', () => {
    expect(stepPage(book, { chapter: 0, page: 0 }, 1)).toEqual({ chapter: 0, page: 1 });
    expect(stepPage(book, { chapter: 0, page: 1 }, 1)).toEqual({ chapter: 1, page: 0 });
    expect(stepPage(book, { chapter: 1, page: 0 }, -1)).toEqual({ chapter: 0, page: 1 });
  });
  it('stops at both ends', () => {
    expect(stepPage(book, { chapter: 0, page: 0 }, -1)).toBeNull();
    expect(stepPage(book, { chapter: 1, page: 0 }, 1)).toBeNull();
  });
});

import { tierFor } from '../packages/ui/src/components/level-heart';
import { cannedReply } from '../packages/ui/src/components/cat-chat';

describe('tierFor', () => {
  it('picks the highest tier reached', () => {
    expect(tierFor(1).name).toBe('Soft dawn');
    expect(tierFor(24).name).toBe('Lavender dream');
    expect(tierFor(99).name).toBe('Night garden');
  });
});

describe('cannedReply', () => {
  it('greets and stays deterministic', () => {
    expect(cannedReply('hello there')).toMatch(/Hello/);
    expect(cannedReply('abc')).toBe(cannedReply('abc'));
  });
});
