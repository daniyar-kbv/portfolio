import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { projectSlugs } from './routes';

type ProjectMedia = {
  showMediaBanner: boolean;
  image?: string;
  thumbnail?: string;
  banners?: string[];
  bannerCaptions?: Record<string, string>;
};

for (const slug of projectSlugs) {
  test(`the walkthrough presents the authored media for ${slug}`, async ({ page }) => {
    const file = new URL(`../../src/content/projects/${slug}.mdx`, import.meta.url);
    const media: ProjectMedia = JSON.parse(readFileSync(file, 'utf8').split('\n---')[0].slice(3));
    const fallback = media.image || media.thumbnail;
    const originals = media.banners?.length ? media.banners : fallback ? [fallback] : [];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/projects/${slug}/`);
    const slides = page.locator('[data-banner-slide]');
    if (!media.showMediaBanner) {
      await expect(slides).toHaveCount(0);
      await expect(page.locator('[data-lightbox-dialog]')).toHaveCount(0);
      return;
    }
    expect(originals.length).toBeGreaterThan(0);
    await expect(slides).toHaveCount(originals.length);
    const dots = page.locator('[data-banner-dot]');
    const multiple = originals.length > 1;
    await expect(dots).toHaveCount(multiple ? originals.length : 0);
    const active = page.locator('[data-banner-slide][tabindex="0"]:not([aria-hidden="true"])');
    for (const [index, original] of originals.entries()) {
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute('data-banner-index', String(index));
      const caption = media.bannerCaptions?.[original];
      if (caption) {
        await expect(active).toContainText(caption);
        await expect(active.and(page.getByRole('button', { name: caption }))).toHaveCount(1);
        await expect(active).toHaveAccessibleName(/Open .+ fullscreen$/);
      }
      if (multiple) await expect(dots.nth(index)).toHaveAttribute('aria-current', 'true');
      await active.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const viewer = dialog.locator('img:visible, video:visible');
      await expect(viewer).toHaveAttribute('src', original);
      const description = await active.getAttribute('aria-description');
      expect(description).toBeTruthy();
      await expect(active).toHaveAccessibleDescription(description!);
      if (await viewer.evaluate(el => el.tagName === 'IMG')) {
        await expect(active.locator('img')).toHaveAttribute('alt', description!);
        await expect(viewer).toHaveAttribute('alt', description!);
        await expect.poll(() => viewer.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      } else {
        await expect(viewer).toHaveAttribute('aria-label', description!);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(active).toBeFocused();
      if (multiple) await page.locator('[data-banner-next]').click();
    }
    if (multiple) {
      await expect(active).toHaveAttribute('data-banner-index', '0');
      await page.locator('[data-banner-prev]').click();
      await expect(active).toHaveAttribute('data-banner-index', String(originals.length - 1));
    }
  });
}
