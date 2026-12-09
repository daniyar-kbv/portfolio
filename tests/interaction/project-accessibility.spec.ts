import { expect, test, type Page } from '@playwright/test';
import { services, servicePath } from '../../src/data/services';

test('service pages remain readable and reachable across screen sizes', async ({ page }) => {
  for (const width of [320, 390, 834, 1512]) {
    await page.setViewportSize({ width, height: 900 });
    for (const service of services) {
      await page.goto(servicePath(service.slug), { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(service.heading);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator('#service-proof img')).toBeVisible();
      await expect(page.locator('.landing-hero a')).toHaveAttribute('href', /^mailto:/);
      if (width <= 900) await page.getByRole('button', { name: 'Open navigation menu' }).click();
      const contactLink = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact', exact: true });
      await contactLink.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#contact$/);
      await expect(page.locator('#contact').getByRole('link', { name: /^Email me about your project/ })).toBeInViewport();
    }
  }
});

test('homepage service cards link directly to four service pages', async ({ page }) => {
  await page.goto('/#services');
  const links = page.locator('#services a');
  const slugs = ['mobile-app-development', 'mobile-backend-api-integration', 'ai-mobile-app-integration', 'workflow-automation'];
  await expect(links).toHaveCount(slugs.length);
  for (const [index, slug] of slugs.entries()) {
    await expect(links.nth(index)).toHaveAttribute('href', servicePath(slug));
  }
});

test('service directory links navigate to their matching page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const service of services) {
    await page.goto('/services/', { waitUntil: 'domcontentloaded' });
    await page.locator('main').locator(`a[href="${servicePath(service.slug)}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${servicePath(service.slug)}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(service.heading);
  }
});

test('service card padding opens the service and the project link is a separate tab stop', async ({ page }) => {
  await page.goto('/services/');
  const card = page.locator('#mobile-app-development');
  const links = card.getByRole('link');
  await expect(links).toHaveCount(2);
  await card.click({ position: { x: 12, y: 12 } });
  await expect(page).toHaveURL(/\/services\/mobile-app-development\/$/);
  await page.goBack();
  await links.first().focus();
  await page.keyboard.press('Tab');
  await expect(links.last()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/projects\/uniclub\/?$/);
});

test('Services header Contact jumps to the directory contact section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/services/');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/services\/#contact$/);
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
});

async function openSlackLessProject(page: Page) {
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.goto('/projects/slackless', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Open SlackLess banner fullscreen' })).toBeVisible();
}

async function focusBannerOpenButton(page: Page) {
  const openButton = page.getByRole('button', { name: 'Open SlackLess banner fullscreen' });

  for (let index = 0; index < 16; index += 1) {
    if (await openButton.evaluate((button) => button === document.activeElement).catch(() => false)) {
      return openButton;
    }

    await page.keyboard.press('Tab');
  }

  await expect(openButton).toBeFocused();
  return openButton;
}

test('project banner opens with Enter and returns focus after Escape', async ({ page }) => {
  await openSlackLessProject(page);

  const openButton = await focusBannerOpenButton(page);
  const dialog = page.getByRole('dialog', { name: 'SlackLess banner fullscreen' });

  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close fullscreen banner' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(openButton).toBeFocused();
});

test('homepage and project pages do not overflow horizontally on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of [
    '/',
    '/projects/slackless',
    '/projects/devicecluster',
    '/projects/swiftnetworkrouting',
    '/projects/uniclub',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' });

    await expect
      .poll(() =>
        page.evaluate(() => ({
          viewportWidth: window.innerWidth,
          documentWidth: document.documentElement.scrollWidth,
        })),
      )
      .toEqual({ viewportWidth: 390, documentWidth: 390 });
  }
});

test('homepage does not overflow horizontally at tablet nav breakpoint', async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/', { waitUntil: 'networkidle' });

  await expect
    .poll(() =>
      page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      })),
    )
    .toEqual({ viewportWidth: 834, documentWidth: 834 });
});

test('project banner carousel switches slides and opens the active banner fullscreen', async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.goto('/projects/uniclub', { waitUntil: 'domcontentloaded' });

  const webDot = page.getByRole('button', { name: 'Show UniClub web banner' });
  await webDot.click();
  await expect(webDot).toHaveAttribute('aria-current', 'true');

  const openWebBannerButton = page.getByRole('button', { name: 'Open UniClub web banner fullscreen' });
  await expect(openWebBannerButton).toBeVisible();
  await openWebBannerButton.click();

  const dialog = page.getByRole('dialog', { name: 'UniClub banner fullscreen' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('[data-lightbox-image]')).toHaveAttribute('src', /banners\/web\.png/);

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(openWebBannerButton).toBeFocused();
});

test('project banner carousel supports pointer swipe between slides', async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.goto('/projects/uniclub', { waitUntil: 'domcontentloaded' });

  const viewport = page.locator('[data-banner-viewport]');
  const box = await viewport.boundingBox();
  if (!box) {
    throw new Error('Expected UniClub banner carousel viewport to have visible bounds.');
  }

  await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.5);
  await page.mouse.up();

  await expect(page.getByRole('button', { name: 'Show UniClub web banner' })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('project banner carousel supports video demo slides', async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.goto('/projects/driver-drowsiness-detection', { waitUntil: 'domcontentloaded' });

  const openDemoButton = page.getByRole('button', {
    name: 'Open Driver Drowsiness Detection demo video fullscreen',
  });
  await expect(openDemoButton).toBeVisible();
  await expect(page.locator('[data-banner-slide]').first()).toHaveAttribute('data-banner-type', 'video');

  await openDemoButton.click();

  const dialog = page.getByRole('dialog', { name: 'Driver Drowsiness Detection banner fullscreen' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('[data-lightbox-video]')).toHaveAttribute('src', /banners\/demo\.mp4/);
  await expect(page.locator('[data-lightbox-video]')).toBeVisible();
  await expect(page.locator('[data-lightbox-image]')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Zoom in' })).toBeHidden();
});

test('mobile navigation opens, closes with Escape, and closes after link selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const toggle = page.getByRole('button', { name: 'Open navigation menu' });
  const navigation = page.getByRole('navigation', { name: 'Primary' });

  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();

  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(navigation).toHaveClass(/is-open/);
  const servicesLink = navigation.getByRole('link', { name: 'Services' });
  await expect(servicesLink).toBeVisible();

  const navBox = await navigation.boundingBox();
  const servicesBox = await servicesLink.boundingBox();
  if (!navBox || !servicesBox) {
    throw new Error('Expected mobile navigation and Services link to have visible bounds.');
  }
  expect(servicesBox.x - navBox.x).toBeLessThan(24);

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).not.toHaveClass(/is-open/);

  await toggle.click();
  await navigation.getByRole('link', { name: 'Contact' }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).not.toHaveClass(/is-open/);
});

test('mobile navigation can be opened from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const toggle = page.getByRole('button', { name: 'Open navigation menu' });

  for (let index = 0; index < 6; index += 1) {
    if (await toggle.evaluate((button) => button === document.activeElement).catch(() => false)) {
      break;
    }

    await page.keyboard.press('Tab');
  }

  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('tablet navigation uses the disclosure menu before desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1112 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const toggle = page.getByRole('button', { name: 'Open navigation menu' });
  const navigation = page.getByRole('navigation', { name: 'Primary' });

  await expect(toggle).toBeVisible();
  await expect(navigation).not.toHaveClass(/is-open/);

  await toggle.click();
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(navigation).toHaveClass(/is-open/);
});

test('project banner opens with Space and exposes zoom controls to keyboard users', async ({ page }) => {
  await openSlackLessProject(page);

  await focusBannerOpenButton(page);
  await page.keyboard.press('Space');

  const image = page.locator('[data-lightbox-image]');
  const closeButton = page.getByRole('button', { name: 'Close fullscreen banner' });
  const resetButton = page.getByRole('button', { name: 'Reset zoom' });
  const zoomInButton = page.getByRole('button', { name: 'Zoom in' });
  const zoomOutButton = page.getByRole('button', { name: 'Zoom out' });

  await expect(closeButton).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(resetButton).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(zoomInButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveAttribute('style', /scale\(1\.25\)/);

  await page.keyboard.press('Shift+Tab');
  await expect(zoomOutButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveAttribute('style', /scale\(1\)/);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(resetButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveAttribute('style', /scale\(1\)/);
});

test('reduced motion keeps parallax images still', async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/slackless', { waitUntil: 'domcontentloaded' });
  const parallaxImage = page.locator('[data-parallax-image]').first();

  await expect(parallaxImage).toBeVisible();
  await expect(parallaxImage).toHaveCSS('transform', 'none');
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(100);
  await expect(parallaxImage).toHaveCSS('transform', 'none');
  await expect
    .poll(() => parallaxImage.evaluate((image) => image.style.getPropertyValue('--parallax-y')))
    .toBe('0px');
});
