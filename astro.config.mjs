import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';
import modified from './src/data/sitemap-lastmod.json' with { type: 'json' };

export default defineConfig({
  site: process.env.SITE_URL || 'https://dankurman.com',
  integrations: [
    tailwind(),
    mdx(),
    sitemap({
      serialize(item) {
        return { ...item, lastmod: modified[new URL(item.url).pathname] };
      },
    }),
  ],
});
