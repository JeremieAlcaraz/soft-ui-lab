import data from '../pages.json';

export type Register = 'calm' | 'expressive';
export interface PageMeta { slug: string; category: string; title: string; summary: string; register: Register }
export interface Category { id: string; section: 'foundations' | 'components' | 'lab'; label: string }

export const SITE = data.site;
export const categories = data.categories as Category[];
export const pages = data.pages as PageMeta[];

const known: Category[] = [...categories];
/** Lets optional modules add their categories, so their pages get the right URL. */
export const addCategories = (list: Category[]) => { for (const c of list) if (!known.some((k) => k.id === c.id)) known.push(c); };
const sectionOf = (p: PageMeta) => known.find((c) => c.id === p.category)?.section ?? 'components';

/** The URL of a page, always with a trailing slash. */
export const pagePath = (p: PageMeta) => (sectionOf(p) === 'foundations' ? `/foundations/${p.slug}/` : `/${sectionOf(p)}/${p.slug}/`);

/** Adds a trailing slash and drops the query and hash. */
export const normalize = (path: string) => { const p = path.split(/[?#]/)[0] || '/'; return p.endsWith('/') ? p : `${p}/`; };

/** Finds the page for a path, in the given list (public pages plus optional extras). */
export function matchPath(path: string, list: PageMeta[] = pages): PageMeta | null {
  const p = normalize(path);
  return list.find((x) => pagePath(x) === p) ?? null;
}

/** Previous and next pages in reading order. */
export function neighbours(page: PageMeta, list: PageMeta[] = pages) {
  const i = list.findIndex((x) => x.slug === page.slug);
  return { prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null };
}
