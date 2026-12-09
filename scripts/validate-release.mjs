import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';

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
  for (const entry of locs(await read(url.pathname.slice(1)))) sitemap.add(entry);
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
check((await read('robots.txt')).split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap-index.xml`), 'Incorrect robots.txt sitemap');
if (failures.length) throw new Error(failures.join('\n'));
console.log(`Release URLs verified for ${canonicalPages.size} pages on ${origin}.`);
