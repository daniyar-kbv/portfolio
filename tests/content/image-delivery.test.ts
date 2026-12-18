import { readdir, readFile } from 'node:fs/promises';
import { load } from 'cheerio';

const dist = new URL('../../dist/', import.meta.url);
const failures: string[] = [];
const pages = (await readdir(dist, { recursive: true })).filter(file => file.endsWith('.html'));
for (const page of pages) {
  const $ = load(await readFile(new URL(page, dist), 'utf8'));
  for (const image of $('img[src]')) {
    const img = $(image);
    const fail = (message: string) => failures.push(`${page} ${img.attr('src')}: ${message}`);
    if (!(Number(img.attr('width')) > 0 && Number(img.attr('height')) > 0)) fail('missing dimensions');
    if (img.is('.home-banner, .project-hero-image, .landing-hero img')) {
      if (img.attr('fetchpriority') !== 'high' || img.attr('loading') === 'lazy') fail('hero priority');
    }
    if (img.is('.work-image, #selected-work img, #contact img, .project-gallery-image, .project-link-tile img')
      && img.attr('loading') !== 'lazy') fail('expected lazy loading');
    if (img.is('.work-image, .home-compact-proof-media img')) {
      const widths = (img.attr('srcset') ?? '').split(',').map(item => parseInt(item.trim().split(' ')[1]));
      if (!widths.some(w => w > 0 && w <= 100) || !widths.some(w => w >= 240)) fail('missing small or Retina preview');
      if (!/^\d+px$/.test(img.attr('sizes') ?? '') || parseInt(img.attr('sizes')!) > 90) fail('oversized phone preview');
    }
  }
  if ($('.home-lead-link source:not([width]), .home-lead-link source:not([height])').length) {
    failures.push(page + ': missing desktop lead dimensions');
  }
  if ($('.project-lightbox-image[src]').length) failures.push(page + ': fullscreen original loaded early');
}
if (failures.length) throw new Error(failures.join('\n'));
console.log(`Image delivery verified on ${pages.length} pages.`);
