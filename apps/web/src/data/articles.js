/**
 * Articles: one Markdown file per article and language in content/articles/.
 * How to write one: content/articles/README.md.
 *
 * Drafts (`draft: true`) and articles dated in the future are left out of the build,
 * so an unfinished file can sit in the repo safely. ARTICLES_PREVIEW=1 includes them.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { parseFrontmatter, renderMarkdown } from '../lib/markdown.js';

const DIR = new URL('../../content/articles/', import.meta.url);
const REQUIRED = ['title', 'description', 'lang', 'slug', 'published', 'topic', 'summary'];
const OPTIONAL = ['updated', 'key', 'service', 'related', 'projects', 'draft', 'seoTitle'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const list = (v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export const articlesIndexPath = (lang) => (lang === 'ar' ? '/ar/articles/' : '/articles/');

function load(file) {
  const { meta, body } = parseFrontmatter(readFileSync(new URL(file, DIR), 'utf8'), file);
  for (const k of REQUIRED) if (!meta[k]) throw new Error(`${file}: missing "${k}"`);
  for (const k of Object.keys(meta)) if (![...REQUIRED, ...OPTIONAL].includes(k)) throw new Error(`${file}: unknown field "${k}"`);
  if (!['en', 'ar'].includes(meta.lang)) throw new Error(`${file}: lang must be en or ar`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`${file}: slug must be lowercase latin words joined by "-"`);
  for (const k of ['published', 'updated']) if (meta[k] && !DATE.test(meta[k])) throw new Error(`${file}: ${k} must be YYYY-MM-DD`);
  if (meta.updated && meta.updated < meta.published) throw new Error(`${file}: updated is before published`);
  const doc = renderMarkdown(body, file);
  return {
    ...meta,
    file,
    draft: meta.draft === 'true',
    updated: meta.updated || meta.published,
    key: meta.key || `${meta.lang}:${meta.slug}`,
    related: list(meta.related),
    projects: list(meta.projects),
    path: `${articlesIndexPath(meta.lang)}${meta.slug}/`,
    html: doc.html,
    headings: doc.headings,
    words: doc.words,
    minutes: Math.max(1, Math.round(doc.words / 200)),
  };
}

const today = new Date().toISOString().slice(0, 10);
const preview = process.env.ARTICLES_PREVIEW === '1';

export const articles = readdirSync(DIR)
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map(load)
  .filter((a) => preview || (!a.draft && a.published <= today))
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

export const articlesIn = (lang) => articles.filter((a) => a.lang === lang);
/** The same article in the other language (both files share a `key`), if there is one. */
export const translationOf = (a) => articles.find((b) => b !== a && b.key === a.key && b.lang !== a.lang);
/** Date of the newest change in a language, for the index page and the feed. */
export const latestIn = (lang) => articlesIn(lang).map((a) => a.updated).sort().at(-1);
