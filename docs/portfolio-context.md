# Portfolio Context For Future Codex Sessions

## Optional website analytics

Branded sharing aliases are permanent external entry points. Cloudflare Pages serves one static 302 directly to the existing tagged homepage or case study. Keep the redirect free of scripts and events. Only the destination initializes analytics. Exclude aliases from internal navigation, metadata and sitemaps. Keep the portrait redirect and other manual rules outside the generated block in `public/_redirects`. Never accept arbitrary destinations or personal identifiers.

External links use approved source, medium and campaign combinations in `src/data/campaigns.json` with optional campaign content for direct conversation intent or role category. Job form links use the submission platform and `application_form` medium. Resume links retain their PDF or DOCX medium. Cover letters use `cover_letter / document / employment` with an optional role and case study. Job board profiles use the platform as source with `referral / profile` and point to the homepage. Refresh the public allowlist from the private attribution generator. Keep campaign data out of internal links, canonicals and shared page URLs. Continue accepting previously issued campaigns.

Keep the approved privacy policy at `/privacy/` linked from every footer, including when analytics is excluded or JavaScript is off. Only the interactive settings depend on the analytics script.

Start analytics on the first production visit without a banner. Keep Privacy settings collapsed in the footer. Respect owner exclusions and saved opt-outs, including earlier declines, until changed or site data is cleared. Localhost emits preview events to the console only. Production collection requires the exact dankurman.com origin and both PUBLIC_GA_MEASUREMENT_ID and PUBLIC_FIREBASE_API_KEY at build time. Disable enhanced measurement, Google Signals and advertising before enabling collection. Keep contact intent distinct from confirmed inquiries. Use published page paths and approved campaign values only.

This file captures project knowledge and decisions that should survive across chats. Read it together with `AGENTS.md` and `README.md` before making portfolio, content, asset, or design changes.

## Source Of Truth

- The Astro workspace in this repository is the live portfolio source of truth.
- Routine project edits should be made directly in `src/content/projects/*.mdx`, the focused modules under `src/data/`, and `public/assets/`.
- The old Wix content/export flow is legacy migration tooling only. Do not regenerate runtime content from Wix unless explicitly requested.
- The Work Portfolio Notes folder was a temporary source. Its useful detailed project notes have been captured in this repo/context. It is safe to delete after confirming this file is present.
- Do not import the Notes items named `Icon sizes` or `Short project summaries`. The user said icon sizes are only personal reference, and short summaries were derived from detailed summaries.
- Prefer detailed project summaries over short summaries when writing or revising case-study copy.

## Identity And Positioning

- Public-facing short brand: `Dan Kurman`.
- Full/legal name: `Daniyar Kurmanbayev`.
- Current homepage treatment intentionally makes `Dan Kurman` a visible primary hero identity and uses `Daniyar Kurmanbayev · Toronto, Canada` as secondary supporting identity.
- Contact sections should also make `Dan Kurman` primary and use `Daniyar Kurmanbayev` as the secondary/full legal identity.
- `siteOwner.publicName` and `siteOwner.legalName` in `src/data/identity.ts` are the source for this public/legal identity split.
- Website lead identity (September 17, 2026 positioning): `Senior Mobile App Developer` with deep native iOS expertise.
- Homepage hero and shared role label: `Senior Mobile App Developer · Native iOS Specialist`.
- Location/contact data live in `src/data/identity.ts`.
- Tone: a senior mobile/product engineer with native iOS as the deepest specialization, production delivery, architecture cleanup, launch readiness, and client communication strength. Broader scope must not imply equal historical expertise across frameworks.
- Clients and employers are equally important. Use personal project contributions to show design, mobile, backend, AI, and team responsibilities. Use About & Experience for hiring inquiries.
- AI positioning should mean AI service/API integration for native products: native UX, backend proxy/API integration, persistence, usage limits, credits/paywalls, cost/failure-state handling, and App Store-ready delivery.
- Do not position the user as an ML researcher, custom model-training engineer, or AI lab/research profile.
- Main conversion path is Contact. Do not add Upwork-specific language, rates, availability claims, testimonials, or unverified metrics unless the user explicitly approves them.
- The September website update deliberately preserves existing location text and Canadian JSON-LD data. A geography change needs a separate decision; do not add new local SEO claims to service pages.

## Design Direction

