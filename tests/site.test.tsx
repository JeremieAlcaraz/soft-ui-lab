import { describe, expect, it, vi, beforeAll } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import registry from '../registry.json';
import { categories, matchPath, neighbours, normalize, pagePath, pages } from '../apps/site/src/site/routes';
// @ts-expect-error plain ES module without types
import { renderPage, pagePath as scriptPath } from '../scripts/prerender.mjs';

describe('site routes', () => {
  it('gives every page a unique, clean URL in a known category', () => {
    const paths = pages.map(pagePath);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of pages) {
      expect(categories.some((c) => c.id === p.category)).toBe(true);
      expect(pagePath(p)).toMatch(/^\/(foundations|components|lab)\/[a-z0-9-]+\/$/);
      expect(scriptPath(p, categories)).toBe(pagePath(p));
    }
  });
  it('matches paths with or without a trailing slash', () => {
    expect(normalize('/components/buttons')).toBe('/components/buttons/');
    expect(matchPath('/components/buttons')?.slug).toBe('buttons');
    expect(matchPath('/lab/tea-timer/?x=1')?.slug).toBe('tea-timer');
    expect(matchPath('/nope/')).toBeNull();
  });
  it('links pages in reading order', () => {
    const first = neighbours(pages[0]);
    expect(first.prev).toBeNull();
    expect(first.next).toBe(pages[1]);
  });
});

describe('pre-render', () => {
  it('fills title, description, canonical and a text summary', () => {
    const html = '<html><head><meta name="description" content="x" /><title>Old</title></head><body><div id="root"></div></body></html>';
    const out = renderPage(html, { title: 'A <b> · Soft', description: 'Calm "quotes"', url: 'https://x/a/', body: '<h1>A</h1>' });
    expect(out).toContain('<title>A &lt;b&gt; · Soft</title>');
    expect(out).toContain('content="Calm &quot;quotes&quot;"');
    expect(out).toContain('<link rel="canonical" href="https://x/a/" />');
    expect(out).toContain('<div id="root"><h1>A</h1></div>');
    expect(out).not.toContain('Old');
    expect(out.match(/name="description"/g)).toHaveLength(1);
  });
});

describe('catalog', () => {
  beforeAll(() => {
    // jsdom lacks a few browser APIs some demos use.
    globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
    globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } } as unknown as typeof IntersectionObserver;
    window.matchMedia ??= vi.fn().mockImplementation(() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
    Range.prototype.getBoundingClientRect = () => new DOMRect();
    Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
  });
  it('has demos for every page, installs that exist, and renders them', async () => {
    const { catalog } = await import('../apps/site/src/site/catalog');
    const names = new Set(registry.items.map((i) => i.name));
    for (const p of pages) {
      const tabs = catalog[p.slug];
      expect(tabs?.length, p.slug).toBeGreaterThan(0);
      for (const t of tabs) {
        if (t.install) expect(names.has(t.install), `${p.slug} → ${t.install}`).toBe(true);
        expect(t.code.length).toBeGreaterThan(5);
        const { unmount } = render(<t.demo />);
        unmount();
      }
    }
  }, 60_000);
});

describe('pages show every component', () => {
  it('renders all family members on a family page and the gallery lists them all', async () => {
    const { DocPage } = await import('../apps/site/src/site/doc-page');
    const { Gallery } = await import('../apps/site/src/site/gallery');
    const { catalog } = await import('../apps/site/src/site/catalog');
    const reactions = pages.find((p) => p.slug === 'reactions')!;
    const doc = render(<DocPage page={reactions} />);
    for (const t of catalog.reactions) expect(doc.getAllByRole('region', { name: t.name }).length).toBe(1);
    doc.unmount();
    const g = render(<Gallery />);
    const total = Object.entries(catalog).filter(([slug]) => slug !== 'tokens').reduce((n, [, tabs]) => n + tabs.length, 0);
    expect(g.container.querySelectorAll('figure').length).toBeGreaterThanOrEqual(total);
    // Instant search narrows the grid; favourites persist.
    fireEvent.change(g.getByPlaceholderText(/Search by name/), { target: { value: 'heartburst' } });
    expect(g.container.querySelectorAll('figure').length).toBe(1);
    fireEvent.click(g.getByRole('button', { name: 'Add HeartBurst to favourites' }));
    expect(g.getByRole('button', { name: 'Remove HeartBurst from favourites' }).getAttribute('aria-pressed')).toBe('true');
    g.unmount();
  }, 60_000);
});

describe('copy for AI', () => {
  it('builds a prompt with the registry URL, install command, usage and props', async () => {
    const { aiPrompt } = await import('../apps/site/src/site/ai');
    const { catalog } = await import('../apps/site/src/site/catalog');
    const page = pages.find((p) => p.slug === 'reactions')!;
    const tab = catalog.reactions.find((t) => t.name === 'HeartBurst')!;
    const text = aiPrompt(page, tab, 'https://ui.example.com/');
    expect(text).toContain('https://ui.example.com/r/heart-burst.json');
    expect(text).toContain('npx shadcn add https://ui.example.com/r/heart-burst.json');
    expect(text).toContain('https://ui.example.com/r/soft-ui-tokens.json');
    expect(text).toContain('<HeartBurst');
    expect(text).toContain('- count: number');
    expect(text).toContain('https://ui.example.com/components/reactions/');
    expect(text).not.toContain('${');
  });
});
