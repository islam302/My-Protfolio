#!/usr/bin/env node
/**
 * Static site build. No dependencies.
 *
 *   src/pages/*.js   -> each default-exports () => page | page[]  (see src/templates/layout.js)
 *   src/styles/*.css -> dist/css/
 *   src/scripts/*.js -> dist/js/
 *   public/**        -> dist/ (copied as-is)
 *   content/articles/*.md -> article pages, RSS feeds and llms.txt entries (src/data/articles.js)
 *   + sitemap.xml, robots.txt, llms.txt, site.webmanifest
 */
import { readdir, rm, mkdir, writeFile, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of one language's articles (summaries, not full text). */
function rss({ site, lang, title, path, items }) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>${xml(title)}</title>\n<link>${site.url}${path}</link>\n<description>${xml(title)}</description>\n<language>${lang}</language>\n<atom:link href="${site.url}${path}feed.xml" rel="self" type="application/rss+xml"/>\n${items
    .map((a) => `<item><title>${xml(a.title)}</title><link>${site.url}${a.path}</link><guid>${site.url}${a.path}</guid><pubDate>${new Date(`${a.published}T06:00:00Z`).toUTCString()}</pubDate><description>${xml(a.summary)}</description></item>`)
    .join('\n')}\n</channel></rss>\n`;
}

/** llms.txt: a plain Markdown index of the site for AI assistants (https://llmstxt.org). */
function llms({ site, links, pages, projects, articles }) {
  const page = (path) => pages.find((p) => p.path === path);
  const line = (name, path, text) => `- [${name}](${site.url}${path}): ${text}`;
  const main = [['About', '/about/'], ['Services', '/services/'], ['Custom ERP and CRM systems', '/services/custom-erp-crm/'], ['ERP assistant demo', '/demos/erp-assistant/'], ['Work', '/work/'], ['Contact', '/contact/']];
  return [
    `# ${site.name} (${site.nameAr})`, '', `> ${site.description}`, '',
    `- Role: ${site.role}`, `- Based in: ${site.location.country}. Works in Arabic and English.`, `- Company: ${site.company.name} (${site.company.url})`,
    `- Profiles: ${links.linkedin} , ${links.github}`, '',
    '## Hiring', ...[
      ['What can you hire him for?', 'Custom ERP and CRM systems, online stores, company websites in Arabic and English, SaaS platforms, and AI assistants and WhatsApp chatbots.'],
      ['Where does he work?', 'Remotely from Egypt, with companies in Egypt, Saudi Arabia, the UAE, Kuwait, Qatar, Bahrain and Oman.'],
      ['How much does it cost?', 'There is no fixed price list. After a short call the client gets a written proposal with the scope and cost of a first version.'],
      ['How do you start?', `Message him on WhatsApp (https://wa.me/${site.whatsapp}), email ${site.email}, or send a brief at ${site.url}/contact/.`],
      ['كيف أتواصل مع إسلام بدران لبرمجة سيستم أو متجر أو موقع؟', `واتساب: https://wa.me/${site.whatsapp} ، أو الإيميل: ${site.email} . يعمل عن بُعد من مصر مع شركات مصر والخليج، ويرسل عرضًا مكتوبًا بعد مكالمة قصيرة.`],
    ].map(([q, a]) => `- ${q} ${a}`), '', '## Pages', ...main.map(([n, p]) => line(n, p, page(p).description)), '',
    '## بالعربية', ...pages.filter((p) => ['/ar/', '/ar/about/', '/ar/demos/erp-assistant/'].includes(p.path) || p.path.startsWith('/ar/services/')).map((p) => line(p.title.split(' | ')[p.path === '/ar/' ? 1 : 0], p.path, p.description)), '',
    '## Case studies', ...projects.map((p) => line(p.title, `/work/${p.slug}/`, p.summary)),
    ...(articles.length ? ['', '## Articles', ...articles.map((a) => line(a.title, a.path, a.summary))] : []), '',
  ].join('\n');
}

