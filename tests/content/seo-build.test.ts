import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, type CheerioAPI } from 'cheerio';
import { services, servicePath } from '../../src/data/services';

const distDir = fileURLToPath(new URL('../../dist/', import.meta.url));
const failures: string[] = [];
const siteUrl = new URL(process.env.SITE_URL || 'https://dankurman.com');
const url = (route: string) => new URL(route, siteUrl).href;

function check(scope: string, condition: unknown, message: string) {
  if (!condition) failures.push(scope + ': ' + message);
}

async function readPage(file: string) {
  return load(await readFile(path.join(distDir, file), 'utf8'));
}

function meta($: CheerioAPI, key: string) {
  const attribute = key.startsWith('og:') ? 'property' : 'name';
  return $('head meta[' + attribute + '="' + key + '"]').attr('content');
}

function canonical($: CheerioAPI) {
  return $('head link[rel~="canonical"]').attr('href');
}

function parseJsonLd(scope: string, $: CheerioAPI): Record<string, unknown>[] {
  const scripts = $('script[type="application/ld+json"]');
  check(scope, scripts.length, 'missing application/ld+json script');
  const nodes: Record<string, unknown>[] = [];
  for (const script of scripts) {
    try {
      const parsed = JSON.parse($(script).text());
      const graph = parsed?.['@graph'] ?? [parsed];
      if (!Array.isArray(graph) || graph.some(node => !node || typeof node !== 'object' || Array.isArray(node))) {
        throw new Error('expected JSON-LD nodes');
      }
      nodes.push(...graph);
    } catch (error) {
      check(scope, false, 'invalid JSON-LD: ' + error);
    }
  }
  return nodes;
}

const forbiddenServiceKeys = new Set(['aggregateRating', 'review', 'offers', 'price', 'areaServed', 'address']);
function hasForbiddenServiceKey(value: unknown): boolean {
  return value !== null && typeof value === 'object' && Object.entries(value).some(
    ([key, child]) => forbiddenServiceKeys.has(key) || hasForbiddenServiceKey(child),
  );
}

// Match the destination path while preserving the order of links in the parsed document.
function projectSlugs(hrefs: (string | undefined)[]) {
  return hrefs.flatMap(href => href?.match(/^\/projects\/([^/]+)\/$/)?.slice(1) ?? []);
}

const personId = url('/#person');
function assertIdentity(scope: string, nodes: Record<string, unknown>[]) {
  const people = nodes.filter(node => node['@type'] === 'Person');
  const person = people[0];
  check(scope, people.length === 1 && person?.['@id'] === personId && person.name === 'Daniyar Kurmanbayev' &&
    person.alternateName === 'Dan Kurman' && person.url === url('/'), 'inconsistent portfolio identity');
  check(scope, Array.isArray(person?.sameAs) && person.sameAs.includes('https://github.com/daniyar-kbv') &&
    person.sameAs.includes('https://www.linkedin.com/in/daniyar-kbv/'), 'missing professional profiles');
  check(scope, Array.isArray(person?.knowsAbout) && person.knowsAbout[0] === 'Native iOS development' &&
    person.knowsAbout.includes('Android development'), 'missing mobile expertise');
}

function assertHomepageSeo($: CheerioAPI) {
  const scope = 'index.html';
  check(scope, $('head title').text() === 'Dan Kurman | Senior Mobile Developer for iOS and Android', 'incorrect homepage title');
  check(scope, meta($, 'description') === 'Explore Dan Kurman’s work across mobile design, iOS and Android development, backend integration, and engineering leadership. Open to contract work and employment.', 'incorrect homepage description');
  check(scope, canonical($) === url('/'), 'incorrect homepage canonical');
  const hero = $('.home-hero');
  check(scope, hero.find('p').toArray().some(p => $(p).text().trim() === 'Senior Mobile App Developer · Native iOS Specialist'), 'missing approved role label');
  check(scope, hero.find('h1').text().trim() === 'I build mobile apps and lead development on existing products.', 'incorrect hero headline');
  check(scope, hero.find('p').toArray().some(p => $(p).text().trim() === 'Open to contract work and employment.'), 'missing hero availability line');
  check(scope, hero.text().includes('Native iOS is my deepest specialty.'), 'missing native specialization');
  check(scope, hero.find('a[href="/about/"]').length, 'missing hero link to About & Experience');
  check(scope, $('a[href="/services/"]').length, 'missing Services hub');
  for (const slug of ['mobile-app-development', 'mobile-backend-api-integration', 'ai-mobile-app-integration', 'workflow-automation']) {
    check(scope, $('#services a[href="' + servicePath(slug) + '"]').length, 'missing homepage service link to ' + slug);
  }
  const images = $('#selected-work img');
  check(scope, images.length, 'missing selected-work thumbnails');
  for (const image of images) {
    const alt = $(image).attr('alt');
    check(scope, alt !== undefined && !/\.(png|jpe?g|webp)\b/i.test(alt), 'selected-work thumbnail has missing or filename alt text');
  }
  for (const size of [32, 96]) {
    check(scope, $('head link[rel~="icon"][type="image/png"][sizes="' + size + 'x' + size + '"][href="/assets/favicon/favicon-' + size + '.png"]').length, 'missing favicon at size ' + size);
  }
  check(scope, $('head link[rel="apple-touch-icon"][sizes="180x180"][href="/assets/favicon/apple-touch-icon.png"]').length, 'missing Apple touch icon');
  for (const [key, value] of [['width', '2098'], ['height', '1986'], ['type', 'image/png']]) {
    check(scope, meta($, 'og:image:' + key) === value, 'incorrect Open Graph image ' + key);
  }
  const nodes = parseJsonLd(scope, $);
  assertIdentity(scope, nodes);
  for (const type of ['Person', 'ProfilePage', 'WebSite']) {
    check(scope, nodes.some(node => node['@type'] === type), 'missing JSON-LD type ' + type);
  }
}