- Current palette uses a true black background (`#000000`), iOS-style elevated surfaces (`#1C1C1E` family), and the existing orange accent. Do not replace the color palette again without explicit approval.
- Desired visual style: iOS-ish, Apple-ish, Human Interface Guidelines inspired.
- Navigation inspiration: Apple public/global nav patterns such as Apple Store, Apple Developer, and App Store Connect.
- Section icons are intentional and should remain prominent. They are meant to look like iOS app icons and were made with Icon Composer.
- The `Recent Client Work` section uses the briefcase-style Icon Composer asset at `public/assets/icons/recent-client-work-icon.png`.
- Keep the site as a portfolio credibility page: homepage for positioning/services/proof, project pages for deeper evidence.
- Avoid heavy ornamental design. Prefer compact, restrained hierarchy, fluid responsive layouts, subtle dividers, and Apple-like text CTAs.
- For Apple/HIG polish, prioritize clarity and editorial hierarchy over more decoration: calmer hero type, larger feature modules for the most important services, softer card chrome, stable tap targets, and restrained motion.
- Native surface polish direction: make UI feel closer to iOS grouped surfaces and Apple product pages, not a generic web card grid. Prefer one filled primary action, secondary text links, small native-style glyphs, grouped inset action cells, softer borders, and subtle press/hover feedback.
- Card UI should use shared semantic surface tokens in `src/styles/tokens.css` instead of one-off component mixes. Current card roles are feature tiles, selected-proof modules, archive/list cells, contact/action cells, and project-detail content groups.
- Keep card chrome quiet and Apple-like: 8px system-like radius, borderless elevated fills, no mixed card fill colors, subtle or no shadows, contained media, and small press/hover feedback. Selected proof can be larger than archive cards, but the surface treatment should remain consistent.
- Apple card references from the saved PDFs lean toward media-first, borderless product tiles with generous interior whitespace, centered copy for product/archive cards, tiny metadata, and simple text CTAs. Preserve the repo’s 8px card radius constraint while borrowing that anatomy. Cards should generally use the single `#1C1C1E` elevated fill rather than component-specific color mixes.
- Avoid visible Wix branding/promo UI on the live portfolio.
- Keep the project content, routes, and schema stable unless the user explicitly asks for content/schema migration.

## Current UI Implementation Notes

- The site no longer uses the old fixed `width=980` viewport/min-width approach.
- Layout containers use fluid widths with safe inline padding.
- The header is a compact translucent Apple-style global nav on desktop.
- Mobile/tablet nav is a disclosure panel with:
  - 44px minimum tap targets,
  - `aria-expanded`,
  - Escape close,
  - close on link click,
  - left-aligned full-width menu rows.
- Navigation links to Home, Services, Work, About & Experience, and Contact. The homepage hero pairs the primary email action with About & Experience for hiring visitors. Home leads with UniClub, Blackville, and MountainXperience Tracking in a three-card row. Use transparent website thumbnails for cards. Describe visible details that add to the project story and use empty alt text for redundant images. MountainXperience uses the satellite route phone from the transparent website banner. Explore my work uses two equal columns. The four homepage service cards link directly to the detail pages, with separate cards for mobile AI and workflow automation. The grids stack on phones. Preserve project URLs and legacy homepage anchors.
- The Services directory uses the compact Work and About hero. Its four cards cover mobile product development, backend and API integration, mobile AI, and standalone workflow automation. Each card opens its service, with the project name as a separate link and a one-sentence caption describing Dan's contribution. Keep native iOS, payments, and modernization specialties below. Header Contact on this page points to its own contact section.
- Homepage hero sizing is content-driven with the existing minimum-height treatment so the longer role/supporting copy remains visible on narrow screens.
- Group Work cards by responsibility. Use `workCardSubtitle` when a specific responsibility is more useful on Work than the general project subtitle. In each project's `workCardSummary`, describe what someone could do with the product and what Dan personally built or contributed. Show the full summary at every width. For team projects, distinguish Dan's part from the team's result. Header Contact jumps to the contact section on Work.
- About & Experience uses the compact Work hero to introduce how Dan works with founders and product teams. Center the leadership story and experience entries. Lead with AirbaFresh as the iOS leadership example. For each experience entry, show the role, then company and dates, then one concrete contribution. Header Contact jumps to the shared responsive contact card on this page.
- In both homepage Selected work rows, put the project name and outcome or contribution headline above the phone image. Keep one concrete detail and a project link below. Use 8px between name and headline and 16px between content groups. The second row uses smaller phone images.
- Align project links along the bottom of each desktop row. Clickable content cards use white titles at rest and orange titles on hover or keyboard focus, including featured and related projects. Ease the lift and title change together, retain the focus outline, and disable motion with Reduce Motion.
- Standalone text actions brighten and slide their trailing chevron 2px right over 160ms on hover or keyboard focus. With Reduce Motion enabled, the color changes instantly and the chevron stays still. Underline links within sentences and omit their chevrons. Full-card actions also omit chevrons.
- Homepage project cards should show visuals for every non-AI project, including compact selected proof cards. AI/ML experiment cards remain text-only in the archive unless the user explicitly changes that direction.
- Archive cards are intentionally quieter than selected proof cards, but their visuals should still feel product-like and intentional: media should be large enough to read, bottom padding inside media wells should stay tight, and copy should start soon after the visual rather than leaving a large blank stage.
- Use the generated portrait near conversion points in the homepage contact card and project-page final CTA. The runtime portrait is `public/assets/profile/portrait.jpg`. Keep the old PNG URL available to existing links.
- Lead contact with “Email me about your project”, welcome employment inquiries, and keep LinkedIn secondary.
- Project detail case-study sections should feel like grouped inset surfaces: softer fill, lower border contrast, readable width, and less aggressive orange headings.
- The homepage hero keeps `/assets/hero/banner-apps.png`.
- Hero overlays should use black/elevated-color vignette gradients that fade into the `#000000` page background. Avoid bringing back the older blue-gray overlay tint because it clashes with the current Apple-like dark palette.
- The hero parallax relies on `src/scripts/parallax-hero.ts` and CSS in `src/styles/layout.css`.
- Keep SF Pro for site typography. Daniyar confirmed on December 9, 2026 that Apple granted permission to use SF Pro on this website. Prefer installed SF Pro Display or the Apple system font. The site uses compact Latin/Cyrillic WOFF2 files for Regular, Semibold and Bold, with full SF Pro faces for other glyphs. The private workspace keeps the original OTFs in its `assets/fonts/` library. This repository tracks the web fonts in `public/fonts/`.
- The homepage email button uses a white label on a deeper orange and has no chevron. On phones its label shares a left inset with About & Experience. Keep keyboard focus visible.
- Reduced motion disables parallax transforms and makes section jumps instant.
- A video hero starts on its poster when Reduce Motion is enabled. Enabling it during playback freezes the current frame. Visitors can still play the separate walkthrough.
  Only one project video autoplays. The visible hero or active walkthrough yields to the fullscreen viewer, and a background tab pauses playback.
