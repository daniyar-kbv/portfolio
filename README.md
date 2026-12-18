# Daniyar Kurmanbayev Portfolio

Static Astro rebuild of Daniyar Kurmanbayev’s Wix portfolio. The site is content-driven, ships as a static build, and is intended for Cloudflare Pages.

## Golden Source

The checked-in Astro project is now the source of truth for the live site.

- Case-study content lives in `src/content/projects/*.mdx`
- Shared contact data lives in `src/data/site.ts`
- The copied runtime assets live in `public/assets/`
- The legacy asset lookup manifest lives in `src/data/local-assets.json`

The Wix CSV and asset export workflow is retained only as legacy migration tooling. Use it only when you intentionally need to rebuild checked-in content from the original Wix export, not for routine site edits.

## Tech Stack

- Astro
- TypeScript
- Tailwind CSS
- MDX
- Astro Content Collections
- Cloudflare Pages

## Project Structure

- Case-study content: `src/content/projects/*.mdx`
- Legacy local asset manifest: `src/data/local-assets.json`
- Local asset copies: `public/assets/`
- Site metadata and contact data: `src/data/site.ts`
- Service content and proof mapping: `src/data/services.ts`
- Shared service page template: `src/pages/services/[slug].astro`
- Legacy Wix migration scripts: `scripts/legacy-wix/`

Source content used for imports:

- `/Users/daniyar.kbv/Downloads/codex_portfolio_context_wix_content.md`
- `/Users/daniyar.kbv/Documents/Work/Portfolio/Wix content/*.csv`

## Local Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Install the matching test browsers after installing dependencies or upgrading Playwright:

```bash
npx playwright install chromium webkit firefox
```

Run visual regression checks against the production preview in Chromium:

```bash
npm run test:visual
```

Run visitor journeys, responsive layout, card interactions, gallery, keyboard and reduced-motion checks in Chromium, WebKit and Firefox:

```bash
npm run test:interaction
```

The interaction suite also crawls local links, fragments and assets, and runs axe accessibility checks in Chromium. To reproduce one engine's result, append `-- --project=webkit` (or `chromium` or `firefox`). Run Playwright suites sequentially because they share the preview port and results directory.

Run golden-source content integrity checks:

```bash
npm run test:content
```

Check Astro/TypeScript and built-page SEO (including service routes and sitemap):

```bash
npm run check
npm run test:seo
```

`test:seo` uses `SITE_URL` when supplied, matching the build configuration. Service copy and routes derive from `src/data/services.ts`; proof links must resolve to checked-in project pages. Preserve distinct buyer intent and verified project context when editing them.

Run the full local test suite:

```bash
npm test
```

After Astro, unit and content checks, `npm test` builds once. SEO checks read that build, then the visual and interaction suites each start a fresh preview of the same files. Running `test:seo`, `test:visual` or `test:interaction` individually still builds first.

Update committed visual baselines only when the current rendered site is intentionally becoming the new source of truth:

```bash
npm run test:visual:update
```

Preview the production build locally:

```bash
npm run preview
```

## Editing Workflow

To add or edit a project, update the relevant file in `src/content/projects/*.mdx` directly. Those files now define the live project content and should be edited by hand unless you are intentionally rebuilding from the Wix export.

To update project images or other runtime assets, add or replace files under `public/assets/`. Use those paths from the MDX frontmatter or page components.

Project pages render their banner/media area when `showMediaBanner` is `true`. Use the top-level `banners` array for swipeable multi-banner projects, including still images or video demo slides, or fall back to the normalized `image` field for single-banner projects. Keep archived Wix metadata under the `wix` key for reference only; runtime rendering should use the Astro frontmatter fields.

The live app reads explicit asset paths from Astro content and `src/data/site.ts`. `src/data/local-assets.json` is retained for the legacy Wix migration scripts only.

Safe to run routinely:

- `npm run dev`
- `npm run build`
- `npm run test:content`
- `npm run test:visual`
- `npm run test:interaction`
- `npm test`
- `npm run test:visual:update` when the current render is the intended new baseline

Legacy migration-only scripts:

- `npm run legacy:wix:assets`
- `npm run legacy:wix:import`
- `npm run legacy:wix:refresh`

These scripts rebuild checked-in content and assets from the original Wix CSV and asset exports. They are useful for migration recovery work, but they should not be part of normal site editing. Review their diffs before keeping the result.

Raw Wix metadata in each project MDX file is retained as archival frontmatter under the `wix` key. The rendered site should use the normalized Astro fields and checked-in local assets. Moving that archival metadata out of MDX can be considered later as a dedicated content migration, but it is intentionally not part of routine editing.

Legacy Wix contact-link exports are archival only. If the importer is run, it writes them under `scripts/legacy-wix/archive/` instead of recreating runtime contact data.

## Cloudflare Pages Deployment

The generated section of `public/_redirects` maps branded sharing paths to existing pages with approved campaign parameters. Refresh it with the attribution generator alongside the campaign allowlist. Preserve manual asset redirects. The build checks capacity, destinations and sitemap separation.

For local HTTP checks, build first, serve `dist` with `wrangler pages dev dist --ip 127.0.0.1 --port 4399`, then run `node scripts/check-short-links.mjs` in a second terminal. Astro preview alone does not exercise Pages redirects.

- Build command: `npm run build`
- Output directory: `dist`
- Node version: use the current project runtime, Node 20+ is recommended
- The default public origin is `https://dankurman.com`. Set `SITE_URL` for an alternate public origin. `npm run build` verifies built canonicals, Open Graph URLs, sitemap entries and robots.txt, and rejects localhost metadata.

## Notes

- `src/pages/robots.txt.ts` serves the robots file dynamically.
- `src/pages/404.astro` handles the not-found page.
- Generated migration output and copied assets are intentionally checked in so the site builds without rerunning the legacy Wix pipeline.
- Visual snapshots are a QA guardrail for the Wix replacement. Review screenshot diffs before updating baselines, and update them only for intentional content or design changes.
- The Wix importer and asset mapper live under `scripts/legacy-wix/` to make their migration-only role explicit.
