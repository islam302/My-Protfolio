import { html, cx } from '../lib/html.js';
import { abs, breadcrumbLd, personId, websiteId } from '../lib/seo.js';
import { ui, formatDate } from '../lib/i18n.js';
import { site, links } from '../data/site.js';
import { getProject } from '../data/projects.js';
import { articles, articlesIn, articlesIndexPath, latestIn, translationOf } from '../data/articles.js';
import { crumbs, projectLink } from '../templates/partials.js';

/* /articles/, /ar/articles/ and one page per article. A language with no published article gets no pages. */

const index = {
  en: {
    title: 'Articles on software, SaaS & AI engineering',
    description: 'Practical articles by Islam Badran on planning business software, SaaS architecture, AI agents and automation, based on projects he has worked on.',
    h1: ['Notes from ', 'real', ' projects'],
    lead: 'How business software, SaaS platforms and AI features get planned, built and kept running, written from projects I have worked on.',
  },
  ar: {
    title: 'مقالات في البرمجيات والذكاء الاصطناعي للشركات',
    description: 'مقالات عملية بقلم إسلام بدران، مهندس برمجيات، عن بناء أنظمة الشركات ومنصات SaaS ووكلاء الذكاء الاصطناعي وأتمتة الأعمال، من واقع مشاريع حقيقية.',
    h1: ['مقالات من ', 'مشاريع', ' حقيقية'],
    lead: 'كيف تُخطَّط أنظمة الشركات ومنصات SaaS وحلول الذكاء الاصطناعي، وكيف تُبنى وتستمر في العمل، من مشاريع اشتغلت عليها. ومعها أخبار تقنية مختارة وما تعنيه لشركتك.',
  },
};

const time = (iso, lang) => html`<time datetime="${iso}">${formatDate(iso, lang)}</time>`;

function card(a, { level = 2 } = {}) {
  const t = ui[a.lang];
  const link = html`<a class="art-card__link" href="${a.path}">${a.title}</a>`;
  return html`<li class="art-card" data-reveal>
    <p class="art-card__meta"><span class="art-topic">${a.topic}</span> ${time(a.published, a.lang)} · ${t.minutes(a.minutes)}</p>
    ${level === 3 ? html`<h3 class="art-card__title">${link}</h3>` : html`<h2 class="art-card__title">${link}</h2>`}
    <p class="art-card__text">${a.summary}</p>
  </li>`;
}

/** hreflang pairs, only for pages that exist in both languages. */
const alternates = (pairs) => (pairs.every((p) => p.path) ? pairs : []);

function indexPage(lang) {
  const t = ui[lang];
  const c = index[lang];
  const path = articlesIndexPath(lang);
  const items = articlesIn(lang);
  const both = articlesIn('en').length && articlesIn('ar').length;
  const other = lang === 'en' ? 'ar' : 'en';
  const trail = [{ name: t.home, path: t.homePath }, { name: t.articles, path }];
  return {
    path, lang, title: c.title, description: c.description,
    styles: ['article.css'], bodyClass: 'page-articles', priority: 0.8, lastmod: latestIn(lang),
    alternates: both ? [{ lang: 'en', path: articlesIndexPath('en') }, { lang: 'ar', path: articlesIndexPath('ar') }] : [],
    jsonLd: [
      {
        '@type': 'Blog', '@id': `${abs(path)}#blog`, url: abs(path), name: c.title, description: c.description, inLanguage: lang,
        isPartOf: { '@id': websiteId }, author: { '@id': personId }, publisher: { '@id': personId },
        blogPost: items.map((a) => ({ '@type': 'BlogPosting', '@id': `${abs(a.path)}#article`, headline: a.title, url: abs(a.path), datePublished: a.published, author: { '@id': personId } })),
      },
      breadcrumbLd(trail),
    ],
    body: html`
<section class="page-hero container">
  ${crumbs(trail)}
  <p class="eyebrow art-eyebrow">${t.articles}</p>
  <h1 class="${cx('display display--xl', lang === 'ar' && 'display-ar')}">${c.h1[0]}<span class="script">${c.h1[1]}</span>${c.h1[2]}</h1>
  <p class="lead">${c.lead}</p>
  ${both ? html`<p class="art-switch"><a class="link-arrow" href="${articlesIndexPath(other)}" lang="${other}" hreflang="${other}">${t.otherLang}</a></p>` : ''}
</section>
<section class="section section--paper art-index" aria-label="${t.articles}">
  <div class="container"><ul class="art-list">${items.map((a) => card(a))}</ul></div>
</section>`,
  };
}

/** Explicit `related` slugs first, then the same topic, then the newest. */
function relatedTo(a) {
  const pool = articlesIn(a.lang).filter((b) => b !== a);
  const picked = [...a.related.map((s) => pool.find((b) => b.slug === s)), ...pool.filter((b) => b.topic === a.topic), ...pool];
  return [...new Set(picked.filter(Boolean))].slice(0, 3);
}

