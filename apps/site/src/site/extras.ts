import { catalog as base, type Tab } from './catalog';
import { addCategories, categories as baseCats, pages as basePages, type Category, type PageMeta } from './routes';

interface Extra { category: Category; pages: PageMeta[]; catalog: Record<string, Tab[]> }
// Optional pages, included only when the module exists (it is not published).
const extras = Object.values(import.meta.glob<Extra>('../demos/agents.tsx', { eager: true }));

export const allCategories: Category[] = [...baseCats, ...extras.map((e) => e.category)];
addCategories(allCategories);
const unordered: PageMeta[] = [...basePages, ...extras.flatMap((e) => e.pages)];
/** All pages in sidebar order. */
export const allPages: PageMeta[] = allCategories.flatMap((c) => unordered.filter((p) => p.category === c.id));
export const allCatalog: Record<string, Tab[]> = Object.assign({}, base, ...extras.map((e) => e.catalog));
