import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { services, servicePath } from '../../src/data/services';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const distDir = path.join(repoRoot, 'dist');
const projectsDistDir = path.join(distDir, 'projects');
const failures: string[] = [];
const siteUrl = new URL(process.env.SITE_URL || 'https://dankurman.com');
const url = (route: string) => new URL(route, siteUrl).href;
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function addFailure(scope: string, message: string) {
  failures.push(`${scope}: ${message}`);
}

async function readBuiltHtml(scope: string, relativePath: string): Promise<string> {
  try {
    const html = await readFile(path.join(distDir, relativePath), 'utf8');
    // Astro uses numeric entities in attributes and named entities in text.
    return html.replace(/&#38;/g, '&amp;').replace(/&#34;/g, '&quot;');
  } catch (error) {
    addFailure(scope, `unable to read ${relativePath}: ${error instanceof Error ? error.message : String(error)}`);
    return '';
  }
}

function expectIncludes(scope: string, html: string, expected: string, message: string) {
  if (!html.includes(expected)) {
    addFailure(scope, message);
  }
}

function parseJsonLd(scope: string, html: string): Array<Record<string, unknown>> {
  const scripts = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g));

  if (scripts.length === 0) {
    addFailure(scope, 'missing application/ld+json script');
    return [];
  }

  const nodes: Array<Record<string, unknown>> = [];

  for (const [, source] of scripts) {
    try {
      const parsed = JSON.parse(source);
      const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      nodes.push(...graph.filter((node: unknown): node is Record<string, unknown> => Boolean(node)));
    } catch (error) {
      addFailure(scope, `invalid JSON-LD: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return nodes;
}

function hasJsonLdType(nodes: Array<Record<string, unknown>>, type: string): boolean {
  return nodes.some((node) => node['@type'] === type);
}

function assertHomepageSeo(html: string) {
  const scope = 'dist/index.html';
  expectIncludes(
    scope,
    html,
    '<title>Dan Kurman | Senior Mobile Developer for iOS and Android</title>',
    'homepage title template is missing',
  );
  expectIncludes(
    scope,
    html,
    '<meta name="description" content="Explore Dan Kurman’s work across mobile design, iOS and Android development, backend integration, and engineering leadership. Open to contract work and employment.">',
    'homepage meta description is missing',
  );
  expectIncludes(scope, html, `<link rel="canonical" href="${url('/')}">`, 'homepage canonical is missing');
  expectIncludes(scope, html, 'Senior Mobile App Developer · Native iOS Specialist', 'approved role label is missing');
  expectIncludes(scope, html, 'I build mobile apps and lead development on existing products.', 'approved hero headline is missing');
  expectIncludes(scope, html, 'Open to contract work and employment.</p>', 'hero availability line is missing');
  expectIncludes(scope, html, 'Native iOS is my deepest specialty.', 'native specialization is missing');
  const serviceCards = html.match(/<section id="services"[\s\S]*?<\/section>/)?.[0] || '';
  for (const slug of ['mobile-app-development', 'mobile-backend-api-integration', 'ai-mobile-app-integration', 'workflow-automation']) {
    expectIncludes(scope, serviceCards, `href="${servicePath(slug)}"`, `missing homepage link to ${slug}`);
  }
  const hero = html.match(/<section class="home-hero"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
  expectIncludes(scope, hero, 'href="/about/"', 'missing hero link to About & Experience');
  const selectedWork = html.match(/<section id="selected-work"[\s\S]*?<\/section>/)?.[0] || '';
  for (const [image] of selectedWork.matchAll(/<img\b[^>]*>/g)) {
    const alt = image.match(/\salt(?:="([^"]*)")?(?=[\s>])/);
    if (!alt || /\.(png|jpe?g|webp)\b/i.test(alt[1] ?? '')) addFailure(scope, 'selected-work thumbnail has missing or filename alt text');
  }
  expectIncludes(scope, html, 'href="/assets/favicon/favicon-32.png" type="image/png" sizes="32x32"', '32px favicon link is missing');
  expectIncludes(scope, html, 'href="/assets/favicon/favicon-96.png" type="image/png" sizes="96x96"', '96px favicon link is missing');
  expectIncludes(scope, html, 'href="/assets/favicon/apple-touch-icon.png" sizes="180x180"', 'Apple touch icon link is missing');
  expectIncludes(scope, html, 'property="og:image:width" content="2098"', 'Open Graph image width is missing');
  expectIncludes(scope, html, 'property="og:image:height" content="1986"', 'Open Graph image height is missing');
  expectIncludes(scope, html, 'property="og:image:type" content="image/png"', 'Open Graph image type is missing');

  const nodes = parseJsonLd(scope, html);
  for (const type of ['Person', 'ProfilePage', 'WebSite']) {
    if (!hasJsonLdType(nodes, type)) {
      addFailure(scope, `JSON-LD graph is missing ${type}`);
    }
  }
}

function assertProjectSeo(html: string) {
  const scope = 'dist/projects/blackville/index.html';
  expectIncludes(
    scope,
    html,
    '<title>Blackville Case Study | iOS Marketplace Launch and Checkout Rebuild | Dan Kurman</title>',
    'project title template is missing',
  );
  expectIncludes(
    scope,
    html,
    `<link rel="canonical" href="${url('/projects/blackville/')}">`,
    'project canonical is missing',
  );

  const nodes = parseJsonLd(scope, html);
  for (const type of ['CreativeWork', 'BreadcrumbList']) {
    if (!hasJsonLdType(nodes, type)) {
      addFailure(scope, `JSON-LD graph is missing ${type}`);
    }
  }
}

async function assertServiceSeo(homepageHtml: string) {
  const expectedSlugs = [
    'mobile-app-development', 'ios-app-development', 'app-rescue-modernization',
    'storekit-payments-monetization', 'mobile-backend-api-integration', 'ai-mobile-app-integration', 'workflow-automation',
  ];
  const actualSlugs = services.map((service) => service.slug);
  if (actualSlugs.length !== expectedSlugs.length || expectedSlugs.some((slug) => !actualSlugs.includes(slug))) {
    addFailure('services', 'the approved service routes must exist exactly once');
  }
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const sitemapFiles = (await readdir(distDir)).filter((file) => /^sitemap-\d+\.xml$/.test(file));
  const sitemap = (await Promise.all(sitemapFiles.map((file) => readFile(path.join(distDir, file), 'utf8')))).join('');
  const sitemapUrls = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]));
  const homepageServices = await readBuiltHtml('services', 'services/index.html');
  expectIncludes('homepage', homepageHtml, 'href="/services/"', 'missing Services hub');

  for (const service of services) {
    const scope = `services/${service.slug}/index.html`;
    const html = await readBuiltHtml(scope, scope);
    const canonical = url(servicePath(service.slug));
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] || '';
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1] || '';
    if (!title || titles.has(title)) addFailure(scope, 'missing or duplicate rendered title');
    if (!description || descriptions.has(description)) addFailure(scope, 'missing or duplicate rendered description');
    titles.add(title);
    descriptions.add(description);
    expectIncludes(scope, html, `<title>${escapeHtml(service.seoTitle)}</title>`, 'wrong service title');
    expectIncludes(scope, html, `<meta name="description" content="${escapeHtml(service.description)}">`, 'wrong service description');
    expectIncludes(scope, html, `<link rel="canonical" href="${canonical}">`, 'wrong service canonical');
    expectIncludes(scope, html, `property="og:url" content="${canonical}"`, 'wrong Open Graph URL');
    for (const [attribute, key, value] of [
      ['property', 'og:title', service.seoTitle], ['property', 'og:description', service.description],
      ['name', 'twitter:title', service.seoTitle], ['name', 'twitter:description', service.description],
    ]) {
      expectIncludes(scope, html, `${attribute}="${key}" content="${escapeHtml(value)}"`, `missing ${key}`);
    }
    expectIncludes(scope, html, 'name="twitter:card" content="summary_large_image"', 'missing Twitter card');
    const headings = Array.from(html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g));
    if (headings.length !== 1 || headings[0][1] !== escapeHtml(service.heading)) addFailure(scope, 'expected one descriptive H1');
    expectIncludes(scope, homepageServices, `href="${servicePath(service.slug)}"`, 'homepage card does not link to the service');
    if (!sitemapUrls.has(canonical)) addFailure(scope, 'service canonical is missing from the sitemap');

    const nodes = parseJsonLd(scope, html);
    const serviceNode = nodes.find((node) => node['@type'] === 'Service');
    const provider = serviceNode?.provider as Record<string, unknown> | undefined;
    if (serviceNode?.url !== canonical || serviceNode?.['@id'] !== `${canonical}#service` ||
        serviceNode?.name !== service.title || serviceNode?.description !== service.description ||
        provider?.['@id'] !== `${url('/')}#person` || provider?.name !== 'Daniyar Kurmanbayev' || provider?.alternateName !== 'Dan Kurman') {
      addFailure(scope, 'Service schema or provider identity is incorrect');
    }
    if (hasJsonLdType(nodes, 'BreadcrumbList') || html.includes('aria-label="Breadcrumb"')) addFailure(scope, 'service breadcrumb is still present');
    if (/"(?:aggregateRating|review|offers|price|areaServed|address)"/.test(JSON.stringify(nodes))) {
      addFailure(scope, 'service schema must not add ratings, prices, or geography');
    }
    const leadProjects: Record<string, string> = {
      'mobile-app-development': 'uniclub', 'mobile-backend-api-integration': 'blackville',
      'ios-app-development': 'airbafresh', 'app-rescue-modernization': 'blackville',
      'storekit-payments-monetization': 'kalyan-studio-apps', 'workflow-automation': 'kaz-tour-telegram-bot',
      'ai-mobile-app-integration': 'hashtaggenerator',
    };
    const body = html.split('</h1>')[1] || '';
    const serviceNav = body.match(/<nav\b[^>]*aria-label="Service navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';
    if (!/<a\b[^>]*href="\/services\/"[^>]*>\s*Back to services\s*<\/a>/.test(serviceNav)) {
      addFailure(scope, 'missing return link to the Services directory');
    }
    const projectLinks = Array.from(body.matchAll(/href="\/projects\/([^"/]+)\/"/g), match => match[1]);
    const proof = [service.featuredProof, ...service.supportingProof];
    const expected = proof.map(item => item.slug);
    const supportingWork = body.match(/<section id="more-work"[\s\S]*?<\/section>/)?.[0] ?? '';
    const supportingCards = Array.from(supportingWork.matchAll(/<a\b[^>]*class="work-card"[^>]*>[\s\S]*?<\/a>/g));
    if (supportingCards.length !== service.supportingProof.length) addFailure(scope, 'supporting projects must use related Work cards');
    if (!service.supportingProof.length && supportingWork) addFailure(scope, 'empty supporting work section');
    if (projectLinks[0] !== leadProjects[service.slug] || projectLinks.join() !== expected.join() || new Set(expected).size !== expected.length) {
      addFailure(scope, 'wrong featured project or supporting case studies');
    }
    if (body.indexOf('id="service-proof"') < 0 || body.indexOf('id="service-proof"') > body.indexOf('id="service-scope"')) addFailure(scope, 'featured work must precede service scope');
    for (const item of proof) {
      await readBuiltHtml(scope, `projects/${item.slug}/index.html`);
      expectIncludes(scope, body, escapeHtml(item.text), `missing evidence context for ${item.slug}`);
    }
    for (const relatedSlug of service.related) {
      if (!actualSlugs.includes(relatedSlug) || relatedSlug === service.slug) addFailure(scope, `invalid related service: ${relatedSlug}`);
      expectIncludes(scope, html, `href="${servicePath(relatedSlug)}"`, 'missing related service link');
    }
    expectIncludes(scope, html, 'href="#contact"', 'missing local Contact navigation');
    expectIncludes(scope, html, 'id="contact"', 'missing shared contact destination');
    expectIncludes(scope, html, 'href="mailto:', 'missing direct email contact');
    if (html.includes('/projects/meta-purchase-attribution')) addFailure(scope, 'private attribution project is linked');
  }
}

async function assertRelatedLinks() {
  const entries = await readdir(projectsDistDir, { withFileTypes: true });
  const projectSlugs = new Set(entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name));

  const highlightHeadings = new Set<string>();
  for (const slug of projectSlugs) {
    const scope = `dist/projects/${slug}/index.html`;
    const html = await readBuiltHtml(scope, `projects/${slug}/index.html`);
    const imageUrl = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!imageUrl?.startsWith(url('/'))) {
      addFailure(scope, 'link preview image must have an absolute site URL');
    } else {
      const image = await readFile(path.join(distDir, new URL(imageUrl).pathname));
      for (const [dimension, pixels] of [['width', image.readUInt32BE(16)], ['height', image.readUInt32BE(20)]]) {
        expectIncludes(scope, html, `property="og:image:${dimension}" content="${pixels}"`, 'link preview dimensions must match the PNG thumbnail');
      }
    }
    expectIncludes(scope, html, 'href="#contact"', 'header Contact must stay on the project');
    expectIncludes(scope, html, 'id="contact"', 'missing project contact destination');
    const story = html.indexOf('case-study-content');
    const gallery = html.indexOf('project-media-section');
    const facts = html.indexOf('project-summary-section');
    if (story < 0 || story > facts || (gallery >= 0 && story > gallery)) addFailure(scope, 'project story must precede the gallery and facts');
    if (html.includes('class="project-hero-tags"') || html.includes('class="project-hero-label"')) addFailure(scope, 'project hero repeats taxonomy');
    const highlights = html.match(/<article class="project-highlights-card">([\s\S]*?)<\/article>/)?.[1];
    if (highlights) {
      const heading = highlights.match(/<h2\b[^>]*>([^<]+)<\/h2>/)?.[1]?.trim();
      if (!heading || highlightHeadings.has(heading) || heading === 'Selected work from the build') {
        addFailure(scope, 'highlights need a heading specific to this project');
      }
      if (heading) highlightHeadings.add(heading);
    }
    const resources = html.indexOf('project-links-section');
    if (resources > html.indexOf('project-related-section')) addFailure(scope, 'project resources must precede related work');
    const relatedSection = html.match(/Related case studies([\s\S]*?)<section id="contact"/);

    if (!relatedSection) {
      addFailure(scope, 'missing Related case studies section before the project contact CTA');
      continue;
    }

    const relatedLinks = Array.from(relatedSection[1].matchAll(/href="\/projects\/([^"/]+)\/"/g)).map((match) => match[1]);

    const cards = Array.from(relatedSection[1].matchAll(/<a\b[^>]*class="work-card"[^>]*>([\s\S]*?)<\/a>/g));
    if (cards.length !== relatedLinks.length || cards.some(([, card]) => !/<h3\b/.test(card) || /[›»]/.test(card))) {
      addFailure(scope, 'related projects must use the name-first Work card without chevrons');
    }
    if (slug === 'blackville' && relatedLinks.slice(0, 2).join() !== 'kalyan-studio-apps,airbafresh') {
      addFailure(scope, 'Blackville should lead with purchase restoration and grocery checkout');
    }
    if (slug === 'airbafresh' && relatedLinks[0] !== 'kex') {
      addFailure(scope, 'AirbaFresh should lead with the KEX ordering and team leadership case');
    }
    if (new Set(relatedLinks).size !== relatedLinks.length) addFailure(scope, 'duplicate related project');
    if (relatedLinks.length === 0) {
      addFailure(scope, 'Related case studies section has no project links');
    }

    for (const relatedSlug of relatedLinks) {
      if (relatedSlug === slug) {
        addFailure(scope, 'Related case studies must not link to the current project');
      }

      if (!projectSlugs.has(relatedSlug)) {
        addFailure(scope, `Related case studies points to an unknown project route: ${relatedSlug}`);
      }
    }
  }
}

