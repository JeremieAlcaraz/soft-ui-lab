// Writes one HTML file per page (title, description, canonical, Open Graph, a text summary),
// plus 404.html, sitemap.xml and robots.txt, so GitHub Pages serves clean URLs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function pagePath(page, categories) {
  const section = categories.find((c) => c.id === page.category)?.section ?? 'components';
  return section === 'foundations' ? `/foundations/${page.slug}/` : `/${section}/${page.slug}/`;
}

/** Fills the built index.html for one page. */
export function renderPage(html, { title, description, url, body, noindex = false }) {
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Soft UI Lab" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    ...(noindex ? ['<meta name="robots" content="noindex" />'] : []),
  ].join('\n    ');
  return html
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export function build(root) {
  const site = join(root, 'apps/site');
  const dist = join(site, 'dist');
  const data = JSON.parse(readFileSync(join(site, 'src/pages.json'), 'utf8'));
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const urls = [`${data.site}/`];

  writeFileSync(join(dist, 'index.html'), renderPage(html, {
    title: 'Soft UI Lab · gentle React components',
    description: 'Small, gentle React components that share one set of design tokens, in three themes. Copy any of them with the shadcn CLI.',
    url: `${data.site}/`,
    body: '<main><h1>Soft UI Lab</h1><p>Small, gentle React components that share one design language.</p></main>',
  }));

  {
    const out = join(dist, 'components/index.html');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, renderPage(html, {
      title: 'All components · Soft UI Lab',
      description: 'Every Soft UI Lab component with its live demo, grouped by use.',
      url: `${data.site}/components/`,
      body: '<main><h1>All components</h1><p>Every component with its live demo, grouped by use.</p></main>',
    }));
    urls.push(`${data.site}/components/`);
  }

  for (const page of data.pages) {
    const path = pagePath(page, data.categories);
    const cat = data.categories.find((c) => c.id === page.category);
    const out = join(dist, path, 'index.html');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, renderPage(html, {
      title: `${page.title} · Soft UI Lab`,
      description: page.summary,
      url: `${data.site}${path}`,
      body: `<main><p>${esc(cat.label)}</p><h1>${esc(page.title)}</h1><p>${esc(page.summary)}</p></main>`,
    }));
    urls.push(`${data.site}${path}`);
  }

  writeFileSync(join(dist, '404.html'), renderPage(html, { title: 'Not found · Soft UI Lab', description: 'This page does not exist.', url: `${data.site}/404.html`, body: '', noindex: true }));
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${data.site}/sitemap.xml\n`);
  return urls.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = build(join(dirname(fileURLToPath(import.meta.url)), '..'));
  console.log(`✅ ${n} pre-rendered pages, 404.html, sitemap.xml, robots.txt`);
}