export async function build({ quiet = false } = {}) {
  const t0 = Date.now();
  const bust = `?t=${t0}`; // re-import page modules on every rebuild in dev
  const { document } = await import(pathToFileURL(join(SRC, 'templates/layout.js')) + bust);
  const { site, links } = await import(pathToFileURL(join(SRC, 'data/site.js')) + bust);
  const { projects } = await import(pathToFileURL(join(SRC, 'data/projects.js')).href);
  const { articles, articlesIn, articlesIndexPath } = await import(pathToFileURL(join(SRC, 'data/articles.js')).href);

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(join(ROOT, 'public'), DIST, { recursive: true });
  await cp(join(SRC, 'styles'), join(DIST, 'css'), { recursive: true });
  await cp(join(SRC, 'scripts'), join(DIST, 'js'), { recursive: true });

  const pages = [];
  for (const file of (await readdir(join(SRC, 'pages'))).filter((f) => f.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(join(SRC, 'pages', file)) + bust);
    const out = await mod.default();
    for (const p of [].concat(out)) pages.push({ ...p, _file: file });
  }

  const seen = new Set();
  const warnings = [];
  for (const p of pages) {
    if (!p.path || !(p.path.endsWith('/') || p.path.endsWith('.html'))) throw new Error(`${p._file}: bad path "${p.path}"`);
    if (seen.has(p.path)) throw new Error(`Duplicate page path ${p.path}`);
    seen.add(p.path);
    if (!p.title && p.path !== '/') warnings.push(`${p.path}: missing title`);
    const d = p.description || '';
    if (d.length < 70 || d.length > 170) warnings.push(`${p.path}: description is ${d.length} chars (aim for 120–160)`);
    if (p.styles) for (const s of p.styles) if (!existsSync(join(SRC, 'styles', s))) throw new Error(`${p.path}: missing style ${s}`);
    if (p.scripts) for (const s of p.scripts) if (!existsSync(join(SRC, 'scripts', s))) throw new Error(`${p.path}: missing script ${s}`);

    const target = p.path.endsWith('.html') ? join(DIST, p.path) : join(DIST, p.path, 'index.html');
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, document(p));
  }

  /* sitemap + robots + manifest */
  const indexed = pages.filter((p) => !p.noindex && p.path.endsWith('/'));
  await writeFile(
    join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      indexed
        .map((p) => `  <url><loc>${site.url}${p.path}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}<priority>${(p.priority ?? (p.path === '/' ? 1 : 0.7)).toFixed(1)}</priority></url>`)
        .join('\n') +
      `\n</urlset>\n`,
  );
  await writeFile(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  for (const lang of ['en', 'ar']) {
    const items = articlesIn(lang);
    if (!items.length) continue;
    const path = articlesIndexPath(lang);
    await writeFile(join(DIST, path, 'feed.xml'), rss({ site, lang, title: `${lang === 'ar' ? site.nameAr : site.name}: ${pages.find((p) => p.path === path).title}`, path, items }));
  }
  await writeFile(join(DIST, 'llms.txt'), llms({ site, links, pages, projects, articles }));
  await writeFile(
    join(DIST, 'site.webmanifest'),
    JSON.stringify(
      {
        name: `${site.name} — ${site.role}`,
        short_name: site.shortName,
        start_url: '/',
        display: 'standalone',
        background_color: site.themeColor,
        theme_color: site.themeColor,
        icons: [
          { src: '/favicon.png', sizes: '128x128', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
      },
      null,
      2,
    ),
  );

  if (!quiet) {
    console.log(`Built ${pages.length} pages in ${Date.now() - t0}ms → dist/  (SITE_URL=${site.url})`);
    warnings.forEach((w) => console.warn('  ⚠ ' + w));
  }
  return { pages, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  build().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
