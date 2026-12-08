import { siteContact, siteOwner } from './identity';
import { services, servicePath } from './services';

export { serviceIconNames } from './services';
export type { ServiceIcon } from './services';

export const homepageMeta = {
  title: 'Dan Kurman | Senior Mobile App Developer | iOS & Swift',
  description:
    'Senior mobile app developer with deep Swift and SwiftUI expertise. Build, rescue, and launch apps with reliable API integration, payments, and release support.',
  ogImageAlt: 'Portfolio SEO image',
};

export const homepageHero = {
  roleLabel: 'Senior Mobile App Developer · Native iOS Specialist',
  primaryName: 'Dan Kurman',
  headline: 'I build mobile apps and lead development on existing products.',
  supporting:
    'I work across iOS, Android, and the backend services they depend on. Native iOS is my deepest specialty.',
  availability: 'Open to contract work and employment.',
  secondaryIdentity: `${siteOwner.legalName} · ${siteOwner.location}`,
  bannerAlt: 'Portfolio banner',
  ctas: [
    {
      label: 'Email me about your project',
      href: `mailto:${siteContact.email}`,
      variant: 'primary' as const,
    },
    {
      label: 'View selected work',
      href: '#selected-work',
      variant: 'secondary' as const,
    },
  ],
};

export const homepagePositioning = {
  role: siteOwner.role,
  summary:
    'Senior mobile app developer with deep native iOS expertise, helping founders and product teams build, rescue, launch, and maintain production mobile products end to end.',
};

export const homepageProofPoints = [
  {
    label: 'Native iOS delivery',
    description: 'SwiftUI/UIKit apps shaped from design, APIs, and product requirements.',
  },
  {
    label: 'Mobile product ownership',
    description: 'App flows, backend APIs, and ongoing development connected end to end.',
  },
  {
    label: 'Payments & monetization',
    description: 'StoreKit 2, credits, paywalls, Stripe, Apple Pay, and checkout recovery.',
  },
  {
    label: 'Launch stabilization',
    description: 'Inherited apps, crash fixes, release blockers, and App Review-ready cleanup.',
  },
];

export const serviceAreas = services.map((service) => ({
  title: service.title,
  icon: service.icon,
  description: service.summary,
  featured: service.featured,
  href: servicePath(service.slug),
}));

export type ServiceArea = (typeof serviceAreas)[number];

export const featuredProofSlugs = [
  'blackville',
  'kalyan-studio-apps',
  'hashtaggenerator',
  'mountainxperience-tracking',
] as const;

export const compactProofSlugs = [
  'end-of-day',
  'stop-overthinking',
  'snowdon-summit-weather',
] as const;

export const projectOutcomeCopy: Record<string, string> = {
  blackville:
    'Stabilized an inherited marketplace, rebuilt checkout around Stripe and Apple Pay, and helped get real orders flowing after App Store launch.',
  'mountainxperience-tracking':
    'Built iOS, Android, and Firebase safety tracking with background location, late-back alerts, OS map layers, and release support.',
  'kalyan-studio-apps':
    'Migrated a multi-target audio app suite to StoreKit 2 and restored lifetime access for legacy paid users after a freemium transition.',
  hashtaggenerator:
    'Built a SwiftUI AI hashtag app that turns text and image generation APIs into native UX with StoreKit 2 credit packs, SwiftData history, and Keychain-backed credits.',
  'end-of-day':
    'Built a focused SwiftUI journaling app from Figma to App Store with StoreKit 2 unlock and release support.',
  'stop-overthinking':
    'Implemented a private SwiftUI journaling app with SwiftData, CloudKit sync, StoreKit 2, and App Store-ready polish.',
  'snowdon-summit-weather':
    'Rebuilt a broken weather utility as native iOS and Android apps with cleaner release-ready user flows.',
};

export const projectOutcomeHeadlines: Record<string, string> = {
  blackville: 'Stabilized checkout and launch flow for a live marketplace.',
  'kalyan-studio-apps': 'Restored lifetime access while modernizing StoreKit.',
  hashtaggenerator: 'Turned AI generation APIs into a monetized native app.',
  'mountainxperience-tracking': 'Built safety tracking across mobile and Firebase.',
};
