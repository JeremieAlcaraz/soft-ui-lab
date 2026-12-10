// Builds shadcn registry items (apps/site/public/r/<name>.json) from registry.json, with file contents inlined.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8'));
// Optional extra items (agent recreations) live next to their sources.
const extra = join(root, 'packages/ui/src/agents/registry.json');
if (existsSync(extra)) registry.items.push(...JSON.parse(readFileSync(extra, 'utf8')).items);
const out = join(root, 'apps/site/public/r');
mkdirSync(out, { recursive: true });

for (const item of registry.items) {
  const files = item.files.map((f) => ({ ...f, path: f.path.replace(/^packages\/(ui|tokens)\/src\//, 'soft-ui/'), content: readFileSync(join(root, f.path), 'utf8') }));
  writeFileSync(join(out, `${item.name}.json`), JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...item, files }, null, 2));
}
writeFileSync(join(out, 'registry.json'), JSON.stringify(registry, null, 2));
console.log(`✅ ${registry.items.length} registry items → apps/site/public/r/`);