- In the MountainXperience map comparison, keep the iPhone bezel stationary. The selected segment slides and the screen crossfades over 160ms. Both switch instantly with Reduce Motion.
- Supporting projects on service detail pages use the same cards as related case studies, with the service-specific contribution as the summary.
- Project detail pages lead with the project name, a first-person product and contribution introduction, and the existing project visual. Put the case narrative immediately after the hero. Follow it with available walkthroughs and concise facts covering role, delivery, and technology. Distinguish later availability or company closure from what Dan delivered.
- Project detail heroes should use the first renderable project media item as the background when available, then fall back to the global hero image. Case-study bodies should read as editorial sections, with only `Quick facts` and `Hard problems solved` treated as elevated cards.
- Darken project hero media to keep the centered introduction legible. All main page heroes share the homepage's full-width bottom rule. Use content-width dividers between sections. Keep the sticky return link, place project resources before related work, and point header Contact to the local project contact card.
- Tell the project story in delivery order. Give the highlights card a heading that names a concrete part of the work. Related projects reuse the Work card with the project name, its website thumbnail when available, and one sentence about the contribution readers can explore.
- Use case-study headings that describe the product, decision or constraint. Explain what Dan personally built and what the team did. Distinguish releases, prototypes, academic demos and client handoffs. Keep role and stack details in the existing summary cards.
- Project detail link sections should use the labels `Resources` and `Project links`, not the more utilitarian `Open the project`.
- Project links support App Store and Google Play store icons. Google Play links should use `type: "Google Play"` and the runtime icon at `public/assets/icons/google-play-icon.png`.
- Project screenshot/banner lightbox behavior enters through `src/scripts/project-lightbox.ts`, which delegates to focused modules in `src/scripts/project-media/`, and must stay keyboard accessible.
  In a zoomed still image, arrow keys pan toward the corresponding edge. Reset zoom recenters the image.
- Project walkthrough galleries stay on the selected slide until the visitor swipes or uses the arrows or dots. Opening a slide loads its fullscreen media. Reduced motion disables automatic video playback.
- `resolveProjectGallery` in `src/lib/projects.ts` selects the hero, video poster and ordered walkthrough slides together. When a project omits the gallery or supplies an empty list, its image or thumbnail supplies a single slide. Opting out hides the walkthrough and uses the site hero.
- The `Case study` label is a normal-case section heading, not the old uppercase eyebrow.

## Content Architecture

- Project content collection schema is in `src/content/config.ts`.
- `src/data/site.ts` is now a compatibility barrel that re-exports the focused data modules. Prefer focused imports for new first-party code.
- Project categories are defined in `src/data/project-taxonomy.ts`:
  - `Recent`
  - `Flagship`
  - `Production`
  - `Backend`
  - `Legacy`
  - `AI`
