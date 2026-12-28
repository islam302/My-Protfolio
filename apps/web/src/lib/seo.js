import { site, links } from '../data/site.js';

/** Absolute URL for a site path ("/work/" -> "https://…/work/"). */
export const abs = (path = '/') => (/^https?:/.test(path) ? path : site.url + path);

/** Title pattern: "Page — Islam Badran"; the home page passes its full title. */
export const pageTitle = (title) =>
  !title ? `${site.name} — ${site.role}` : title.includes(site.name) ? title : `${title} — ${site.name}`;

/* ---------- JSON-LD builders ---------- */

export const personId = `${site.url}/#person`;
export const websiteId = `${site.url}/#website`;
export const orgId = `${site.company.url}/#organization`;

export function personLd() {
  return {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    alternateName: site.nameAr,
    jobTitle: site.role,
    description: site.description,
    url: site.url + '/',
    image: abs('/images/hero/cut.webp?v=2'),
    email: `mailto:${site.email}`,
    worksFor: { '@type': 'Organization', '@id': orgId, name: site.company.name, url: site.company.url },
    address: { '@type': 'PostalAddress', addressCountry: site.location.countryCode },
    knowsLanguage: ['ar', 'en'],
    knowsAbout: [
      'Software engineering', 'Software architecture', 'Back-end development', 'SaaS development', 'Multi-tenant applications', 'ERP systems',
      'AI agents', 'Retrieval-augmented generation', 'API integration', 'Business process automation', 'E-commerce', 'Arabic-first (RTL) interfaces',
    ],
    // Only profiles Islam owns.
    sameAs: [links.linkedin, links.github, links.instagram, links.facebook],
  };
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: site.url + '/',
    name: site.name,
    description: site.description,
    inLanguage: site.lang,
    publisher: { '@id': personId },
  };
}

export function breadcrumbLd(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(t.path) })),
  };
}

/** Wrap one or more JSON-LD nodes into a single @graph document. */
export function ldScript(nodes) {
  if (!nodes || !nodes.length) return '';
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}
