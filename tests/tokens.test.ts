import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dir = join(__dirname, '../packages/ui/src/components');
const palette = /\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow|outline)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/;
const hex = /#[0-9a-fA-F]{3,8}\b/;

describe('components use tokens only', () => {
  for (const file of readdirSync(dir)) {
    it(file, () => {
      const src = readFileSync(join(dir, file), 'utf8');
      expect(src.match(palette)?.[0] ?? null).toBeNull();
      expect(src.match(hex)?.[0] ?? null).toBeNull();
    });
  }
});

describe('themes define the same variables', () => {
  it('light, dark and soft stay in sync', () => {
    const css = readFileSync(join(__dirname, '../packages/tokens/src/tokens.css'), 'utf8');
    const block = (sel: string) => {
      const start = css.indexOf(sel);
      return new Set([...css.slice(start, css.indexOf('}', start)).matchAll(/(--ui-[\w-]+)\s*:/g)].map((m) => m[1]));
    };
    const light = block(':root,');
    for (const name of ['[data-theme="dark"] {', '[data-theme="soft"] {']) {
      for (const v of block(name)) expect(light.has(v), `${name} ${v}`).toBe(true);
    }
  });
});
