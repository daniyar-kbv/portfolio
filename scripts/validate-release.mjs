import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';

import modified from '../src/data/sitemap-lastmod.json' with { type: 'json' };

const dist = new URL('../dist/', import.meta.url);
const origin = new URL(process.env.SITE_URL || 'https://dankurman.com').origin;
const read = file => readFile(new URL(file, dist), 'utf8');
const locs = source => {
  const xml = load(source, { xml: true });
  return xml('loc').toArray().map(loc => xml(loc).text());
};
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const index = locs(await read('sitemap-index.xml'));
const sitemap = new Set();
for (const location of index) {
  const url = new URL(location);
  check(url.origin === origin, `Wrong sitemap origin: ${location}`);
  const xml = load(await read(url.pathname.slice(1)), { xml: true });
  for (const entry of xml('url')) {
    const href = xml(entry).children('loc').text();
    sitemap.add(href);
    const timestamp = Date.parse(modified[new URL(href).pathname]);
    check(timestamp <= Date.now() && timestamp === Date.parse(xml(entry).children('lastmod').text()),
      `Missing, mismatched or future sitemap lastmod for ${href}`);
  }
}
for (const route of Object.keys(modified)) {
  check(sitemap.has(origin + route), `Obsolete sitemap lastmod for ${route}`);
}
const files = await readdir(dist, { recursive: true });
const canonicalPages = new Set();
for (const file of files.filter(file => file.endsWith('.html'))) {
  const $ = load(await read(file));
  for (const link of $('a[href^="/projects/"]')) {
    const href = $(link).attr('href');
    const target = new URL(href, origin);
    check(sitemap.has(origin + target.pathname), `Project link in ${file} must use its canonical path: ${href}`);
  }
  const canonical = $('head link[rel~="canonical"]').attr('href');
  const og = $('head meta[property="og:url"]').attr('content');
  const localOrigin = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/#?"\s]|$)/i;
  const localMetadata = $('head *').toArray().some(el => Object.values(el.attribs).some(value => localOrigin.test(value)));
  check(!localMetadata && !localOrigin.test($('head').text()), `Local origin in ${file}`);
  if ($('head meta[name="robots"]').attr('content') === 'noindex,follow') continue;
  const route = '/' + file.split(path.sep).join('/').replace(/index\.html$/, '');
  const expected = new URL(route, origin).href;
  check(canonical === expected && og === expected, `Incorrect canonical or og:url in ${file}`);
  check(sitemap.has(expected), `Missing from sitemap: ${expected}`);
  canonicalPages.add(expected);
}
for (const entry of sitemap) check(canonicalPages.has(entry), `No indexable page for ${entry}`);
const redirects = (await read('_redirects')).split(/\r?\n/).filter(line => line.startsWith('/'));
check(redirects.length <= 2000, 'Cloudflare Pages static redirect limit exceeded');
const aliases = new Set();
for (const rule of redirects) {
  const [alias, target, status] = rule.split(/\s+/);
  check(!aliases.has(alias), `Duplicate redirect: ${alias}`);
  aliases.add(alias);
  check(rule.length <= 1000, `Redirect is too long: ${alias}`);
  if (alias.startsWith('/assets/')) continue;
  check(status === '302' && /^\/(?:projects\/[a-z0-9-]+\/)?\?utm_source=/.test(target),
    `Unexpected sharing destination: ${rule}`);
  check(canonicalPages.has(origin + target.split('?')[0]), `Missing destination: ${rule}`);
  check(!sitemap.has(origin + alias + '/'), `Redirect conflicts with an indexable route: ${alias}`);
}
check((await read('robots.txt')).split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap-index.xml`), 'Incorrect robots.txt sitemap');
if (failures.length) throw new Error(failures.join('\n'));
console.log(`Release URLs verified for ${canonicalPages.size} pages on ${origin}.`);
