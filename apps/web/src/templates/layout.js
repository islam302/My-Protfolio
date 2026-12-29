import { html, raw, cx } from '../lib/html.js';
import { site, links } from '../data/site.js';
import { ui } from '../lib/i18n.js';
import { articlesIn, articlesIndexPath } from '../data/articles.js';
import { abs, pageTitle, ldScript, personLd, websiteLd } from '../lib/seo.js';

/**
 * Page contract (what every module in src/pages returns, one object per URL):
 * {
 *   path:        '/work/agentopia/'         // always leading + trailing slash ('/' for home, '/404.html' allowed)
 *   title:       'Agentopia — AI case study' // " — Islam Badran" is appended automatically
 *   description: '…'                         // 140–160 chars, unique per page
 *   body:        html`…`                     // page content (inside <main>)
 *   image?:      '/images/…'                 // Open Graph / Twitter image, defaults to site.ogImage
 *   imageAlt?:   '…'
 *   ogType?:     'website' | 'article' | 'profile'
 *   styles?:     ['work.css']                // extra files from src/styles, after site.css
 *   scripts?:    ['work.js']                 // extra files from src/scripts (loaded as type=module, deferred)
 *   jsonLd?:     [node, …]                   // schema.org nodes; Person + WebSite are always included
 *   bodyClass?:  'page-work'
 *   layout?:     'site' | 'bare'             // 'bare' = no shared header/footer (home page)
 *   head?:       html`…`                     // extra <head> markup (preloads etc.)
 *   noindex?:    true                        // excluded from sitemap + robots meta noindex
 *   priority?:   0.0–1.0                     // sitemap priority
 *   lang?:       'en' | 'ar'                 // page language and direction, defaults to English
 *   alternates?: [{ lang, path }, …]         // hreflang set (every language of the page, itself included)
 *   lastmod?:    '2026-12-27'                // sitemap <lastmod>; left out when unknown
 *   fullTitle?:  true                        // use the title as is, without " — Islam Badran"
 *   article?:    { published, updated, topic } // article:* Open Graph tags
 * }
 */

const CSS_VERSION = Date.now().toString(36);