- Homepage positioning, proof points, selected-proof slugs, and project-outcome copy live in `src/data/homepage.ts`. Home and the Services directory render the same ordered `serviceListings` from `src/data/services.ts`. Edit a service’s `listing` for its card titles, page-specific descriptions and directory case-study example. Both cards use that service’s slug and icon. Services with a listing appear in catalog order.
- `src/data/services.ts` owns the service records: card copy, metadata, short introduction, service-specific scope, featured and supporting project proof, related-service slugs, and contact prompt. `src/pages/services/[slug].astro` is the shared static route/template with component-local styling and existing semantic tokens; do not duplicate it into separate implementations.
- Each service requires one `featuredProof` record and an ordered `supportingProof` list. Use an empty list when the featured case is the only example.
- Service detail pages use the compact landing hero, a single featured case with its website thumbnail directly below, and service-specific sections. Lead with UniClub for mobile, AirbaFresh for native iOS, Blackville's release for rescue and checkout for backend, Kalyan Studio for payments, HashtagGenerator for mobile AI, and Kaztour for automation. Include supporting cases only when directly relevant. Use quiet related links and the shared local contact card with a service-specific invitation. Keep existing service URLs and contact anchors.
- When the featured phone sits beside the story, size it to the text from the project name through the case-study link. Let supporting project cards take their height from their copy.
- Use the subtle accent gradient from the project highlights card for featured case studies on Home and service detail pages and the four main Services directory cards. Keep other cards on their regular surfaces. Project resource links use a centered, wrapping row. Service detail pages use the same sticky return link as projects, pointing to the Services directory.
- Service routes use trailing slashes: `/services/mobile-app-development/`, `/services/ios-app-development/`, `/services/app-rescue-modernization/`, `/services/storekit-payments-monetization/`, `/services/mobile-backend-api-integration/`, `/services/ai-mobile-app-integration/`, `/services/workflow-automation/`.
- Link relevant evidence on each service. Workflow automation uses Kaztour. HashtagGenerator integrated OpenAI directly into iOS and was handed over as an Xcode project. Use the App Store names for the two journals.
- Archive sections and category taxonomy live in `src/data/project-taxonomy.ts`.
- Owner/contact/meta data live in `src/data/identity.ts`.
- Runtime asset paths live in `src/data/assets.ts`. Serve hero, gallery preview and project card images as responsive, fingerprinted WebP files. The fullscreen viewer requests the original image on demand. Unversioned public assets revalidate; fingerprinted build assets can be cached immutably.
- Size phone previews for the visible phone inside each card. Keep intrinsic image dimensions, including the separate desktop UniClub source. Prioritize the hero and lazy-load walkthrough stills, card previews and contact media. The SEO suite checks image delivery in built HTML.
- Keep the homepage headline and supporting text fallback close to SF Pro metrics. Compare line counts before and after font loading at desktop and mobile widths if the hero copy or typography changes.
- Header navigation lives in `src/data/navigation.ts`.
- Current archive taxonomy is:
  - `Flagship Engineering`
  - `iOS Apps & Product Builds`
  - `Platforms & Backend`
  - `Legacy & Libraries`
  - `AI & ML Experiments`
- Recent public client/project proof should be placed in `Recent` first when it represents active commercial delivery, launch support, or current client work.
- `Meta Purchase Attribution Fix` should not be added as a public project page yet. Keep it as private/anonymized proposal knowledge unless a dedicated text-only/private case-study format is approved later.
- Runtime rendering should use normalized Astro fields:
  - `title`
  - `subtitle`
  - `description`
  - `category`
  - `typeTags`
  - `techTags`
  - `status`
  - `featured`
  - `priority`
  - `role`
  - `stack`
  - `links`
  - `thumbnail`
  - `image`
  - `banners`
  - `showMediaBanner`
  - `media`
  - `screenshots`
  - `thumbnailAlt` and `bannerAlts`
  - `highlights`
- The `wix` frontmatter block is archival only.
- The `wix` frontmatter block is optional for new hand-written project pages because they do not come from Wix imports.
- `src/data/local-assets.json` is retained for legacy migration scripts only, not runtime rendering.

## SEO Conventions

- Maintain `src/data/sitemap-lastmod.json` by canonical path. Record the timestamp with timezone of the latest substantive content, link, image description or structured data change. Include affected pages when shared content changes. Keep dates stable across builds, cosmetic edits and tooling changes. Add or retire entries with their routes. The release check compares the generated XML with these timestamps.
- Keep `public/favicon.ico` as the root fallback containing the unchanged 32px and 96px DK PNGs. Preserve the explicit PNG and Apple touch links.

- Keep SEO platform-neutral for Upwork, LinkedIn, resume, search, and direct client traffic. Do not add keyword stuffing, fake ratings, fake testimonials, fake service pricing, or claims that are not backed by the portfolio content.
- The production origin defaults to `https://dankurman.com`, with `SITE_URL` available for other public builds. Project canonical URLs use a trailing slash to match their sitemap entries. The release build checks every indexable page, the sitemap and robots.txt.
- Canonical links, social image metadata and structured data share the `absoluteUrl` resolver in `src/lib/seo.ts`. Built-page SEO checks parse HTML, JSON-LD and sitemap XML and derive expected URLs independently.
  Use the same trailing-slash paths in project cards and in-text case-study links.
