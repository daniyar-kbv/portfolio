import { getImage } from 'astro:assets';

const sources = import.meta.glob<{ default: ImageMetadata }>([
  '../../public/assets/hero/*.png',
  '../../public/assets/projects/*/*.png',
  '../../public/assets/projects/*/banners/*.png',
  '../../public/assets/projects/*/banners/*.avif',
  '../../public/assets/profile/*.jpg',
]);

export async function originalImageMetadata(src: string) {
  const load = sources['../../public' + src];
  return load ? (await load()).default : undefined;
}

export async function responsiveImage(src: string, widths: number[], sizes: string) {
  const original = await originalImageMetadata(src);
  if (!original) return { src };
  const { width, height } = original;
  if (original.format === 'avif') return { src, width, height };
  const candidates = [...new Set(widths.map(width => Math.min(width, original.width)))];
  const images = await Promise.all(candidates.map(width =>
    getImage({ src: original, width, format: 'webp', quality: 82 })
  ));
  return {
    width,
    height,
    src: images[images.length - 1].src,
    srcset: images.map((image, i) => `${image.src} ${candidates[i]}w`).join(', '),
    sizes,
  };
}

export const bannerImage = (src: string) => responsiveImage(src, [640, 960, 1280, 1600, 1920], '100vw');

// Phone screenshots are roughly 1:2. Size the contained phone, not its grid cell.
const phoneSizes = {
  work: '80px',
  compact: '82px',
  featured: '(max-width: 640px) 114px, clamp(119px, 13vw, 164px)',
  service: '(max-width: 700px) 90px, 116px',
  lead: '114px',
};

export const cardImage = (src: string, slot: keyof typeof phoneSizes) =>
  responsiveImage(src, [84, 120, 168, 248, 352, 512], phoneSizes[slot]);
