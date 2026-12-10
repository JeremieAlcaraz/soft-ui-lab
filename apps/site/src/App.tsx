import { useEffect } from 'react';
import { Link, usePath } from './site/router';
import { Layout } from './site/layout';
import { Home } from './site/home';
import { DocPage } from './site/doc-page';
import { Gallery } from './site/gallery';
import { allPages } from './site/extras';
import { matchPath, normalize, pagePath } from './site/routes';

function NotFound() {
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl text-strong">Nothing here</h1>
      <p className="mt-3 text-body">This page does not exist, or it moved. The components now each have their own page.</p>
      <Link to="/" className="mt-6 inline-block rounded-ui-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">Back home</Link>
    </div>
  );
}

export function App() {
  const path = usePath();
  const page = matchPath(path, allPages);
  const home = path === '/' || path === '/index.html';
  const gallery = normalize(path) === '/components/';
  useEffect(() => {
    document.title = page ? `${page.title} · Soft UI Lab` : home ? 'Soft UI Lab · gentle React components' : gallery ? 'All components · Soft UI Lab' : 'Not found · Soft UI Lab';
    const d = document.querySelector('meta[name="description"]');
    if (d && page) d.setAttribute('content', page.summary);
  }, [page, home, gallery]);
  // Old single-page anchors (#notifications…) land on their new page.
  useEffect(() => {
    if (!home || !location.hash) return;
    const old: Record<string, string> = { reader: 'dialogs', 'reaction-pill': 'reactions', 'heart-burst': 'reactions', 'switch-card': 'switch', 'floating-toc': 'reading-progress', 'heart-scroll': 'reading-progress', 'level-heart': 'progress', 'document-atoms': 'callout', events: 'calendar', 'motion-kit': 'buttons', 'feedback-kit': 'skeleton', 'content-kit': 'before-after', 'wellbeing-kit': 'breathing' };
    const slug = old[location.hash.slice(1)] ?? location.hash.slice(1);
    const hit = allPages.find((p) => p.slug === slug);
    if (hit) { history.replaceState({}, '', pagePath(hit)); window.dispatchEvent(new PopStateEvent('popstate')); }
  }, [home]);
  if (home) return <Layout sidebar={false}><Home /></Layout>;
  return <Layout>{page ? <DocPage page={page} /> : gallery ? <Gallery /> : <NotFound />}</Layout>;
}