const homepageHtml = await readBuiltHtml('dist/index.html', 'index.html');
assertHomepageSeo(homepageHtml);
await assertServiceSeo(homepageHtml);

const blackvilleHtml = await readBuiltHtml('dist/projects/blackville/index.html', 'projects/blackville/index.html');
assertProjectSeo(blackvilleHtml);
await assertRelatedLinks();

for (const [route, title] of [
  ['work', 'Mobile App Development Case Studies | Dan Kurman'],
  ['services', 'Mobile App, Backend & Automation Services | Dan Kurman'],
  ['about', 'Dan Kurman (Daniyar Kurmanbayev) | Senior Mobile Developer'],
]) {
  const file = `${route}/index.html`;
  const html = await readBuiltHtml(file, file);
  expectIncludes(file, html, `<title>${escapeHtml(title)}</title>`, 'incorrect landing page title');
}

for (const [project, service] of [
  ['blackville', 'storekit-payments-monetization'],
  ['uniclub', 'mobile-app-development'],
  ['kaz-tour-telegram-bot', 'workflow-automation'],
]) {
  const file = `projects/${project}/index.html`;
  const html = await readBuiltHtml(file, file);
  const story = html.split('class="case-study-content"')[1]?.split('</section>')[0] ?? '';
  expectIncludes(file, story, `href="${servicePath(service)}"`, 'missing contextual service link');
}

if (failures.length > 0) {
  console.error('SEO build check failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('SEO build checks passed.');
