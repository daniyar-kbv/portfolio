import { getImage } from 'astro:assets';

const sources = import.meta.glob<{ default: ImageMetadata }>([
  '../../public/assets/hero/*.png',
  '../../public/assets/projects/*/*.png',
  '../../public/assets/projects/*/banners/*.png',
]);

export async function originalImageMetadata(src: string) {
  const load = sources['../../public' + src];
  return load ? (await load()).default : undefined;
}

export async function responsiveImage(src: string, widths: number[], sizes: string) {
  const original = await originalImageMetadata(src);
  if (!original) return { src };
  const candidates = [...new Set(widths.map(width => Math.min(width, original.width)))];
  const images = await Promise.all(candidates.map(width =>
    getImage({ src: original, width, format: 'webp', quality: 82 })
  ));
  return {
    src: images[images.length - 1].src,
    srcset: images.map((image, i) => `${image.src} ${candidates[i]}w`).join(', '),
    sizes,
  };
}

export const bannerImage = (src: string) => responsiveImage(src, [640, 1280, 1920], '100vw');
export const cardImage = (src: string) => responsiveImage(src, [200, 400, 800], '(max-width: 640px) 60vw, 320px');
