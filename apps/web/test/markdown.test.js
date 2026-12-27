import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, renderMarkdown, slugify } from '../src/lib/markdown.js';

const md = (s) => String(renderMarkdown(s).html);

test('frontmatter: keeps colons in values, tolerates CRLF and a BOM', () => {
  const { meta, body } = parseFrontmatter('\uFEFF---\r\ntitle: RAG: what it is\r\nlang: en\r\n---\r\nHello');
  assert.deepEqual(meta, { title: 'RAG: what it is', lang: 'en' });
  assert.equal(body, 'Hello');
  assert.throws(() => parseFrontmatter('no frontmatter'), /missing frontmatter/);
});

test('text is escaped, including inside code', () => {
  assert.equal(md('a <script>x</script> & b'), '<p>a &lt;script&gt;x&lt;/script&gt; &amp; b</p>');
  assert.equal(md('`<b> **x**`'), '<p><code dir="ltr">&lt;b&gt; **x**</code></p>');
  assert.match(md('```js\nif (a < b) {}\n```'), /<pre dir="ltr" tabindex="0" data-lang="js"><code>if \(a &lt; b\) \{\}<\/code><\/pre>/);
});

test('links: internal stay in the tab, external open a new one, unsafe ones fail the build', () => {
  assert.equal(md('[work](/work/)'), '<p><a href="/work/">work</a></p>');
  assert.equal(md('[x](https://e.com/?a=1&b=2)'), '<p><a href="https://e.com/?a=1&amp;b=2" target="_blank" rel="noopener">x</a></p>');
  for (const url of ['javascript:alert(1)', '//evil.com', 'work/']) assert.throws(() => md(`[x](${url})`), /unsupported link/);
});

test('blocks: lists, quote, table, bold and italic', () => {
  assert.equal(md('- a\n- **b**'), '<ul><li>a</li><li><strong>b</strong></li></ul>');
  assert.equal(md('1. a\n2. *b*'), '<ol><li>a</li><li><em>b</em></li></ol>');
  assert.equal(md('> a\n> b'), '<blockquote><p>a b</p></blockquote>');
  assert.match(md('| A | B |\n|---|---|\n| 1 | 2 |'), /<th scope="col">A<\/th>.*<td>1<\/td><td>2<\/td>/);
  assert.throws(() => md('| A | B |\n|---|---|\n| 1 |'), /column counts/);
  assert.equal(md('one\ntwo\n- item'), '<p>one two</p>\n<ul><li>item</li></ul>');
});

test('headings: Arabic ids, repeated headings stay unique, # is refused', () => {
  assert.equal(slugify('ما هو RAG؟'), 'ما-هو-rag');
  assert.deepEqual(renderMarkdown('## Cost\n\n## Cost').headings.map((h) => h.id), ['cost', 'cost-2']);
  assert.throws(() => md('# Title'), /use ## and lower/);
});

test('missing images and unclosed code fences fail the build', () => {
  assert.throws(() => md('![x](/images/nope.webp)'), /must be an existing/);
  assert.throws(() => md('```\ncode'), /unclosed code fence/);
});