export function header(currentPath = '', lang = 'en') {
  const t = ui[lang];
  const isCurrent = (href) => currentPath === href || (href !== '/' && currentPath.startsWith(href));
  return html`
<header class="site-header">
  <a class="skip-link" href="#main">${t.skip}</a>
  <div class="site-header__inner">
    <a class="brand" href="${t.homePath}" aria-label="${site.name} — ${t.homeLabel}">ISLAM BADRAN</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
      <span class="nav-toggle__bars" aria-hidden="true"></span><span class="sr-only">${t.menu}</span>
    </button>
    <nav class="site-nav" id="site-nav" aria-label="${t.navLabel}">
      <ul>
        ${t.nav.map((n) => html`<li><a class="${cx('tag', isCurrent(n.href) && 'is-current')}" href="${n.href}"${raw((n.hreflang ? ` hreflang="${n.hreflang}"` : '') + (isCurrent(n.href) ? ' aria-current="page"' : ''))}>${n.label}</a></li>`)}
        <li><a class="tag tag--accent" href="${links.whatsapp(t.hello)}" target="_blank" rel="noopener">${t.discuss}</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

export function footer(lang = 'en') {
  const t = ui[lang];
  const year = new Date().getFullYear();
  return html`
<footer class="site-footer">
  <div class="container site-footer__grid">
    <div class="site-footer__cta">
      <p class="eyebrow">${t.footEyebrow}</p>
      <p class="site-footer__big">${t.footBig[0]}<span class="script">${t.footBig[1]}</span>${t.footBig[2]}</p>
      <div class="btn-row">
        <a class="btn btn--light" href="${links.whatsapp(t.hello)}" target="_blank" rel="noopener">${t.whatsapp}</a>
        <a class="btn btn--ghost" href="${links.email}">${site.email}</a>
      </div>
    </div>
    <nav class="site-footer__nav" aria-label="${t.footLabel}">
      <p class="eyebrow">${t.site}</p>
      <ul>
        <li><a href="${t.homePath}">${t.home}</a></li>
        ${t.nav.map((n) => html`<li><a href="${n.href}">${n.label[0].toUpperCase() + n.label.slice(1)}</a></li>`)}
        <li><a href="${t.erp.path}">${t.erp.label}</a></li>
        <li>${lang === 'en' ? html`<a href="/ar/" lang="ar" hreflang="ar">العربية</a>` : html`<a href="/" lang="en" hreflang="en">English</a>`}</li>
      </ul>
    </nav>
    <div class="site-footer__nav">
      <p class="eyebrow">${t.elsewhere}</p>
      <ul>
        <li><a href="${links.instagram}" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="${links.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a href="${links.github}" target="_blank" rel="noopener">GitHub</a></li>
        <li><a href="${links.facebook}" target="_blank" rel="noopener">Facebook</a></li>
        <li><a href="${links.whatsapp(t.hello)}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="${site.company.url}" target="_blank" rel="noopener">${site.company.name}</a></li>
      </ul>
    </div>
  </div>
  <div class="container site-footer__base">
    <span>© ${year} ${site.name}</span>
    <span>${lang === 'ar' ? site.roleAr : site.role} · ${t.country}</span>
  </div>
</footer>`;
}

export function document(page) {
  const title = page.fullTitle ? page.title : pageTitle(page.title);
  const lang = page.lang || site.lang;
  const t = ui[lang];
  // x-default points at the English page: it is the fallback for every other language.
  const alts = page.alternates || [];
  const xDefault = alts.find((a) => a.lang === 'en');
  const canonical = abs(page.path === '/404.html' ? '/404.html' : page.path);
  const image = abs(page.image || site.ogImage);
  const styles = ['site.css', ...(page.styles || [])];
  const scripts = ['site.js', ...(page.scripts || [])];
  const ld = [personLd(), websiteLd(), ...(page.jsonLd || [])];
  const bare = page.layout === 'bare';

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${html`<title>${title}</title>
<meta name="description" content="${page.description}">
<link rel="canonical" href="${canonical}">
${alts.map((a) => html`<link rel="alternate" hreflang="${a.lang}" href="${abs(a.path)}">\n`)}${xDefault ? html`<link rel="alternate" hreflang="x-default" href="${abs(xDefault.path)}">\n` : ''}${page.noindex ? raw('<meta name="robots" content="noindex,follow">\n') : ''}<meta name="author" content="${site.name}">
<meta name="theme-color" content="${site.themeColor}">
<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${page.imageAlt || title}">
${page.article ? html`<meta property="article:published_time" content="${page.article.published}">\n<meta property="article:modified_time" content="${page.article.updated}">\n<meta property="article:section" content="${page.article.topic}">\n<meta property="article:author" content="${abs('/about/')}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${page.description}">
<meta name="twitter:image" content="${image}">`}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">${articlesIn(lang).length ? `\n<link rel="alternate" type="application/rss+xml" title="${site.name} — ${t.articles}" href="${articlesIndexPath(lang)}feed.xml">` : ''}
<link rel="preload" href="/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
${styles.map((s) => `<link rel="stylesheet" href="/css/${s}?v=${CSS_VERSION}">`).join('\n')}
${page.head || ''}
${ldScript(ld)}
<script>document.documentElement.classList.add('js')</script>
${scripts.map((s) => `<script type="module" src="/js/${s}?v=${CSS_VERSION}"></script>`).join('\n')}
</head>
<body class="${cx(bare ? 'layout-bare' : 'layout-site', page.bodyClass)}">
${bare ? '' : header(page.path, lang)}
<main id="main">
${page.body}
</main>
${bare ? '' : footer(lang)}
</body>
</html>
`;
}