- Homepage title and description are maintained in src/data/homepage.ts and cover product delivery and employment.
- Service pages have unique descriptive titles, descriptions, and H1s, inherited Open Graph/Twitter metadata, canonical URLs from `Astro.site`/`SITE_URL`, and generated sitemap entries. Keep each page useful for a distinct buyer intent; no artificial word-count targets, filler FAQs, near-duplicate landing pages, or location pages.
- Project titles use `{Project Title} Case Study | {Project Subtitle} | Dan Kurman`. For titles over the site's 70-character budget, omit "Case Study" and supply a shorter `seoSubtitle` only if needed. Keep the product name, search intent and author across search and social titles. Leave the H1 unchanged.
- Describe useful thumbnail details once in `thumbnailAlt`. Decorative imagery uses empty alt text. SwiftNetworkRouting has a placeholder thumbnail, so its share preview uses the portfolio image. Key `bannerAlts` by exact media path, including videos. Describe what the screenshots show or what a chart demonstrates. The hero, walkthrough controls and fullscreen viewer share these descriptions. Keep visible captions and action labels separate.
- Use each project’s `description` for search, social previews and CreativeWork. Describe Dan’s contribution in the first person and distinguish team work, prototypes, testing and releases.
- On About, follow AirbaFresh’s iOS leadership example with UniClub’s mobile and backend ownership before the role history.
- Give Work, Services and About descriptive search titles while keeping their navigation labels short. Link a case study to a service when the work just described gives the reader a concrete reason to follow it.
- Base metadata should include author, canonical URL, Open Graph locale, Open Graph image dimensions/type when known, Twitter card metadata, and the favicon set.
- JSON-LD is built in `src/lib/seo.ts`:
  - homepage emits `Person`, `ProfilePage`, and `WebSite`;
  - About & Experience emits its own `ProfilePage` pointing to the same homepage `#person`. Keep the existing address limited to the homepage and project graphs.
  - Work and Services emit `CollectionPage` with an ordered `ItemList` matching visible card and specialty links. Use the rendered data sources for names and destinations.
  - project pages emit `CreativeWork` and `BreadcrumbList`;
  - service pages omit breadcrumbs and emit `Service`, with a Person provider referencing the same homepage person ID; no added geography, prices, ratings, or reviews;
  - `Daniyar Kurmanbayev` is the full/legal person name and `Dan Kurman` is the public/alternate name;
  - reuse the homepage `#person` ID for authors, creators and providers. Use untagged LinkedIn and GitHub profile URLs for `sameAs`. Keep `siteOwner.expertise` grounded in public work, with native iOS first. The order of `knowsAbout` does not encode proficiency.
  - project `typeTags` and `techTags` are used as JSON-LD keywords.