async function assertServiceSeo() {
  const leadProjects: Record<string, string> = {
    'mobile-app-development': 'uniclub', 'mobile-backend-api-integration': 'blackville',
    'ios-app-development': 'airbafresh', 'app-rescue-modernization': 'blackville',
    'storekit-payments-monetization': 'kalyan-studio-apps', 'workflow-automation': 'kaz-tour-telegram-bot',
    'ai-mobile-app-integration': 'hashtaggenerator',
  };
  const actualSlugs = services.map(service => service.slug);
  const expectedSlugs = Object.keys(leadProjects);
  check('services', actualSlugs.length === expectedSlugs.length && expectedSlugs.every(slug => actualSlugs.includes(slug)), 'the approved service routes must exist exactly once');
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const sitemapUrls = new Set<string>();
  for (const file of (await readdir(distDir)).filter(file => /^sitemap-\d+\.xml$/.test(file))) {
    const xml = load(await readFile(path.join(distDir, file), 'utf8'), { xml: true });
    for (const loc of xml('url > loc')) sitemapUrls.add(xml(loc).text());
  }
  const directory = await readPage('services/index.html');
  for (const service of services) {
    const scope = 'services/' + service.slug + '/index.html';
    const $ = await readPage(scope);
    const route = servicePath(service.slug);
    const expectedUrl = url(route);
    const title = $('head title').text();
    const description = meta($, 'description') ?? '';
    check(scope, title && !titles.has(title), 'missing or duplicate rendered title');
    check(scope, description && !descriptions.has(description), 'missing or duplicate rendered description');
    titles.add(title);
    descriptions.add(description);
    check(scope, title === service.seoTitle, 'wrong service title');
    check(scope, description === service.description, 'wrong service description');
    check(scope, canonical($) === expectedUrl, 'wrong service canonical');
    for (const [key, value] of [
      ['og:url', expectedUrl], ['og:title', service.seoTitle], ['og:description', service.description],
      ['twitter:title', service.seoTitle], ['twitter:description', service.description], ['twitter:card', 'summary_large_image'],
    ]) check(scope, meta($, key) === value, 'incorrect ' + key);
    check(scope, $('h1').length === 1 && $('h1').text() === service.heading, 'expected one descriptive H1');
    check(scope, directory('a[href="' + route + '"]').length, 'missing directory link to service');
    check(scope, sitemapUrls.has(expectedUrl), 'service canonical missing from sitemap');

    const nodes = parseJsonLd(scope, $);
    const node = nodes.find(node => node['@type'] === 'Service');
    const provider = node?.provider as Record<string, unknown> | undefined;
    assertIdentity(scope, provider ? [provider] : []);
    check(scope, node?.url === expectedUrl && node['@id'] === expectedUrl + '#service' &&
      node.name === service.title && node.description === service.description &&
      provider?.['@id'] === url('/') + '#person' && provider.name === 'Daniyar Kurmanbayev' &&
      provider.alternateName === 'Dan Kurman', 'Service schema or provider identity is incorrect');
    check(scope, !nodes.some(node => node['@type'] === 'BreadcrumbList') && !$('[aria-label="Breadcrumb"]').length, 'service breadcrumb is still present');
    check(scope, !hasForbiddenServiceKey(nodes), 'service schema must not add ratings, prices, or geography');

    const back = $('nav[aria-label="Service navigation"] a[href="/services/"]');
    check(scope, back.text().trim() === 'Back to services', 'missing return link to Services');
    const proof = [service.featuredProof, ...service.supportingProof];
    const expected = proof.map(item => item.slug);
    const projects = projectSlugs($('main a[href]').toArray().map(a => $(a).attr('href')));
    check(scope, projects[0] === leadProjects[service.slug] && projects.join() === expected.join() && new Set(expected).size === expected.length, 'wrong featured project or supporting case studies');
    check(scope, $('#more-work a.work-card').length === service.supportingProof.length, 'supporting projects must use related Work cards');
    check(scope, service.supportingProof.length || !$('#more-work').length, 'empty supporting work section');
    check(scope, $('#service-proof ~ #service-scope').length, 'featured work must precede service scope');
    for (const item of proof) {
      await readPage('projects/' + item.slug + '/index.html');
      check(scope, $('main a[href="/projects/' + item.slug + '/"]').text().includes(item.text), 'missing evidence context for ' + item.slug);
    }
    for (const slug of service.related) {
      check(scope, actualSlugs.includes(slug) && slug !== service.slug, 'invalid related service: ' + slug);
      check(scope, $('nav[aria-label="Related services"] a[href="' + servicePath(slug) + '"]').length, 'missing related service link');
    }
    check(scope, $('a[href="#contact"]').length && $('#contact').length, 'missing local Contact link or destination');
    check(scope, $('a[href^="mailto:"]').length, 'missing direct email contact');
    check(scope, !$('a[href*="/projects/meta-purchase-attribution"]').length, 'private attribution project is linked');
  }
}

