#!/usr/bin/env node
/**
 * Tells Bing and the other IndexNow engines (https://www.indexnow.org) about new or changed pages.
 * Run it after a deploy is live. The key is public by design: it only proves we control the domain.
 *   node apps/web/scripts/indexnow.mjs                  -> every URL in the live sitemap
 *   node apps/web/scripts/indexnow.mjs /ar/ /services/  -> only these paths
 */
const ORIGIN = 'https://islambadran.dev';
const KEY = 'islambadran-dev-indexnow-2026';

const live = async (path) => {
  const res = await fetch(ORIGIN + path, { redirect: 'manual' });
  if (res.status !== 200) throw new Error(`${path} returned ${res.status}; submit only pages that are live`);
  return res.text();
};

if ((await live(`/${KEY}.txt`)).trim() !== KEY) throw new Error('The key file on the site does not match');
const paths = process.argv.slice(2);
await Promise.all(paths.map(live));
const urlList = paths.length ? paths.map((p) => ORIGIN + p) : [...(await live('/sitemap.xml')).matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(ORIGIN).host, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) process.exit(1);
