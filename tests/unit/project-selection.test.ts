import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createProjectLookup,
  selectProjectCardImage, resolveProjectGallery, selectRelatedProjects,
  shouldRenderProjectLinks, type ProjectEntry,
} from '../../src/lib/projects';
import { isRenderableMediaRef, getRenderableMediaType } from '../../src/lib/media';
import { siteAssets } from '../../src/data/assets';
import { absoluteUrl } from '../../src/lib/seo';

function project(slug: string, overrides: Partial<ProjectEntry['data']> = {}): ProjectEntry {
  // Selection only consumes frontmatter. MDX rendering is covered in the built site.
  return { slug, data: { links: [], relatedProjectSlugs: [], ...overrides } } as ProjectEntry;
}

test('curated project references keep editorial order and report the referring page on a miss', () => {
  const one = project('one');
  const two = project('two');
  const requireProject = createProjectLookup([one, two], '/work/');
  assert.deepEqual(['two', 'one'].map(requireProject), [two, one]);
  assert.throws(() => ['two', 'typo'].map(requireProject), {
    message: 'Missing project "typo" referenced by /work/',
  });
});

test('curated related work keeps its order and rejects missing, repeated and self references', () => {
  const one = project('one');
  const two = project('two');
  const select = (slugs: string[]) => {
    const current = project('current', { relatedProjectSlugs: slugs });
    return selectRelatedProjects(current, [current, one, two]);
  };
  assert.deepEqual(select(['two', 'one']), [two, one]);
  assert.deepEqual(select([]), []);
  assert.throws(() => select(['one', 'missing']), {
    message: 'Missing project "missing" referenced by /projects/current/',
  });
  for (const invalid of [['one', 'one'], ['current']]) {
    assert.throws(() => select(invalid), /Invalid related projects for current/);
  }
});

test('project cards prefer thumbnails, then banners, then the first screenshot', () => {
  const screenshot = { screenshots: ['/assets/screen.webp'] };
  const image = { ...screenshot, image: '/assets/banner.png' };
  assert.equal(selectProjectCardImage(project('p', { ...image, thumbnail: '/assets/card.png' })), '/assets/card.png');
  assert.equal(selectProjectCardImage(project('p', image)), '/assets/banner.png');
  assert.equal(selectProjectCardImage(project('p', screenshot)), '/assets/screen.webp');
  assert.equal(selectProjectCardImage(project('p')), null);
});

test('walkthroughs honor opt-out, alternate media, explicit order and legacy-only records', () => {
  const fallback = { showMediaBanner: true, thumbnail: '/assets/thumb.png' };
  const video = '/assets/demo.mp4';
  const image = '/assets/one.png';
  const p = project('p', {
    ...fallback, banners: ['wix:image://old', video, image], bannerCaptions: { [image]: 'Still frame' },
    bannerAlts: { [image]: 'Model scores', [video]: 'Detection demo' },
  });
  const gallery = resolveProjectGallery(p);
  assert.deepEqual(gallery.slides.map(slide => slide.alt), ['Detection demo', 'Model scores']);
  assert.deepEqual(gallery.slides.map(({ src, type, caption }) => [src, type, caption]), [
    [video, 'video', undefined], [image, 'image', 'Still frame'],
  ]);
  assert.equal(gallery.hero, gallery.slides[0]);
  assert.equal(gallery.poster, image);
  const resolve = (data: Partial<ProjectEntry['data']>) => resolveProjectGallery(project('p', { ...fallback, ...data }));
  assert.equal(resolve({ banners: [] }).hero.src, '/assets/thumb.png');
  assert.equal(resolve({ image }).hero.src, image);
  for (const data of [{ showMediaBanner: false }, { banners: ['wix:image://old'] }]) {
    const empty = resolve(data);
    assert.deepEqual(empty.slides, []);
    assert.equal(empty.hero.src, siteAssets.heroImage);
  }
  assert.equal(resolve({ banners: [video] }).poster, siteAssets.heroImage);
  assert.equal(shouldRenderProjectLinks(p), false);
  assert.equal(shouldRenderProjectLinks(project('p', { links: [{ type: 'Website', label: 'Demo', url: 'https://example.org' }] })), true);
});

test('media references distinguish portable images, video URLs and unrenderable legacy values', () => {
  for (const value of [undefined, null, '', '   ', 'wix:image://old', 'wix:video://old']) {
    assert.equal(isRenderableMediaRef(value), false);
  }
  for (const value of ['/assets/a.png', './a.png', '../a.png', 'demo.png', 'https://example.org/a.png']) {
    assert.equal(isRenderableMediaRef(value), true);
    assert.equal(getRenderableMediaType(value), 'image');
  }
  for (const suffix of ['.MP4?v=1', '.mov#clip', '.webm', '.m4v']) {
    assert.equal(getRenderableMediaType('/assets/demo' + suffix), 'video');
  }
});

test('absolute SEO URLs use the configured origin for local paths and preserve external URLs', () => {
  const origin = new URL('https://preview.example.org');
  assert.equal(absoluteUrl('/projects/uniclub/', origin), 'https://preview.example.org/projects/uniclub/');
  assert.equal(absoluteUrl('https://media.example.org/image.png', origin), 'https://media.example.org/image.png');
  assert.equal(absoluteUrl(undefined, origin), undefined);
});