async function assertProjectSeo() {
  const entries = await readdir(path.join(distDir, 'projects'), { withFileTypes: true });
  const routes = new Set(entries.filter(entry => entry.isDirectory()).map(entry => entry.name));
  const highlightHeadings = new Set<string>();
  check('projects', routes.has('blackville'), 'missing Blackville case study');
  for (const slug of routes) {
    const scope = 'projects/' + slug + '/index.html';
    const $ = await readPage(scope);
    const nodes = parseJsonLd(scope, $);
    assertIdentity(scope, nodes);
    const work = nodes.find(node => node['@type'] === 'CreativeWork');
    const description = meta($, 'description');
    check(scope, description && /\bI\b/.test(description), 'describe the personal contribution in first person');
    check(scope, description === work?.description && description === meta($, 'og:description') &&
      description === meta($, 'twitter:description'), 'project descriptions must agree across formats');
    for (const key of ['author', 'creator']) {
      check(scope, (work?.[key] as Record<string, unknown>)?.['@id'] === personId, 'incorrect ' + key);
    }
    if (slug === 'blackville') {
      check(scope, $('head title').text() === 'Blackville Case Study | iOS Marketplace Launch and Checkout Rebuild | Dan Kurman', 'incorrect project title');
      check(scope, canonical($) === url('/projects/blackville/'), 'incorrect project canonical');
      for (const type of ['CreativeWork', 'BreadcrumbList']) {
        check(scope, nodes.some(node => node['@type'] === type), 'missing JSON-LD type ' + type);
      }
    }
    const imageUrl = meta($, 'og:image');
    if (!imageUrl?.startsWith(url('/'))) {
      check(scope, false, 'link preview image must have an absolute site URL');
    } else {
      const image = await readFile(path.join(distDir, new URL(imageUrl).pathname));
      check(scope, meta($, 'og:image:width') === String(image.readUInt32BE(16)), 'incorrect preview image width');
      check(scope, meta($, 'og:image:height') === String(image.readUInt32BE(20)), 'incorrect preview image height');
    }
    check(scope, $('a[href="#contact"]').length && $('#contact').length, 'missing project contact link or destination');
    const sections = $('main section').toArray();
    const index = (selector: string) => sections.findIndex(section => $(section).is(selector));
    const story = index('.case-study-section');
    const gallery = index('.project-media-section');
    check(scope, $('.case-study-section .case-study-content').length && story >= 0 && story < index('.project-summary-section') &&
      (gallery < 0 || story < gallery), 'project story must precede gallery and facts');
    check(scope, !$('.project-hero-tags, .project-hero-label').length, 'project hero repeats taxonomy');
    for (const card of $('article.project-highlights-card')) {
      const heading = $(card).find('h2').text().trim();
      check(scope, heading && !highlightHeadings.has(heading) && heading !== 'Selected work from the build', 'highlights need a project-specific heading');
      highlightHeadings.add(heading);
    }

    const related = index('.project-related-section');
    check(scope, related >= 0 && related < index('#contact') && $('.project-related-section h2').text().trim() === 'Related case studies', 'missing Related case studies section before contact');
    check(scope, index('.project-links-section') < related, 'project resources must precede related work');
    const links = $('.project-related-section a[href]');
    const slugs = projectSlugs(links.toArray().map(a => $(a).attr('href')));
    const cards = links.filter('.work-card');
    check(scope, cards.length === slugs.length && cards.toArray().every(card => $(card).find('h3').length && !/[›»]/.test($(card).text())), 'related projects must use name-first Work cards without chevrons');
    check(scope, slugs.length && new Set(slugs).size === slugs.length, 'missing or duplicate related projects');
    for (const target of slugs) {
      check(scope, slug !== target && routes.has(target), 'invalid related project: ' + target);
    }
    if (slug === 'blackville') check(scope, slugs.slice(0, 2).join() === 'kalyan-studio-apps,airbafresh', 'incorrect Blackville related project order');
    if (slug === 'airbafresh') check(scope, slugs[0] === 'kex', 'AirbaFresh should lead with KEX');
  }
}

