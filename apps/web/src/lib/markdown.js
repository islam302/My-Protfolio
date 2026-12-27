import { html, raw, escape } from './html.js';
import { webpSize } from './images.js';

/**
 * Small Markdown renderer for articles (content/articles/*.md). No dependencies.
 *
 * Supported: ## / ### headings, paragraphs, - and 1. lists (one level), > quotes,
 * ``` fenced code, | tables |, ![alt](/images/x.webp), --- rules, and inline
 * **bold**, *italic*, `code`, [text](url). Everything else is plain text, and all
 * text is HTML-escaped, so raw HTML in an article shows up as text.
 */

/** "---\nkey: value\n---\nbody" -> { meta, body }. Values are plain strings. */
export function parseFrontmatter(source, name = 'article') {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) throw new Error(`${name}: missing frontmatter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${name}: bad frontmatter line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: text.slice(m[0].length).trim() };
}

/** Heading id that keeps Arabic letters: "What is RAG?" -> "what-is-rag". */
export const slugify = (s) =>
  s.toLowerCase().replace(/[`*]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const SAFE_URL = /^(?:https?:\/\/|\/(?![/\\])|#|mailto:)/;

function inline(text, name) {
  // Code spans first, so their content is never treated as other markup.
  return text.split(/(`[^`]+`)/).map((part) => {
    if (/^`[^`]+`$/.test(part)) return `<code dir="ltr">${escape(part.slice(1, -1))}</code>`;
    return escape(part)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
        if (!SAFE_URL.test(url)) throw new Error(`${name}: unsupported link "${url}"`);
        const ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${url}"${ext}>${label}</a>`;
      })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
  }).join('');
}

function image(alt, src, name) {
  const size = src.endsWith('.webp') ? webpSize(src) : null;
  if (!size) throw new Error(`${name}: image ${src} must be an existing .webp under public/`);
  return String(html`<figure><img src="${src}" alt="${alt}" width="${size.w}" height="${size.h}" loading="lazy" decoding="async"><figcaption>${alt}</figcaption></figure>`);
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const isBlockStart = (l) => /^(#{2,3} |[-*] |\d+\. |> |```|\||!\[|---$)/.test(l);

/** @returns {{ html: ReturnType<typeof raw>, headings: { level: number, text: string, id: string }[], words: number }} */
export function renderMarkdown(source, name = 'article') {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const ids = new Set();
  const inl = (t) => inline(t, name);
  let i = 0;
  const take = (re) => {
    const got = [];
    while (i < lines.length && re.test(lines[i])) got.push(lines[i++].replace(re, ''));
    return got;
  };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const h = line.match(/^(#{2,3}) (.+)$/);
    if (h) {
      const base = slugify(h[2]) || 'section';
      let id = base;
      for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
      ids.add(id);
      headings.push({ level: h[1].length, text: h[2].replace(/[`*]/g, ''), id });
      out.push(`<h${h[1].length} id="${escape(id)}">${inl(h[2])}</h${h[1].length}>`);
      i++;
    } else if (/^# /.test(line)) {
      throw new Error(`${name}: use ## and lower; the title comes from the frontmatter`);
    } else if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      if (i >= lines.length) throw new Error(`${name}: unclosed code fence`);
      i++;
      // tabindex: a scrollable region has to be reachable by keyboard.
      out.push(`<pre dir="ltr" tabindex="0"${lang ? ` data-lang="${escape(lang)}"` : ''}><code>${escape(code.join('\n'))}</code></pre>`);
    } else if (/^[-*] /.test(line)) {
      out.push(`<ul>${take(/^[-*] /).map((t) => `<li>${inl(t)}</li>`).join('')}</ul>`);
    } else if (/^\d+\. /.test(line)) {
      out.push(`<ol>${take(/^\d+\. /).map((t) => `<li>${inl(t)}</li>`).join('')}</ol>`);
    } else if (/^> /.test(line)) {
      out.push(`<blockquote><p>${inl(take(/^> /).join(' '))}</p></blockquote>`);
    } else if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      const [head, sep, ...body] = rows;
      if (!sep || !sep.every((c) => /^:?-+:?$/.test(c))) throw new Error(`${name}: table without a |---| row`);
      if (body.some((r) => r.length !== head.length)) throw new Error(`${name}: table rows have different column counts`);
      out.push(
        `<div class="art-table" tabindex="0"><table><thead><tr>${head.map((c) => `<th scope="col">${inl(c)}</th>`).join('')}</tr></thead>` +
          `<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      );
    } else if (/^---$/.test(line)) {
      out.push('<hr>');
      i++;
    } else if (/^!\[/.test(line)) {
      const m = line.match(/^!\[([^\]]+)\]\((\/[^)\s]+)\)$/);
      if (!m) throw new Error(`${name}: bad image line "${line}"`);
      out.push(image(m[1], m[2], name));
      i++;
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() && (para.length === 0 || !isBlockStart(lines[i]))) para.push(lines[i++].trim());
      out.push(`<p>${inl(para.join(' '))}</p>`);
    }
  }

  const words = source.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return { html: raw(out.join('\n')), headings, words };
}
