import type { CollectionEntry } from 'astro:content';
import { siteAssets } from '../data/assets';
import { siteContact, siteOwner } from '../data/identity';
import { servicePath, type Service } from '../data/services';

export type JsonLdNode = Record<string, unknown>;
type ProjectEntry = CollectionEntry<'projects'>;

type HomepageStructuredDataInput = {
  pageUrl?: string;
  pageImageUrl?: string;
  profileImageUrl?: string;
};

type ProjectStructuredDataInput = {
  project: ProjectEntry;
  pageUrl?: string;
  imageUrl?: string;
  siteUrl?: string;
};

export function absoluteUrl(pathOrUrl: string | undefined, site: URL | undefined): string | undefined {
  if (!pathOrUrl) return undefined;

  try {
    return new URL(pathOrUrl).toString();
  } catch {
    return site ? new URL(pathOrUrl, site).toString() : pathOrUrl;
  }
}

export function formatProjectSeoTitle(project: ProjectEntry): string {
  const { title, subtitle, seoSubtitle } = project.data;
  const standard = `${title} Case Study | ${subtitle} | ${siteOwner.publicName}`;
  if (!seoSubtitle && standard.length <= 70) return standard;
  return `${title} | ${seoSubtitle ?? subtitle} | ${siteOwner.publicName}`;
}

export function buildServiceStructuredData(service: Service, site: URL | undefined): JsonLdNode[] {
  const pageUrl = absoluteUrl(servicePath(service.slug), site);
  const siteUrl = absoluteUrl('/', site);

  return [
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: service.title,
      serviceType: service.title,
      description: service.description,
      url: pageUrl,
      provider: personIdentity(siteUrl),
    },
  ];
}

function personIdentity(siteUrl?: string) {
  return {
    '@type': 'Person',
    '@id': `${siteUrl ?? ''}#person`,
    name: siteOwner.legalName,
    alternateName: siteOwner.publicName,
    jobTitle: siteOwner.role,
    url: siteUrl,
    sameAs: [siteContact.linkedin.url, siteContact.github.url],
    knowsAbout: siteOwner.expertise,
  };
}

export type LandingPage =
  | { canonicalPath: '/about/'; items?: never }
  | { canonicalPath: '/work/' | '/services/'; items: { name: string; path: string }[] };

export function buildLandingStructuredData(
  { canonicalPath, heading, description, items }: LandingPage & { heading: string; description: string },
  site: URL | undefined,
): JsonLdNode[] {
  const root = absoluteUrl('/', site);
  const person = personIdentity(root);
  const owner = { '@id': person['@id'] };
  const url = absoluteUrl(canonicalPath, site);
  const page = {
    '@id': `${url}#page`,
    url,
    name: heading,
    description,
    isPartOf: { '@id': `${root}#website` },
  };
  if (!items) {
    return [
      { ...person, image: absoluteUrl(siteAssets.profilePortrait, site) },
      { ...page, '@type': 'ProfilePage', mainEntity: owner },
    ];
  }
  return [person, {
    ...page,
    '@type': 'CollectionPage',
    author: owner,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map(({ name, path }, index) => ({
        '@type': 'ListItem', position: index + 1, name, url: absoluteUrl(path, site),
      })),
    },
  }];
}

function personNode(pageUrl?: string, imageUrl?: string) {
  return {
    ...personIdentity(pageUrl),
    image: imageUrl,
    email: `mailto:${siteContact.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Toronto',
      addressCountry: 'CA',
    },
  };
}

export function buildHomepageStructuredData({
  pageUrl,
  pageImageUrl,
  profileImageUrl,
}: HomepageStructuredDataInput): JsonLdNode[] {
  const person = personNode(pageUrl, profileImageUrl);
  const personId = person['@id'];
  const websiteId = pageUrl ? `${pageUrl}#website` : '#website';
  const profilePageId = pageUrl ? `${pageUrl}#profile` : '#profile';

  return [
    person,
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: `${siteOwner.publicName} Portfolio`,
      url: pageUrl,
      publisher: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': profilePageId,
      name: `${siteOwner.publicName} Portfolio`,
      url: pageUrl,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      mainEntity: { '@id': personId },
      primaryImageOfPage: pageImageUrl
        ? {
            '@type': 'ImageObject',
            url: pageImageUrl,
            width: siteAssets.seoImageWidth,
            height: siteAssets.seoImageHeight,
          }
        : undefined,
    },
  ];
}

export function buildProjectStructuredData({
  project,
  pageUrl,
  imageUrl,
  siteUrl,
}: ProjectStructuredDataInput): JsonLdNode[] {
  const projectTitle = formatProjectSeoTitle(project);
  const person = personNode(siteUrl, absoluteUrl(siteAssets.profilePortrait, siteUrl ? new URL(siteUrl) : undefined));
  const personId = person['@id'];
  const projectId = pageUrl ? `${pageUrl}#case-study` : `#${project.slug}-case-study`;
  const breadcrumbId = pageUrl ? `${pageUrl}#breadcrumb` : `#${project.slug}-breadcrumb`;
  const keywords = [...project.data.typeTags, ...project.data.techTags].join(', ');

  return [
    person,
    {
      '@type': 'CreativeWork',
      '@id': projectId,
      name: project.data.title,
      headline: projectTitle,
      description: project.data.description,
      url: pageUrl,
      image: imageUrl,
      author: { '@id': personId },
      creator: { '@id': personId },
      keywords,
      about: project.data.subtitle,
      genre: project.data.category,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Portfolio',
          item: siteUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: project.data.title,
          item: pageUrl,
        },
      ],
    },
  ];
}
