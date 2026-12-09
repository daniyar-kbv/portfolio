import { expect, test } from '@playwright/test';

const serviceEntries = [
  ['mobile-app-development', 'iphone.gen3', 'uniclub'],
  ['mobile-backend-api-integration', 'server.rack', 'blackville'],
  ['ai-mobile-app-integration', 'wand.and.sparkles', 'hashtaggenerator'],
  ['workflow-automation', 'wrench.and.screwdriver', 'kaz-tour-telegram-bot'],
] as const;

test('the homepage and Services directory agree on service order, icons and destinations', async ({ page, request }) => {
  for (const [route, selector] of [['/', '#services .home-service-card'], ['/services/', '.service-panel']]) {
    await page.goto(route);
    const cards = page.locator(selector);
    await expect(cards).toHaveCount(serviceEntries.length);
    for (const [index, [service, icon, project]] of serviceEntries.entries()) {
      const card = cards.nth(index);
      const link = route === '/' ? card : card.getByRole('heading').getByRole('link');
      await expect(link).toHaveAttribute('href', `/services/${service}/`);
      const iconPath = `/assets/sf-symbols/${icon}.svg`;
      expect(await card.locator('.home-service-glyph-symbol').evaluate(node => getComputedStyle(node).maskImage)).toContain(iconPath);
      expect((await request.head(iconPath)).status()).toBe(200);
      if (route === '/services/') {
        await expect(card.getByRole('link')).toHaveCount(2);
        await expect(card.locator('.project-example a')).toHaveAttribute('href', `/projects/${project}/`);
      }
    }
  }
});

for (const [route, selector] of [
  ['/', '#selected-work .home-lead-project'],
  ['/', '#selected-work .home-featured-proof-card:not(.home-lead-project)'],
  ['/', '#selected-work .home-compact-proof-card'],
  ['/', '.home-explore-grid a'],
  ['/', '#services .home-service-card'],
  ['/services/', '.service-panel'],
  ['/work/', '.work-grid article'],
  ['/services/mobile-app-development/', '#service-proof > a'],
  ['/services/mobile-app-development/', '#more-work article'],
  ['/projects/slackless/', '.project-related-grid article'],
]) {
  test(`card state on ${route} in ${selector}`, async ({ page }) => {
    await page.goto(route);
    const card = page.locator(selector).first();
    const title = card.getByRole('heading').first();
    const link = await card.evaluate(node => node.matches('a')) ? card : card.getByRole('link').first();
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(card).toHaveCSS('transition-duration', '0.16s');
    await expect(title).toHaveCSS('transition-duration', '0.16s');
    await card.hover();
    await expect(title).toHaveCSS('color', 'rgb(255, 122, 26)');
    await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)');
    await page.mouse.move(0, 0);
    await expect(title).toHaveCSS('color', 'rgb(255, 255, 255)');
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(title).toHaveCSS('color', 'rgb(255, 122, 26)');
    await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)');
    await expect(link).toHaveCSS('outline-style', 'solid');
    if (route === '/services/') {
      const example = card.getByRole('link').last();
      await example.focus();
      await expect(example).toHaveCSS('outline-style', 'solid');
      await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -4)');
      await expect(title).toHaveCSS('color', 'rgb(255, 122, 26)');
    }
    await card.hover();
    await page.mouse.down();
    await expect(card).toHaveCSS('transform', 'matrix(0.995, 0, 0, 0.995, 0, 0)');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(card).toHaveCSS('transform', 'none');
    await expect(card).toHaveCSS('transition-duration', '0s');
    await expect(title).toHaveCSS('transition-duration', '0s');
    await expect(title).toHaveCSS('color', 'rgb(255, 122, 26)');
    await page.mouse.move(0, 0);
    await page.mouse.up();
  });
}
