import { expect, test, type Page } from '@playwright/test';
import { services, servicePath } from '../../src/data/services';

function tabThroughControls(page: Page, backwards = false) {
  // With default macOS WebKit preferences, Option+Tab visits all links and controls.
  const option = process.platform === 'darwin' && page.context().browser()?.browserType().name() === 'webkit';
  return page.keyboard.press((option ? 'Alt+' : '') + (backwards ? 'Shift+Tab' : 'Tab'));
}

test('a keyboard user can switch between all three guide maps', async ({ page, browserName }) => {
  await page.goto('/projects/mountainxperience-tracking');
  const standard = page.getByRole('radio', { name: 'Google Maps', exact: true });
  const satellite = page.getByRole('radio', { name: 'Google Satellite', exact: true });
  const leisure = page.getByRole('radio', { name: 'Ordnance Survey', exact: true });
  await expect(satellite).toBeChecked();
  await satellite.focus();
  await page.keyboard.press('ArrowRight');
  await expect(leisure).toBeChecked();
  await expect(page.getByAltText(/orange contour lines/)).toBeVisible();
  if (browserName === 'webkit') {
    await page.keyboard.press('ArrowLeft');
    await expect(satellite).toBeChecked();
    await page.keyboard.press('ArrowLeft');
  } else {
    await page.keyboard.press('ArrowRight');
  }
  await expect(standard).toBeChecked();
  await expect(page.getByAltText(/Alex, Morgan and Sam/)).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(satellite).toBeChecked();
  await expect(page.getByAltText(/Alex, Morgan and Sam/)).toBeHidden();
  await expect(page.getByAltText(/orange contour lines/)).toBeHidden();
});

test('Reduce Motion switches map layers immediately inside the same frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/mountainxperience-tracking');
  const comparison = page.locator('#route-maps');
  const phone = comparison.locator('.phone');
  const frameBounds = () => phone.evaluate(node => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { left: x + window.scrollX, top: y + window.scrollY, width, height };
  });
  const frame = await frameBounds();
  await comparison.getByRole('radio', { name: 'Ordnance Survey' }).check();
  await expect(comparison.getByAltText(/orange contour lines/)).toHaveCSS('opacity', '1');
  await expect(comparison.getByAltText(/rocky hillside/)).toBeHidden();
  expect(await frameBounds()).toEqual(frame);
  expect(await comparison.locator('.map-options').evaluate(node =>
    getComputedStyle(node, '::before').transitionDuration)).toBe('0s');
  await expect(comparison.getByAltText(/orange contour lines/)).toHaveCSS('transition-duration', '0s');
});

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

test('Services cards ease their lift and use the same title color on hover and keyboard focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/services/');
  const card = page.locator('.service-panel').first();
  const title = card.getByRole('heading').getByRole('link');
  const orange = 'rgb(255, 122, 26)';
  await expect(title).toHaveCSS('color', 'rgb(255, 255, 255)');
  await card.hover();
  await expect(card).toHaveCSS('transition-property', 'transform');
  await expect(card).not.toHaveCSS('transition-duration', '0s');
  await expect(title).toHaveCSS('color', orange);
  await page.mouse.move(0, 0);
  await title.focus();
  await expect(title).toHaveCSS('color', orange);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveCSS('transform', 'none');
  await expect(card.getByRole('heading')).toHaveCSS('transition-duration', '0s');
});

