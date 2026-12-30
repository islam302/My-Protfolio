import { html } from '../lib/html.js';
import { abs, breadcrumbLd, personId, websiteId } from '../lib/seo.js';
import { site, links } from '../data/site.js';
import { articlesIn } from '../data/articles.js';
import { crumbs, projectLink } from './partials.js';

/**
 * A page about one service, in either language: /services/<slug>/ and /ar/services/<slug>/.
 * `s` is the service content, `text` the fixed labels in that language, `others` links to sibling services.
 */
export function servicePage({ s, text, lang, path, alternates = [], others = [], imageAlt }) {
  const ar = lang === 'ar';
  const display = (size) => `display display--${size}${ar ? ' display-ar' : ''}`;
  const trail = [...text.trail, { name: s.name, path }];
  const related = s.related.map((slug) => {
    const a = articlesIn(lang).find((x) => x.slug === slug);
    if (!a) throw new Error(`${path}: unknown article "${slug}"`);
    return a;
  });
  return {
    path, lang, alternates, fullTitle: true, priority: 0.9, lastmod: s.updated, title: s.title, description: s.description,
    styles: ['pages.css'], bodyClass: ar ? 'page-ar' : 'page-service', ...(imageAlt && { imageAlt }),
    jsonLd: [
      { '@type': 'WebPage', '@id': `${abs(path)}#page`, url: abs(path), name: s.name, description: s.description, inLanguage: lang, isPartOf: { '@id': websiteId }, mainEntity: { '@id': `${abs(path)}#service` } },
      { '@type': 'Service', '@id': `${abs(path)}#service`, name: s.name, description: s.lead, url: abs(path), provider: { '@id': personId }, areaServed: text.countries.map((name) => ({ '@type': 'Country', name })), availableLanguage: ['ar', 'en'] },
      breadcrumbLd(trail),
    ],
    body: html`
<section class="page-hero container">
  ${crumbs(trail)}
  <h1 class="${display('xl')}">${s.h1[0]}<span class="script">${s.h1[1]}</span>${s.h1[2]}</h1>
  <p class="lead">${s.lead}</p>
  <div class="btn-row pg-hero-cta">
    <a class="btn btn--light" href="${links.whatsapp(s.ask)}" target="_blank" rel="noopener">${text.message}</a>
    <a class="btn btn--ghost" href="/contact/?type=${s.type}#brief">${text.brief}</a>
  </div>
</section>

<section class="section section--paper" aria-labelledby="signs">
  <div class="container">
    <div class="pg-service">
      <div class="pg-service__main">
        <h2 id="signs" class="pg-service__title">${text.when}</h2>
        <ul class="pg-checks pg-checks--lg">${s.signs.map((x) => html`<li>${x}</li>`)}</ul>
      </div>
      <div class="pg-service__side"><h2 class="pg-label">${text.whenNot}</h2><p class="pg-service__who">${s.not}</p></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="parts">
  <div class="container">
    <div class="pg-head"><h2 id="parts" class="${display('l')}">${text.parts}</h2></div>
    <ul class="grid grid--3" role="list">${s.parts.map((p) => html`<li class="pg-cap"><h3 class="h3">${p.t}</h3><p class="muted">${p.d}</p></li>`)}</ul>
  </div>
</section>

<section class="section section--deep" id="faq" aria-labelledby="faq-title">
  <div class="container pg-faq-wrap">
    <div class="pg-head"><h2 id="faq-title" class="${display('l')}">${text.faq}</h2></div>
    <div class="pg-faq">${s.faq.map((f, i) => html`<details class="pg-faq__item"${i === 0 ? ' open' : ''}><summary><h3 class="pg-faq__q">${f.q}</h3><span class="pg-faq__icon" aria-hidden="true"></span></summary><div class="pg-faq__a"><p>${f.a}</p></div></details>`)}</div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="more">
  <div class="container">
    <div class="pg-service">
      <div class="pg-service__main">
        <h2 id="more" class="pg-service__title">${text.read}</h2>
        <ul class="pg-checks pg-checks--lg">
          ${related.map((a) => html`<li><a href="${a.path}">${a.title}</a></li>`)}
          ${s.demo ? html`<li><a href="${s.demo.path}">${s.demo.label}</a></li>` : ''}
          ${others.map((o) => html`<li>${text.other}<a href="${o.path}">${o.name}</a></li>`)}
        </ul>
      </div>
      <div class="pg-service__side"><h2 class="pg-label">${text.work}</h2><div class="pg-proj-list" lang="en" dir="ltr">${s.projects.map((p) => projectLink(p))}</div></div>
    </div>
  </div>
</section>

<section class="cta-band" aria-label="${text.start}">
  <div class="container">
    <p class="cta-band__title${ar ? ' display-ar' : ''}">${text.cta}</p>
    <div class="btn-row"><a class="btn btn--dark" href="${links.whatsapp(s.ask)}" target="_blank" rel="noopener">${text.message}</a><a class="btn" href="${links.email}">${site.email}</a></div>
  </div>
</section>`,
  };
}
