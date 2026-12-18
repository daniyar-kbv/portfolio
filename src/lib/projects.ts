import type { CollectionEntry } from 'astro:content';
import type { ProjectCategory } from '../data/project-taxonomy';
import { siteAssets } from '../data/assets';
import { getRenderableMediaType, isRenderableMediaRef } from './media';

export type ProjectEntry = CollectionEntry<'projects'>;

export interface ProjectSectionLike {
  category: ProjectCategory;
}

export function createProjectLookup(projects: readonly ProjectEntry[], referringPage: string) {
  const projectsBySlug = new Map(projects.map(project => [project.slug, project]));

  return (slug: string): ProjectEntry => {
    const project = projectsBySlug.get(slug);
    if (!project) throw new Error(`Missing project "${slug}" referenced by ${referringPage}`);
    return project;
  };
}

export function sortProjectsByPriority(projects: readonly ProjectEntry[]): ProjectEntry[] {
  return [...projects].sort((a, b) => a.data.priority - b.data.priority);
}

export function selectRelatedProjects(project: ProjectEntry, projects: readonly ProjectEntry[]): ProjectEntry[] {
  const slugs = project.data.relatedProjectSlugs;
  const requireProject = createProjectLookup(projects, `/projects/${project.slug}/`);
  const related = slugs.map(requireProject);
  if (slugs.includes(project.slug) || new Set(slugs).size !== slugs.length) {
    throw new Error(`Invalid related projects for ${project.slug}: ${slugs.join(', ')}`);
  }
  return related;
}

export function groupProjectsByHomepageSection(
  projects: readonly ProjectEntry[],
  sections: readonly ProjectSectionLike[],
): Record<ProjectCategory, ProjectEntry[]> {
  const grouped = {} as Partial<Record<ProjectCategory, ProjectEntry[]>>;

  for (const section of sections) {
    grouped[section.category] = projects.filter((project) => project.data.category === section.category);
  }

  return grouped as Record<ProjectCategory, ProjectEntry[]>;
}

export function groupProjectsByArchiveSection(
  projects: readonly ProjectEntry[],
  sections: readonly ProjectSectionLike[],
  excludedSlugs: ReadonlySet<string>,
): Record<ProjectCategory, ProjectEntry[]> {
  const grouped = {} as Partial<Record<ProjectCategory, ProjectEntry[]>>;

  for (const section of sections) {
    grouped[section.category] = projects.filter(
      (project) => project.data.category === section.category && !excludedSlugs.has(project.slug),
    );
  }

  return grouped as Record<ProjectCategory, ProjectEntry[]>;
}

export function selectProjectCardImage(project: ProjectEntry): string | null {
  const candidate =
    project.data.thumbnail || project.data.image || project.data.screenshots?.[0] || null;

  return isRenderableMediaRef(candidate) ? candidate : null;
}

export interface GallerySlide {
  alt: string;
  src: string;
  type: 'image' | 'video';
  caption?: string;
  label: string;
}

function getBannerLabel(src: string, index: number) {
  const lowerSrc = src.toLowerCase();

  if (lowerSrc.includes('demo')) return 'demo video';
  if (lowerSrc.includes('mobile')) return 'mobile banner';
  if (lowerSrc.includes('web')) return 'web banner';
  if (lowerSrc.includes('telegram') || lowerSrc.includes('bot')) return 'Telegram bot banner';

  return `banner ${index + 1}`;
}

export function resolveProjectGallery({ data }: ProjectEntry) {
  const candidates = data.banners?.length ? data.banners : [data.image || data.thumbnail];
  const sources = data.showMediaBanner
    ? candidates.filter((src): src is string => isRenderableMediaRef(src))
    : [];
  const slides: GallerySlide[] = sources.map((src, index) => ({
    src,
    alt: data.bannerAlts?.[src] ?? (src === data.thumbnail ? data.thumbnailAlt : ''),
    type: getRenderableMediaType(src),
    caption: data.bannerCaptions?.[src],
    label: sources.length > 1 ? getBannerLabel(src, index) : 'banner',
  }));
  const hero = slides[0] ?? { type: 'image' as const, src: siteAssets.heroImage, alt: '' };
  const poster = hero.type === 'video'
    ? slides.find(slide => slide.type === 'image')?.src ?? siteAssets.heroImage
    : undefined;
  return { slides, hero, poster };
}

export function shouldRenderProjectLinks(project: ProjectEntry): boolean {
  return project.data.links.length > 0;
}