- `src/data/work-groups.ts` owns each Work group's stable ID, legacy homepage bookmarks, navigation label, heading and ordered project slugs. Old bookmarks forward to the group ID. Preserve current homepage section anchors as on-page destinations.
- Set `relatedProjectSlugs` in each case study to one to three other projects in reading order. Lead with work that addresses a similar buyer problem or demonstrates a similar responsibility. Each entry must be unique and point to an existing project.
- Resolve curated project slugs for Home, Work, Services and related case studies with `createProjectLookup` in `src/lib/projects.ts`. Render references in their authored order. A missing entry fails the build with its slug and referring page.
- Favicon/search asset set should include `32x32`, `96x96`, and `180x180` Apple touch icon PNG files. Runtime `.DS_Store` files should not exist under `public/`.
- Technical SEO and structured data do not prove ranking improvements or guarantee a rich result. Use [Google's people-first SEO guidance](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [title guidance](https://developers.google.com/search/docs/appearance/title-link), [crawlable link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), and [Schema.org Service](https://schema.org/Service) when extending this architecture.

## Repository Structure Notes

- Homepage-specific styles are split under `src/styles/components/home/` by responsibility:
  - `proof.css`
  - `misc.css`
  - `services.css`
  - `selected-proof.css`
  - `archive.css`
- Keep those imports grouped in `src/styles/global.css` before the general project-card styles so shared homepage card rules do not override selected-proof/archive refinements.
- Project detail page styles are split under `src/styles/components/project/` by responsibility:
  - `hero.css`
  - `summary.css`
  - `media.css`
  - `links.css`
  - `contact.css`
  - `misc.css`
- Keep those imports grouped in `src/styles/global.css`; visual refactors should preserve import order unless snapshots are intentionally reviewed.
- All pages with a contact card use `ContactSection.astro`. Project pages retain their existing identity wording without a location line suffix. Ordinary section dividers use the shared `--section-space` inset (32px on phones, 48px on desktop). Hero layouts, card interiors and Work heading-to-grid spacing have their own rules.
- Wherever the contact portrait sits beside text, align its top and bottom edges with the text block. In stacked mobile cards, center a 112–144px square portrait above the text.
- `ArchiveProjectCard.astro` owns compact archive card rendering. `ProjectCard.astro` is the default/general project card and should not regain archive-only variant branches.
- `ProjectCardMedia.astro` and `ProjectCardContent.astro` are shared internals for default and archive project cards. Keep wrapper components separate and move shared card anatomy into these internals when it applies to both variants.
- Archive-specific card CSS lives with homepage/archive styling, while general project-card CSS remains in `src/styles/components/project-card.css`.
- Clickable content cards opt into `.interactive-card` on the element that lifts. `src/styles/components/interactive-card.css` owns title feedback, lift and pressed states. Compact project and Explore links use the keyboard-lift modifier to preserve their focus-visible behavior. Focus outlines stay on the individual links.
- `src/scripts/project-lightbox.ts` is the stable entrypoint for project media. Within `src/scripts/project-media/`, `lightbox.ts` handles dialog events and `lightbox-geometry.ts` calculates zoom levels and pan limits.
- The live Wix promo runtime has been removed (`WixPromoBar.astro` and `wix-promo.css`). Legacy Wix importer scripts/docs stay because they are migration/archive material.
- Runtime selectors have been renamed away from `.wix-*` to neutral names such as `.site-header-*`, `.section-*`, `.home-*`, `.project-*`, `.contact-*`, and `.case-study-*`. Do not introduce new `.wix-*` runtime selectors. Wix references should remain only in legacy migration/archive material or archival frontmatter.
- Dead Wix-era runtime helpers such as old text classes, divider helpers, promo styles, and obsolete project/contact tile styles have been removed. Add new component-local styles instead of restoring those generic helpers.
- `tests/content/content-integrity.test.ts` runs through `tsx` and imports the real TypeScript data modules for taxonomy/assets instead of parsing them with source-code regexes.
- `npm run check` uses `astro check` and is part of `npm test`. Keep source and test TypeScript strict enough for this to stay useful.
- `npm test` builds once for SEO, visual and interaction checks. The browser suites run sequentially on the same preview port. Each uses `playwright.prebuilt.config.ts` to serve that build. Standalone Playwright runs use the default configuration, which builds before previewing.

## Asset Conventions

- Use the project's iPhone bezel artwork when showing iPhone screens on the website. For comparisons, keep both phones at the same size and preserve map attribution.

- Asset folders and files under `public/assets` should stay snake case or already-established slug case where project slugs use hyphens.
- Runtime project assets live under `public/assets/projects/<project-slug>/`.
- Common runtime names:
  - `thumbnail.png`
  - `banner.png`
  - `screenshots/screenshot-1.png`, etc.
  - `media-1.mov`, etc. when a project uses video media
- Current assets include:
  - `public/assets/hero/banner-apps.png`
  - `public/assets/favicon/favicon-32.png`
  - `public/assets/favicon/favicon-96.png`
  - `public/assets/favicon/apple-touch-icon.png`
  - `public/assets/profile/portrait.jpg`
  - `public/assets/logo/logo-horizontal.png`
  - `public/assets/icons/*.png`
  - `public/assets/seo/seo-image.png`
- If new Figma exports are added later, keep them under a `figma/` subfolder in that project folder.
- Figma exports may be stored in project asset folders for archival/future use without being exposed in the UI.
- If multiple banner source exports are added later, keep them under a `banners/` subfolder unless the runtime banner is the root `banner.png`.
- Top-level project `banners` should point to runtime files under `public/assets/projects/<project-slug>/banners/`. Order named platform banners as Mobile, then Web, then Telegram Bot.
- Current multi-banner projects are `uniclub`, `istokhome`, `asl-recognition`, `disaster-tweets`, and `driver-drowsiness-detection`.
- `driver-drowsiness-detection` uses a video demo as the first banner slide at `public/assets/projects/driver-drowsiness-detection/banners/demo.mp4`, followed by the still screenshot banner.

## Existing Portfolio Projects

Current MDX projects:

- `blackville`: Recent. Black-owned marketplace iOS app plus PHP/CodeIgniter backend launch stabilization. Swift/UIKit, Stripe PaymentSheet, Apple Pay, Firebase Crashlytics, PHP, MySQL.
- `mountainxperience-tracking`: Recent. Cross-platform mountain safety tracking app with Firebase backend automation, background location, late-back alerts, and OS map layers. SwiftUI, Kotlin/Compose, Firebase, Google Maps, Ordnance Survey tiles.
- `kalyan-studio-apps`: Recent. Restored original Lehra Studio Pro buyers’ access on iOS. The client brought Dan back for the Heritage Collection paywall on iOS and Android. Google Play purchases were tested across four Android apps. Production rollout on Android remains unverified.
- `end-of-day`: Recent. Minimal SwiftUI journaling app built from Figma to App Store. StoreKit 2 one-time unlock, local-only persistence, Lottie, TestFlight/App Store release support.
- `stop-overthinking`: Recent. SwiftUI guided journaling app with SwiftData, private CloudKit sync, StoreKit 2, prompt rotation, writing history, and App Store release support.
- `snowdon-summit-weather`: Recent. SwiftUI/WKWebView replacement for a broken production weather app plus native Android version. SwiftUI, WKWebView, Kotlin, Jetpack Compose.
- `slackless`: Flagship. iOS Screen Time productivity app. Solo product/design/engineering. Swift, Screen Time APIs, RxSwift, Clean Architecture. App Store and GitHub links.
- `apprevshare-ios-sdk`: Flagship. Passive StoreKit 2 revenue attribution SDK. Swift Package, StoreKit 2, networking. Client paused further SDK work.
- `devicecluster`: Flagship. iOS + Rust proximity/P2P PoC. SwiftUI, Nearby Interaction, MPC, Rust, H3.
- `airbafresh`: Flagship. Production grocery delivery iOS app. UIKit, RxSwift, Moya, Firebase.
- `hashtaggenerator`: Production. SwiftUI creator tool using text/image AI API hashtag generation, StoreKit 2 credit packs, SwiftData history, and Keychain-backed credits. This is the main public proof for AI API integration in native iOS without claiming custom ML/model training.
- `kex`: Production. Led the three-person iOS team through the address-dependent ordering rewrite, then took over the Django backend. The app shipped and was later discontinued when KEX moved to third-party delivery apps.
- `24goals`: Production. Goal tracking app that reached Top-8 Productivity and Top-100 overall on launch. UIKit, RxSwift, StoreKit, Firebase.
- `mentalmind`: Production. Meditation/self-development iOS app rebuilt from scratch. UIKit, StoreKit, AVFoundation, RxSwift.
- `istokhome`: Backend. Django/DRF marketplace backend for interior designers and home services. Celery, CloudPayments.
- `uniclub`: Backend. iOS app plus Django backend for children's class booking. UIKit, Alamofire, Django, Celery.
- `kaz-tour-telegram-bot`: Backend. Telegram lead-generation bot synced to Bitrix24. Python, Django, Telegram API, SpeechKit.
- `mig`: Legacy. Currency exchange app redesign and reservation features. UIKit, Alamofire, Firebase.
- `magazinchik`: Legacy. 15-minute grocery delivery app concept. UIKit, RxSwift, Alamofire, Yandex Maps.
- `swiftnetworkrouting`: Legacy. Lightweight Swift networking library on Alamofire. Open-source.
- `driver-drowsiness-detection`: AI. YOLOv5 drowsiness/yawn/closed-eye detection with Flask/Docker demo.
- `disaster-tweets`: AI. NLP classifier for disaster-related tweets. Python, TF-IDF, GRU, Django.
- `asl-recognition`: AI. Computer vision pipeline for ASL hand sign detection/classification.

## Additional Client Project Knowledge Captured From Notes

These projects were supplied in detailed notes/conversation summaries and may be used for future case studies or private summaries. Do not include credentials, passwords, SSH details, or private client access information in portfolio copy.

### MountainXperience Tracking

- Client: Simon Pearce / MountainXperience.
- Product: iOS/Android mountain tracking app with Firebase backend and Ordnance Survey map support.
- Key iOS stack: SwiftUI, Firebase, Google Maps SDK, Ordnance Survey raster tiles, Lottie, SnapKit.
- Key Android stack: Kotlin, Jetpack Compose, Material 3, Hilt, StateFlow/MVVM, Firebase, Google Maps Compose, WorkManager, foreground location service.
- Backend: Firebase Cloud Functions v2, TypeScript, Node.js 24, `europe-west3`.
- Important feature work:
  - OS Leisure maps could not be plugged directly into Google tile overlays because Leisure tiles are British National Grid EPSG:27700, while Google overlays use Web Mercator EPSG:3857.
  - Workaround implemented by fetching OS ZXY tiles, caching on disk, reprojecting BNG to Web Mercator, and using fallback behavior.
  - Tracking session fields include `stoppedAt`, `stoppedAtServer`, and `lateMarkedAt` with distinct semantics.
  - Active/late/stopped sessions shown live; stopped sessions remain as grey pins for 60 minutes.
  - Position updates throttled to 5 minutes with buffering and background/significant-location resilience.
  - Backend sends notifications and late-back emails using OS grid references.
- Operational notes:
  - Secrets/signing files must stay local and out of commits.
  - Functions repo has strongest automated tests; iOS/Android rely more on manual/device testing.

### Kalyan Studio Apps

- Client: Aryan Prasad / Kalyan Studio Apps.
- Product: Multi-target native iOS music practice/accompaniment app for Indian classical dance/music.
- Targets:
  - Lehra Studio Pro
  - Kathak Studio
  - Lehra Studio Sarangi
  - Lehra Studio Ultimate
- Stack: Objective-C, Objective-C++, C++, one Swift StoreKit bridge, UIKit storyboards, TheAmazingAudioEngine, custom C++ DSP/time-stretching, Firebase Analytics, legacy Flurry startup.
- Core monetization work:
  - Migrated from StoreKit 1/deprecated receipt-style logic to StoreKit 2.
  - Added `AIStoreKit2Bridge.swift` and centralized purchase/restore/entitlement handling in `AIIapManager`.
  - Added legacy paid-app unlock logic using StoreKit 2 `AppTransaction.originalPurchaseDate` for users who bought the app before it moved from paid to free with a non-consumable IAP.
  - Important caveat: `originalAppVersion` on iOS is not reliable for marketing version comparison; original purchase date was the chosen path.
  - Sandbox/TestFlight original purchase date behavior is limited, so real production validation was needed with legacy users.
- Other work:
  - Cleaned and reorganized a large legacy repo into clearer `Source`, `Audio`, `Core`, `Targets`, `Config`, `ThirdParty`, and `Tests` areas.
  - Added data-driven color metadata for instruments, taals, and raags via plist keys.
  - Added Firebase Analytics for instrument, taal, raag, playback start/stop, BPM, duration, and stop reason.
  - Documented safe audio-library replacement workflow through Finder/Xcode and `data_pro.plist`.
- Operational notes:
  - Audio asset/library updates require exact file names unless plist file-name references are updated.
  - Icon size notes were user reference only and should not be imported as portfolio content.

### Blackville

- Client: Julian Reefer / Blackville.
- Product: Black-owned marketplace iOS app plus backend.
- Repos:
  - `Blackville-backend`: CodeIgniter/PHP backend with MySQL schema, buyer/vendor/admin APIs, Stripe, admin/vendor panels.
  - `blackville-iOS`: Swift/UIKit buyer app.
- Backend stack: CodeIgniter 3.1.5, MySQL, Composer, `stripe/stripe-php`, PHPMailer, PayPal payout SDK.
- iOS stack: Swift 5, UIKit, CocoaPods, Alamofire, SnapKit, SDWebImage, Stripe PaymentSheet/Apple Pay, Firebase Messaging/Analytics, Google Sign-In, Facebook SDK, IQKeyboardManagerSwift, SkeletonView.
- Major work:
  - Reviewed launch readiness, stability risks, recurring bugs, Stripe/Apple Pay feasibility, and soft-launch strategy.
  - Fixed category crash/state issues, product-not-found persistence, hidden beta-only features, product/store image scaling, Kulture Wall image fallback/variant issues, and admin product image attribution.
  - Integrated Firebase Crashlytics.
  - Set up TestFlight external testing and later App Store submission.
  - Added Sign in with Apple and removed confusing phone/referral fields.
  - Rebuilt checkout around server-side Stripe PaymentIntent creation, Stripe PaymentSheet, Apple Pay, address selection, order confirmation, and webhook recovery.
  - Added order emails for admin/customer and fixed `My Orders`, delivery address visibility, order details, price mismatch, and checkout security gaps.
  - Added expandable product images and improved order UX.
  - Created deployment/local schema documentation and cleanup/refactor points.
- Security incident:
  - A malicious Xcode build phase was discovered in the iOS project, apparently introduced by a previous freelancer.
  - It decoded and executed remote `curl | sh` style payloads during Xcode builds.
  - Treat this as an incident in any future write-up. Do not include secret values.
  - Recommended actions included revoking old TestFlight builds, rebuilding from a clean machine, rotating project secrets, and treating affected builds as untrusted.
- Operational notes:
  - Weekly cap later reduced to 10 hours/week.
  - Focus priorities after launch were checkout/payments/order fulfillment UX before broader security/architecture cleanup.

## Testing And QA

Use these routinely:

- `npm run check`
- `npm run test:unit`
- `npm run test:content`
- `npm run test:seo`
- `npm run build`
- `npm run test:interaction`
- `npm run test:visual`
- `npm test`

Update visual baselines only when intentional:

- `npm run test:visual:update`

Important checks already covered:

- every project, service and main page has working visitor entry points and fits mobile, navigation-breakpoint and desktop widths in Chromium, WebKit and Firefox,
- non-AI project content must define at least one renderable visual path,
- mobile nav open/close/link-close/keyboard behavior,
- project banner lightbox keyboard behavior,
- reduced motion disables parallax,
- built HTML contains homepage/project SEO metadata, JSON-LD, canonical links, favicon links, and valid related case-study links,
- all service routes have unique metadata, canonical/social URLs, Service/provider data, homepage links, valid proof links, related services, contact, and sitemap coverage; SEO tests honor `SITE_URL` so an alternate-origin build can verify portability,
- project walkthroughs expose the original media in the authored order, with keyboard-accessible fullscreen controls,
- the Services directory and homepage retain the agreed service order, icons and destinations,
- client and hiring journeys, legacy bookmarks, 404 recovery and local fragment/asset integrity,
- automated axe accessibility checks on every main, service and project page and the 404 response,
- Chromium visual snapshots for Home, Work, About, Services and representative service and project detail pages at their configured viewport sizes.

## Commit And Workflow Rules

Follow the implementation and decision workflow in `AGENTS.md`. For an exact thumbnail replacement, verify the project references the intended asset and compare the served bytes with the supplied PNG.

- Use commit prefixes from `AGENTS.md`:
  - `feat: `
  - `refactor: `
  - `fix: `
- Automatically update this file when new durable knowledge appears, including source-of-truth decisions, design/product decisions, asset/content conventions, project/client technical summaries, and testing/workflow expectations.
- Do not wait for the user to explicitly ask for documentation updates when knowledge should carry into future chats.
- If adding workflow rules or future-session guidance, update `AGENTS.md`.
- Keep commits focused and split by intent.
- Do not commit credentials, local signing files, private keys, or client passwords.