test('standalone links move the chevron while underlined prose links keep punctuation together', async ({ page }) => {
  for (const path of ['/', '/about/', '/work/', '/services/', '/services/mobile-app-development/']) {
    await page.goto(path);
    const link = page.locator('main a.text-link').first();
    const chevron = () => link.evaluate(node => getComputedStyle(node, '::after').translate);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await link.hover();
    await expect(link).toHaveCSS('color', 'rgb(255, 122, 26)');
    await expect.poll(chevron).toBe('2px');
    await page.mouse.move(0, 0);
    await link.focus();
    await expect.poll(chevron).toBe('2px');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(chevron).toBe('none');
    await expect(link).toHaveCSS('transition-duration', '0s');
  }
  for (const path of ['/about/', '/projects/uniclub/']) {
    await page.goto(path);
    const links = page.locator('.prose-link, .case-study-content a');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveCSS('text-decoration-line', 'underline');
      expect(await link.evaluate(node => getComputedStyle(node, '::after').content)).toBe('none');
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
  await tabThroughControls(page);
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

    await tabThroughControls(page);
  }

  await expect(openButton).toBeFocused();
  return openButton;
}

test('fullscreen banner has no entrance animation with Reduce Motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSlackLessProject(page);
  await page.getByRole('button', { name: 'Open SlackLess banner fullscreen' }).click();
  const dialog = page.getByRole('dialog', { name: 'SlackLess banner fullscreen' });
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await expect(dialog.locator('.project-lightbox-stage')).toHaveCSS('animation-name', 'none');
  expect(await dialog.evaluate(node => getComputedStyle(node, '::backdrop').animationName)).toBe('none');
});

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
  const viewerImage = page.locator('[data-lightbox-image]');
  await expect(viewerImage).not.toHaveAttribute('src', /.+/);
  await webDot.click();
  await expect(webDot).toHaveAttribute('aria-current', 'true');
  await expect(viewerImage).not.toHaveAttribute('src', /.+/);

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
  await viewport.scrollIntoViewIfNeeded();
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

test('a video hero respects Reduce Motion on load and while playing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/driver-drowsiness-detection/');
  const hero = page.locator('.project-hero video');
  await expect(hero).not.toHaveAttribute('autoplay', /.*/);
  await expect(hero).toHaveAttribute('poster', /.+/);
  await expect(hero).toHaveJSProperty('paused', true);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => hero.evaluate(video => (video as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero).toHaveJSProperty('paused', true);
});

test('only the visible Driver Drowsiness video autoplays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects/driver-drowsiness-detection/');
  const hero = page.locator('.project-hero video');
  const preview = page.locator('video[data-banner-media]');
  const fullscreen = page.locator('[data-lightbox-video]');
  await expect(hero).toHaveJSProperty('paused', false);
  await expect(preview).toHaveJSProperty('paused', true);
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).toHaveJSProperty('paused', false);
  await expect(hero).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: 'Open Driver Drowsiness Detection demo video fullscreen' }).click();
  await expect(fullscreen).toHaveJSProperty('paused', false);
  await expect(preview).toHaveJSProperty('paused', true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(fullscreen).toHaveJSProperty('paused', true);
  await page.keyboard.press('Escape');
  await expect(preview).toHaveJSProperty('paused', true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(preview).toHaveJSProperty('paused', false);
  await expect(fullscreen).toHaveJSProperty('paused', true);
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
  await expect(page.locator('#site-primary-navigation')).toHaveJSProperty('inert', true);
  await expect(navigation).toBeHidden();

  await toggle.click();
  await navigation.getByRole('link', { name: 'Contact' }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).toBeHidden();
});

test('Reduce Motion makes mobile navigation and homepage title changes instant', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const menu = page.locator('#site-primary-navigation');
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(menu).toHaveCSS('transition-duration', '0s');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCSS('visibility', 'hidden');
  await expect(menu).toHaveCSS('transition-duration', '0s');
  for (const section of ['#projects', '#services']) {
    await expect(page.locator(section + ' a h3').first()).toHaveCSS('transition-duration', '0s');
  }
});

test('a collapsed mobile menu skips its links during keyboard navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation menu' });
  await toggle.focus();
  await tabThroughControls(page);
  await expect(page.locator('#site-primary-navigation :focus')).toHaveCount(0);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await tabThroughControls(page);
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Home' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
});

test('mobile navigation can be opened from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });

  const toggle = page.getByRole('button', { name: 'Open navigation menu' });

  for (let index = 0; index < 6; index += 1) {
    if (await toggle.evaluate((button) => button === document.activeElement).catch(() => false)) {
      break;
    }

    await tabThroughControls(page);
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
  await expect(navigation).toBeHidden();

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

  await tabThroughControls(page, true);
  await expect(resetButton).toBeFocused();

  await tabThroughControls(page, true);
  await expect(zoomInButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveAttribute('style', /scale\(1\.25\)/);

  // Panning is bounded by the dimensions of the on-demand fullscreen image.
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect(image).toHaveAttribute('style', /translate3d\(-[\d.]+px, -[\d.]+px,/);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  await expect(image).toHaveAttribute('style', /translate3d\(0px, 0px,/);

  await tabThroughControls(page, true);
  await expect(zoomOutButton).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(image).toHaveAttribute('style', /scale\(1\)/);

  await tabThroughControls(page);
  await tabThroughControls(page);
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
