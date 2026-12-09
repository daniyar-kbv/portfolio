import { expect, test } from '@playwright/test';
import { siteContact } from '../../src/data/identity';
import { projectSlugs, routes } from './routes';

test.describe('static HTML', () => {
  test.use({ javaScriptEnabled: false });

  test('visitors can reach services, proof and contact with scripts disabled', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Services' }).click();
    await page.getByRole('link', { name: 'Blackville', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blackville');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
  });
});

// Discover projects from source, independently of both the Work cards and the sitemap.
for (const route of routes) {
  test(`visitor entry points and responsive layout on ${route}`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith('http://127.0.0.1:4321/') && response.status() >= 400)
        problems.push(`${response.status()} ${response.url()}`);
    });
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#content');
    const nav = page.getByRole('navigation', { name: 'Primary', includeHidden: true });
    expect(await nav.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))))
      .toEqual(['/', '/services/', '/work/', '/about/', route === '/' ? '/#contact' : '#contact']);
    const contact = main.locator('#contact');
    await expect(contact.getByRole('link', { name: /Email me about your project/ })).toHaveAttribute('href', `mailto:${siteContact.email}`);
    await expect(contact.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', siteContact.linkedin.url);
    for (const width of [320, 390, 900, 901, 1512]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${route} at ${width}px`).toBe(width);
      await expect(page.locator('[data-nav-toggle]')).toBeVisible({ visible: width <= 900 });
      await expect(nav).toBeVisible({ visible: width > 900 });
    }
    expect(problems).toEqual([]);
  });
}

test('a hiring lead can find team leadership and contact Dan from that case study', async ({ page }) => {
  await page.goto('/');
  await page.locator('main').getByRole('link', { name: 'About & Experience', exact: true }).click();
  await page.getByRole('link', { name: 'Read the AirbaFresh case study' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AirbaFresh');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/projects\/airbafresh\/#contact$/);
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
});

test('a client can follow a service example, return to Work and find every project once', async ({ page }) => {
  await page.goto('/services/');
  await page.getByRole('link', { name: 'Blackville', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blackville');
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/work\/$/);
  const links = await page.locator('.work-grid a').evaluateAll(elements => elements.map(a => a.getAttribute('href')));
  expect(links.slice(0, 3)).toEqual(['/projects/uniclub/', '/projects/airbafresh/', '/projects/slackless/']);
  expect(links.sort()).toEqual(projectSlugs.map(slug => `/projects/${slug}/`));
  const groups = page.getByRole('navigation', { name: 'Project groups' }).getByRole('link');
  for (const link of await groups.all()) {
    const hash = await link.getAttribute('href');
    expect(hash).toMatch(/^#[\w-]+$/);
    await link.click();
    await expect(page.locator(hash!).getByRole('heading', { level: 2 })).toBeInViewport();
  }
});

test('legacy homepage bookmarks still reach the correct Work group', async ({ page }) => {
  for (const [fragment, destination] of Object.entries({
    flagship: 'uniclub', production: 'uniclub', backend: 'blackville',
    legacy: 'blackville', ai: 'apprevshare-ios-sdk',
  })) {
    await page.goto('/#' + fragment);
    await expect(page).toHaveURL(new RegExp('/work/#' + destination + '$'));
    await expect(page.locator('#' + destination).getByRole('heading', { level: 2 })).toBeInViewport();
  }
});

test('an unknown route offers working homepage and contact recovery', async ({ page }) => {
  const response = await page.goto('/missing-portfolio-case-study/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.getByRole('link', { name: 'Back to homepage' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await page.getByRole('main').getByRole('link', { name: 'Contact' }).click();
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
});
