import { expect, test } from '@playwright/test';

test('devices without installed SF Pro can decode each self-hosted font face', async ({ page }) => {
  await page.goto('/');
  const faces = await page.evaluate(async () => {
    const variants: string[] = [];
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        if (!rule.style.fontFamily.includes('Portfolio SF Pro Display')) continue;
        const source = rule.style.getPropertyValue('src').match(/url\([^)]+\)/)?.[0];
        if (!source) throw new Error('Missing web font for weight ' + rule.style.fontWeight);
        // Bypass locally installed fonts to exercise the same bytes a new visitor receives.
        const face = await new FontFace('Portfolio QA', source).load();
        if (face.status !== 'loaded') throw new Error('Could not decode ' + source);
        variants.push(rule.style.fontWeight + (rule.style.getPropertyValue('unicode-range') ? ' subset' : ' full'));
      }
    }
    return variants.sort();
  });
  expect(faces).toEqual(['400 full', '400 subset', '600 full', '600 subset', '700 full', '700 subset']);
});

test('resizing an open menu restores desktop links and resets the mobile disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto('/');
  const menu = page.locator('#site-primary-navigation');
  const toggle = page.locator('[data-nav-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.setViewportSize({ width: 901, height: 800 });
  await expect(toggle).toBeHidden();
  await expect(menu).toHaveJSProperty('inert', false);
  await expect(menu.getByRole('link', { name: 'Work', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toHaveJSProperty('inert', true);
  await toggle.click();
  await menu.getByRole('link', { name: 'Services' }).focus();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
});

test('a banner can be zoomed, dragged, reset and reopened at its original size', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/slackless/');
  const opener = page.getByRole('button', { name: 'Open SlackLess banner fullscreen' });
  await opener.click();
  const stage = page.locator('[data-lightbox-stage]');
  const image = page.locator('[data-lightbox-image]');
  const transform = () => image.evaluate(el => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return [matrix.a, matrix.e, matrix.f];
  });
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await stage.dblclick();
  await expect.poll(transform).toEqual([2, 0, 0]);
  const bounds = await stage.boundingBox();
  if (!bounds) throw new Error('The open banner has no visible stage');
  const x = Math.floor(bounds.x + bounds.width / 2);
  const y = Math.floor(bounds.y + bounds.height / 2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y + 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(transform).toEqual([2, 40, 20]);
  await stage.dblclick();
  await expect.poll(transform).toEqual([1, 0, 0]);
  await stage.hover();
  await page.mouse.wheel(0, -80);
  await expect.poll(transform).toEqual([1.25, 0, 0]);
  await page.getByRole('button', { name: 'Close fullscreen banner' }).click();
  await expect(opener).toBeFocused();
  await opener.click();
  await expect.poll(transform).toEqual([1, 0, 0]);
});
