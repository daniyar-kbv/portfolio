import { siteContact, siteOwner } from './identity';
import { services, servicePath } from './services';

export { serviceIconNames } from './services';
export type { ServiceIcon } from './services';

export const homepageMeta = {
  title: 'Dan Kurman | Senior Mobile Developer for iOS and Android',
  description:
    'Explore Dan Kurman’s work across mobile design, iOS and Android development, backend integration, and engineering leadership. Open to contract work and employment.',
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
      label: 'About & Experience',
      href: '/about/',
      variant: 'secondary' as const,
    },
  ],
};

export const homepagePositioning = {
  role: siteOwner.role,
  summary:
    'Senior mobile app developer with deep native iOS expertise, building mobile products and contributing to engineering teams across design, implementation, backend integration, testing, and release.',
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

export const featuredProofSlugs = ['uniclub', 'blackville', 'mountainxperience-tracking'] as const;
export const compactProofSlugs = ['kalyan-studio-apps', 'airbafresh', 'slackless'] as const;
// Describe only details the thumbnail adds to the adjacent project story.
export const homepageThumbnailAlt: Record<string, string> = {
  uniclub: '',
  blackville: 'Product grid with furniture and clothing, category filters, and a shopping cart.',
  'mountainxperience-tracking': 'A satellite map shows a recorded route and three labeled positions.',
  'kalyan-studio-apps': 'Music player with tempo controls and a metronome.',
  airbafresh: 'Grocery catalog with bread prices and a quantity selector for each item.',
  slackless: 'Screen time summary showing time spent in each app against a daily limit.',
};
export const projectOutcomeCopy: Record<string,string> = {
  'kalyan-studio-apps': 'Musicians could preview the Heritage Collection recordings before buying them and keep access to the music they already owned.',
  airbafresh: "A shopper's delivery address determined which warehouse supplied the groceries they could order.",
  slackless: 'People chose which apps to limit. When their daily time ran out, SlackLess blocked those apps.',
  uniclub: 'I built the iOS and Android app and its Django backend so parents could find a class, choose a session, and send the school a booking request.',
  blackville: 'I took the inherited marketplace through App Store release. After customers started ordering, I rebuilt checkout across iOS and PHP.',
  'mountainxperience-tracking': 'I built both native apps and the Firebase backend so guides could record their routes and alert the team when someone was overdue.',
};
export const projectOutcomeHeadlines: Record<string,string> = {
  'kalyan-studio-apps': 'Rebuilt the paywall and added a paid music collection',
  airbafresh: 'Led iOS development through the first release',
  slackless: 'Designed and launched an iPhone app to limit distractions',
  uniclub: 'From class search to a booking request',
  blackville: 'From an inherited app to customer orders',
  'mountainxperience-tracking': 'Following guides on the mountain',
};
