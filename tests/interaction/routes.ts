import { readdirSync } from 'node:fs';
import { services } from '../../src/data/services';

export const projectSlugs = readdirSync(new URL('../../src/content/projects/', import.meta.url))
  .filter(name => name.endsWith('.mdx'))
  .map(name => name.slice(0, -4))
  .sort();

export const routes = [
  '/', '/work/', '/about/', '/services/',
  ...services.map(service => `/services/${service.slug}/`),
  ...projectSlugs.map(slug => `/projects/${slug}/`),
];