assertHomepageSeo(await readPage('index.html'));
await assertServiceSeo();
await assertProjectSeo();

for (const [route, title] of [
  ['work', 'Mobile App Development Case Studies | Dan Kurman'],
  ['services', 'Mobile App, Backend & Automation Services | Dan Kurman'],
  ['about', 'Dan Kurman (Daniyar Kurmanbayev) | Senior Mobile Developer'],
]) {
  const file = route + '/index.html';
  const $ = await readPage(file);
  check(file, $('head title').text() === title, 'incorrect landing page title');
  const nodes = parseJsonLd(file, $);
  assertIdentity(file, nodes);
  const profile = route === 'about';
  if (profile) {
    const intro = $('.landing-hero p').toArray().map(p => $(p).text()).join(' ');
    check(file, intro.includes('Daniyar Kurmanbayev, also known as Dan Kurman') &&
      intro.includes('specializing in native iOS') && intro.includes('open to contract work and employment'),
      'introduce both names, iOS specialty and availability');
    check(file, $('main a[href="/projects/uniclub/"]').length === 1, 'missing UniClub case study');
  }
  const page = nodes.find(node => node['@type'] === (profile ? 'ProfilePage' : 'CollectionPage'));
  check(file, page?.['@id'] === url('/' + route + '/#page') &&
    (page.isPartOf as Record<string, unknown>)?.['@id'] === url('/#website'), 'incorrect page or website ID');
  check(file, page?.url === url('/' + route + '/') && page.name === $('h1').text().trim() &&
    page.description === meta($, 'description'), 'incorrect landing page schema');
  check(file, !hasForbiddenServiceKey(nodes), 'unexpected geography or commercial claims');
  const owner = page?.[profile ? 'mainEntity' : 'author'] as Record<string, unknown>;
  check(file, owner?.['@id'] === personId, 'incorrect landing page owner');
  if (!profile) {
    const links = $(route === 'work' ? 'main a.work-card' : 'main a[href^="/services/"]').toArray();
    const list = page?.mainEntity as Record<string, unknown>;
    const items = list?.itemListElement;
    check(file, list?.['@type'] === 'ItemList' && Array.isArray(items) && items.length === links.length &&
      links.length === (route === 'work' ? 23 : 7) && links.every((link, i) => {
        const label = route === 'work' ? $(link).find('h3').text() : $(link).text();
        return items[i]?.['@type'] === 'ListItem' && items[i].position === i + 1 &&
          items[i].url === url($(link).attr('href')!) && items[i].name === label.trim();
      }), 'structured list must match displayed names, order and URLs');
  }
}

for (const [project, service] of [
  ['blackville', 'storekit-payments-monetization'],
  ['uniclub', 'mobile-app-development'],
  ['kaz-tour-telegram-bot', 'workflow-automation'],
  ['airbafresh', 'ios-app-development'],
  ['kalyan-studio-apps', 'storekit-payments-monetization'],
  ['hashtaggenerator', 'ai-mobile-app-integration'],
  ['mentalmind', 'app-rescue-modernization'],
  ['mountainxperience-tracking', 'mobile-app-development'],
  ['kex', 'mobile-backend-api-integration'],
]) {
  const file = 'projects/' + project + '/index.html';
  const $ = await readPage(file);
  const link = $('.case-study-content p a[href="' + servicePath(service) + '"]');
  check(file, link.length === 1 && link.text().trim().length > 0, 'expected one contextual link to ' + service);
}

const policy = await readPage('privacy/index.html');
check('privacy', canonical(policy) === url('/privacy/'), 'incorrect policy canonical');
check('privacy', policy('main h1').text() === 'Privacy policy for dankurman.com', 'missing policy heading');
check('privacy', policy('[data-privacy-policy] #privacy-contact a[href^="mailto:"]').length === 1, 'missing privacy contact');
check('privacy', !policy('main').text().includes('Draft for review'), 'private review note published');
for (const file of ['index.html', 'privacy/index.html', '404.html']) {
  const $ = await readPage(file);
  check(file, $('footer a[href="/privacy/"]').not('[hidden] a, details a').length === 1, 'policy must be accessible without JavaScript');
}

if (failures.length) {
  console.error('SEO build check failed:');
  failures.forEach(failure => console.error('- ' + failure));
  process.exit(1);
}
console.log('SEO build checks passed.');
