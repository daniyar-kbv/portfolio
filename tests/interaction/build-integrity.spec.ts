import { expect, test } from '@playwright/test';
import { createRequire } from 'node:module';
import type axe from 'axe-core';
import { routes as portfolioRoutes } from './routes';

const routes = [...portfolioRoutes, '/privacy/'];

const require = createRequire(import.meta.url);

test('all local links, fragments and asset references resolve in the built site', async ({ page, request }) => {
  test.setTimeout(120_000);
  const destinations = new Map<string, Set<string>>();
  const idsByRoute = new Map<string, Set<string>>();
  const assets = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of [...routes, '/missing-case-for-audit/']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(routes.includes(route) ? 200 : 404);
    const result = await page.evaluate(() => {
      const assets: string[] = [];
      document.querySelectorAll('[src], [poster], [data-original-src], link[href], [srcset]').forEach(el => {
        for (const attr of ['src', 'poster', 'data-original-src']) {
          const path = el.getAttribute(attr);
          if (path) assets.push(path);
        }
        if (el.matches('link[rel="stylesheet"], link[rel~="icon"], link[rel="preload"]'))
          assets.push(el.getAttribute('href')!);
        for (const candidate of (el.getAttribute('srcset') || '').split(',')) {
          if (candidate.trim()) assets.push(candidate.trim().split(/\s+/)[0]);
        }
      });
      return {
        title: document.title,
        description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
        ids: [...document.querySelectorAll('[id]')].map(el => el.id),
        imageAltMissing: [...document.images].filter(img => !img.hasAttribute('alt')).map(img => img.src),
        anchors: [...document.links].map(a => a.href),
        assets: assets.map(path => new URL(path, location.href).href),
      };
    });
    expect(result.title.trim(), route).toBeTruthy();
    expect(result.description?.trim(), route).toBeTruthy();
    expect(titles.has(result.title), route + ' duplicate title').toBe(false);
    expect(descriptions.has(result.description!), route + ' duplicate description').toBe(false);
    titles.add(result.title);
    descriptions.add(result.description!);
    expect(result.imageAltMissing, route).toEqual([]);
    expect(new Set(result.ids).size, route + ' duplicate IDs').toBe(result.ids.length);
    idsByRoute.set(route, new Set(result.ids));
    const origin = new URL(page.url()).origin;
    for (const href of result.anchors) {
      const url = new URL(href);
      if (url.origin !== origin) continue;
      const sources = destinations.get(href) ?? new Set();
      sources.add(route);
      destinations.set(href, sources);
    }
    for (const asset of result.assets) if (new URL(asset).origin === origin) assets.add(asset);
  }
  for (const [href, sources] of destinations) {
    const url = new URL(href);
    const ids = idsByRoute.get(url.pathname);
    if (!ids && !url.hash && /\.\w+$/.test(url.pathname)) { assets.add(href); continue; }
    const context = `${href} linked from ${[...sources].join(', ')}`;
    expect(ids, context).toBeDefined();
    if (url.hash) expect(ids!.has(decodeURIComponent(url.hash.slice(1))), context).toBe(true);
  }
  for (const asset of assets) {
    const response = await request.head(asset);
    expect(response.status(), asset).toBe(200);
    expect(response.headers()['content-type'], asset).not.toMatch(/text\/html/);
  }
});

for (const route of [...routes, '/missing-case-for-audit/']) {
  test(`automated accessibility audit of ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const violations = await page.evaluate(async () => {
      const auditor = (window as unknown as { axe: typeof axe }).axe;
      const result = await auditor.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      return result.violations.map(rule => ({ rule: rule.id, elements: rule.nodes.map(node => node.target) }));
    });
    expect(violations, route).toEqual([]);
  });
}