function articlePage(a) {
  const t = ui[a.lang];
  const url = abs(a.path);
  for (const s of a.projects) if (!getProject(s)) throw new Error(`${a.file}: unknown project "${s}"`);
  const other = translationOf(a);
  const more = relatedTo(a);
  const trail = [{ name: t.home, path: t.homePath }, { name: t.articles, path: articlesIndexPath(a.lang) }, { name: a.title, path: a.path }];
  const toc = a.headings.filter((h) => h.level === 2);
  const cover = a.projects.length ? getProject(a.projects[0]).images.cover : null;
  const name = a.lang === 'ar' ? site.nameAr : site.name;
  const pair = alternates(other ? [a, other].sort((x, y) => y.lang.localeCompare(x.lang)).map((x) => ({ lang: x.lang, path: x.path })) : []);

  return {
    path: a.path, lang: a.lang, title: a.seoTitle || a.title, fullTitle: true, description: a.description,
    ogType: 'article', image: cover?.src, imageAlt: cover?.alt,
    styles: ['pages.css', 'article.css'], bodyClass: 'page-article', priority: 0.7, lastmod: a.updated, alternates: pair,
    article: { published: a.published, updated: a.updated, topic: a.topic },
    jsonLd: [
      {
        '@type': 'BlogPosting', '@id': `${url}#article`, headline: a.title, description: a.description, url, mainEntityOfPage: url,
        inLanguage: a.lang, datePublished: a.published, dateModified: a.updated, articleSection: a.topic, wordCount: a.words,
        image: abs(cover?.src || site.ogImage), author: { '@id': personId }, publisher: { '@id': personId }, isPartOf: { '@id': websiteId },
        ...(other ? { [a.lang === 'en' ? 'workTranslation' : 'translationOfWork']: { '@id': `${abs(other.path)}#article` } } : {}),
      },
      breadcrumbLd(trail),
    ],
    body: html`
<article class="art">
  <header class="art-head container">
    ${crumbs(trail)}
    <p class="eyebrow art-eyebrow">${a.topic}</p>
    <h1 class="art-title">${a.title}</h1>
    <p class="art-summary">${a.summary}</p>
    <p class="art-byline">${t.by} <a href="${a.lang === 'ar' ? '/ar/about/' : '/about/'}" rel="author">${name}</a> · ${t.published} ${time(a.published, a.lang)}${a.updated !== a.published ? html` · ${t.updated} ${time(a.updated, a.lang)}` : ''} · ${t.minutes(a.minutes)}</p>
    <p class="art-ask"><a class="link-arrow" href="${links.whatsapp(t.wa(a.title))}" target="_blank" rel="noopener">${t.ask}</a></p>
    ${other ? html`<p class="art-switch"><a class="link-arrow" href="${other.path}" lang="${other.lang}" hreflang="${other.lang}">${t.otherLang}</a></p>` : ''}
  </header>
  <div class="section--paper art-paper">
    <div class="container art-layout">
      ${toc.length > 2 ? html`<nav class="art-toc" aria-labelledby="toc-title"><p class="pg-label" id="toc-title">${t.toc}</p><ol>${toc.map((h) => html`<li><a href="#${h.id}">${h.text}</a></li>`)}</ol></nav>` : ''}
      <div class="prose art-body">${a.html}</div>
      ${a.projects.length ? html`<aside class="art-projects" aria-labelledby="art-projects-title"><h2 class="pg-label" id="art-projects-title">${t.projects}</h2><div class="pg-proj-list" lang="en" dir="ltr">${a.projects.map((s) => projectLink(s))}</div></aside>` : ''}
      <aside class="art-author" aria-label="${t.author}">
        <img src="/images/hero/cut.webp?v=2" alt="${name}" width="2048" height="1374" loading="lazy" decoding="async">
        <div><p class="art-author__name">${name}</p><p>${a.lang === 'ar' ? site.bioAr : site.bio}</p>
        <p class="art-author__links"><a class="link-arrow" href="${a.lang === 'ar' ? '/ar/about/' : '/about/'}">${t.authorMore}</a> <a class="link-arrow" href="/work/">${t.workMore}</a> <a class="link-arrow" href="${links.linkedin}" target="_blank" rel="noopener me">LinkedIn</a></p></div>
      </aside>
    </div>
  </div>
  <section class="cta-band art-cta" aria-labelledby="art-cta-title">
    <div class="container">
      <div><h2 class="${cx('cta-band__title', a.lang === 'ar' && 'display-ar')}" id="art-cta-title">${t.ctaTitle}</h2><p class="art-cta__text">${t.ctaText}</p></div>
      <div class="btn-row">
        <a class="btn btn--dark" href="${links.whatsapp(t.wa(a.title))}" target="_blank" rel="noopener">${t.whatsapp}</a>
        <a class="btn" href="${a.service ? `/contact/?type=${a.service}#brief` : '/contact/#brief'}">${t.brief}</a>
      </div>
    </div>
  </section>
  ${more.length ? html`<section class="section art-more" aria-labelledby="art-more-title"><div class="container">
    <h2 class="${cx('display display--m', a.lang === 'ar' && 'display-ar')}" id="art-more-title">${t.related}</h2>
    <ul class="art-list">${more.map((b) => card(b, { level: 3 }))}</ul>
  </div></section>` : ''}
</article>`,
  };
}

export default () => [
  ...['en', 'ar'].filter((l) => articlesIn(l).length).map(indexPage),
  ...articles.map(articlePage),
];
