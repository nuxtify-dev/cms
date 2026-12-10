<div align="center">
  <img src="./nuxtify-banner.png" alt="Nuxtify CMS" />
</div>

# Nuxtify CMS

The open-source [Nuxt](https://nuxt.com/) and [Vuetify](https://vuetifyjs.com/) CMS built for humans and AI agents—combining [Nuxt Content](https://content.nuxt.com/), [Nuxt SEO](https://nuxtseo.com/), typed Zod schemas, MDC page blocks, and documentation layouts on top of [`@nuxtify/pages`](https://github.com/nuxtify-dev/pages).

[![npm version][npm-version-src]][npm-version-href]
[![📖 Docs][docs-src]][docs-href]
[![🏀 Playground][playground-src]][playground-href]
[![License][license-src]][license-href]

> [!NOTE]
>
> **Public Preview:**
> This module is under active development. While it is already used to power a [handful of sites](https://nuxtify.dev/showcase) in production, expect things to change frequently. Breaking changes are called out in the [changelog](https://github.com/nuxtify-dev/cms/blob/main/CHANGELOG.md).

## 🧩 What's Bundled

Installing `@nuxtify/cms` automatically installs and pre-configures:

- **[`@nuxtify/pages`](https://github.com/nuxtify-dev/pages)** (and [`@nuxtify/core`](https://github.com/nuxtify-dev/core)) — responsive page layouts, header/footer navigation, newsletter forms, [Vuetify 3](https://vuetifyjs.com/), and [Nuxt Image](https://image.nuxt.com/) ([40+ image providers](https://image.nuxt.com/get-started/providers)).
- **[Nuxt Content (v3)](https://content.nuxt.com/)** (`@nuxt/content`) — Markdown/MDC content engine, SQLite-backed queries, and typed content collections.
- **[Nuxt SEO](https://nuxtseo.com/)** (`@nuxtjs/seo`) — automatic sitemaps, `robots.txt`, Schema.org structured data, and SEO meta tags wired directly to your collections.

## ✨ Features

- **6 Structured Content Collections & Routes** — Pre-built list and detail pages for `pages`, `articles`, `docs`, `topics`, `contributors`, plus opt-in `notes` and `tags`—each toggleable with customizable `routePrefix` ([Collections Guide](https://nuxtify.dev/docs/guides/content/collections)).
- **Typed Zod Schemas** — Ready-to-use frontmatter schemas exported from `@nuxtify/cms/content`, plus `createSeoSchema()` for extending or adding custom collections ([Content Schemas Reference](https://nuxtify.dev/docs/reference/schemas-and-utilities/content-schemas)).
- **SEO & Schema.org Out of the Box** — Powered by [Nuxt SEO](https://nuxtseo.com/), automatically excluding drafts, future-scheduled content, and disabled collections from `sitemap.xml` and `robots`, with `useArticleSchema`, `useDocSchema`, and `useContentPageSchema` ([SEO & Schema Guide](https://nuxtify.dev/docs/guides/production/seo-and-schema)).
- **Drafts & Scheduled Publishing** — Production-safe composables (`usePublicCollection`, `usePublicCollectionNavigation`, `usePublicCollectionSurroundings`) automatically filter out `draft: true` and future `publishedAt` items ([Drafts & Scheduling Guide](https://nuxtify.dev/docs/guides/content/drafts-and-scheduling) · [CMS Composables](https://nuxtify.dev/docs/reference/composables/cms-composables)).
- **16+ MDC Page-Block Components** — Compose marketing and landing pages directly in Markdown with `PageHero`, `PageSection`, `PageGrid`, `PageFaq`, `PageCta`, `PageSplitList`, `PageBanner`, `PageCard`, `PageBreadcrumbs`, and more ([Authoring & Page Blocks](https://nuxtify.dev/docs/guides/content/authoring-and-page-blocks) · [Page Blocks Reference](https://nuxtify.dev/docs/reference/components/page-blocks)).
- **Built-in Docs & Blog UX** — Includes `DocsSidebar`, `DocsPrevNext`, `DocsMobileBar`, `DocsTabs`, sticky scrollspy `PageToc`, `AuthorByline`, and automatic reading time via `useReadingTime` ([Documentation Sites Guide](https://nuxtify.dev/docs/guides/content/documentation-sites) · [Blog & Content Components](https://nuxtify.dev/docs/reference/components/blog-and-content) · [Docs Components](https://nuxtify.dev/docs/reference/components/docs)).

## ♾️ Why Nuxtify?

Generating code is cheap, maintaining it isn't. Nuxtify is a modular collection of [Nuxt modules](https://nuxt.com/docs/guide/concepts/modules) built around **progressive upgrading**: keep layout, content, and technical SEO plumbing inside versioned packages updated via `npm update`, and override only the components, layouts, composables, or utilities you outgrow.

Because all content, configuration, and overrides live locally in Git with typed Zod schemas and pre-built MDC page blocks, both developers and AI coding agents work within clean constraints instead of creating dozens of boilerplate files.

Read [Why Nuxtify?](https://nuxtify.dev/why-nuxtify), the [Introduction](https://nuxtify.dev/docs/getting-started/introduction), and the [Overriding Defaults Guide](https://nuxtify.dev/docs/guides/customization/overriding-defaults) to learn more.

## 🗺️ Nuxtify Modules

| Module | Purpose | Docs |
| --- | --- | --- |
| [`@nuxtify/core`](https://github.com/nuxtify-dev/core) | Core foundation (Vuetify 3, Nuxt Image, base UI primitives, composables & utils) | [Core Options](https://nuxtify.dev/docs/reference/configuration/core-options) |
| [`@nuxtify/pages`](https://github.com/nuxtify-dev/pages) | Single and multi-page website layouts, header/footer, navigation & forms | [Pages Options](https://nuxtify.dev/docs/reference/configuration/pages-options) |
| **[`@nuxtify/cms`](https://github.com/nuxtify-dev/cms)** _(this module)_ | File-based CMS with Nuxt Content v3, Nuxt SEO, Zod schemas, docs & page blocks | [CMS Options](https://nuxtify.dev/docs/reference/configuration/cms-options) |
| [`@nuxtify/app`](https://github.com/nuxtify-dev/app) | Client-only SPA module for SaaS & AI tools _(v0.x deprecated; rewrite in progress)_ | [Modules Overview](https://nuxtify.dev/docs/getting-started/modules) |

See [Modules & Architecture](https://nuxtify.dev/docs/getting-started/modules) for how the ecosystem fits together.

## 🚀 Quick Start

### Recommended: Start with Nuxtify Starter

The preferred way to start a new `@nuxtify/cms` project is the official [**Nuxtify Starter**](https://github.com/nuxtify-dev/starter) template. Click **"Use this template"** on GitHub or scaffold locally with `giget`:

```bash
npx giget@latest gh:nuxtify-dev/starter my-site
cd my-site
npm install
npm run dev
```

Nuxtify Starter comes pre-wired with `@nuxtify/cms`, `content.config.ts` schemas, `app/app.config.ts`, `vuetify.config.ts`, `AGENTS.md`, `nuxt-ai-ready` (`/llms.txt`), and ESLint + `mdclint` (`npm run check`). It is **ready to deploy to Cloudflare Workers + NuxtHub D1** out of the box (set `NAME` and `DATABASE_ID`)—and because it is a standard Nuxt project, you can deploy it anywhere (Cloudflare Pages, Vercel, Netlify, Node.js, Docker, or any [Nuxt-supported host](https://nuxt.com/deploy)).

### Existing Nuxt Project

To add `@nuxtify/cms` to an existing Nuxt project:

#### 1. Install the module

```bash
npx nuxt module add @nuxtify/cms
```

#### 2. Configure `nuxt.config.ts`

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxtify/cms'],
  nuxtifyCms: {
    /* module options */
  },
})
```

#### 3. Configure content collections

Import the built-in Zod schemas from `@nuxtify/cms/content` in your `content.config.ts`:

```ts
// content.config.ts
import { defineCollection, defineContentConfig } from '@nuxt/content'
import {
  articleSchema,
  contributorSchema,
  docSchema,
  noteSchema,
  pageSchema,
  topicSchema,
} from '@nuxtify/cms/content'

export default defineContentConfig({
  collections: {
    pages: defineCollection({ type: 'page', source: '*.md', schema: pageSchema }),
    articles: defineCollection({ type: 'page', source: 'articles/*.md', schema: articleSchema }),
    contributors: defineCollection({ type: 'page', source: 'contributors/*.md', schema: contributorSchema }),
    topics: defineCollection({ type: 'page', source: 'topics/*.md', schema: topicSchema }),
    notes: defineCollection({ type: 'page', source: 'notes/*.md', schema: noteSchema }),
    docs: defineCollection({ type: 'page', source: 'docs/**', schema: docSchema }),
  },
})
```

Want to add domain-specific collections with full SEO, draft, and scheduled-post sitemap filtering? See [Adding Custom Collections](https://nuxtify.dev/docs/guides/content/collections#adding-custom-collections) and the [Content Schemas Reference](https://nuxtify.dev/docs/reference/schemas-and-utilities/content-schemas) for extending `pageSchema` and merging `createSeoSchema()`.

### Next Steps

- Follow the [Installation](https://nuxtify.dev/docs/getting-started/installation), [Configuration](https://nuxtify.dev/docs/getting-started/configuration), and [Build with AI](https://nuxtify.dev/docs/getting-started/build-with-ai) guides.
- Try it in your browser with the [Playgrounds](https://nuxtify.dev/docs/getting-started/playgrounds), or browse [`nuxtify.dev`](https://github.com/nuxtify-dev/nuxtify.dev) as a full production reference.
- Ship to Cloudflare Workers, static hosts, or Node.js with the [Deployment Guide](https://nuxtify.dev/docs/guides/production/deployment).

## 🔧 Configuration

### Module options

Configure build-time options under `nuxtifyCms` in `nuxt.config.ts`—especially `content.<collection>.enabled` and `content.<collection>.routePrefix` (setting those in `app.config.ts` will not disable routes or exclude them from the sitemap). Runtime brand, navigation, and UI settings go under `nuxtify` in `app.config.ts`.

- [CMS Options Reference](https://nuxtify.dev/docs/reference/configuration/cms-options)
- [Module TypeScript Types](https://github.com/nuxtify-dev/cms/blob/main/src/runtime/types/module.ts)

### Overriding the defaults

If you need to override a [component](https://nuxt.com/docs/guide/directory-structure/components), [page](https://nuxt.com/docs/guide/directory-structure/pages), or [layout](https://nuxt.com/docs/guide/directory-structure/layouts), create a file with the same name in the corresponding directory of your project. To override a [composable](https://nuxt.com/docs/guide/directory-structure/composables) or [utility](https://nuxt.com/docs/guide/directory-structure/utils), create a function with the same name in your project.

See the [Overriding Defaults Guide](https://nuxtify.dev/docs/guides/customization/overriding-defaults) for examples.

## ✅ Updates

See [✨ Release Notes](/CHANGELOG.md) and the [Upgrading & Troubleshooting Guide](https://nuxtify.dev/docs/guides/production/upgrading-and-troubleshooting).

```bash
# Minor and patch versions
npm update @nuxtify/cms --save

# Major versions
npm install @nuxtify/cms@latest --save
```

## ❤️ Contributing

Contributions are welcome!

- **Reporting Bugs:** [Open a new issue](https://github.com/nuxtify-dev/cms/issues/new).
- **Suggestions:** Have ideas to enhance Nuxtify? [Open a feature request](https://github.com/nuxtify-dev/cms/issues/new).
- **Local Development:** Submit a pull request using the commands below.

## 🏠 Local Development

```bash
# Install dependencies
npm install

# Generate type stubs
npm run dev:prepare

# Develop with the playground
npm run dev

# Build the playground
npm run dev:build

# Run ESLint & type checks
npm run lint
npm run test:types

# Run Vitest
npm run test
npm run test:watch
```

Learn more about [authoring Nuxt modules](https://nuxt.com/docs/guide/going-further/modules).

## ⚖️ License

[MIT](https://github.com/nuxtify-dev/cms/blob/main/LICENSE)

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@nuxtify/cms/latest.svg?style=flat&colorA=020420&colorB=00DC82&label=version
[npm-version-href]: https://npmx.dev/package/@nuxtify/cms
[docs-src]: https://img.shields.io/badge/%F0%9F%93%96_Docs-nuxtify.dev-00DC82?labelColor=020420
[docs-href]: https://nuxtify.dev/docs
[playground-src]: https://img.shields.io/badge/%F0%9F%8F%80_Playground-Demo-00DC82?labelColor=020420
[playground-href]: https://stackblitz.com/github/nuxtify-dev/cms?file=playground%2Fapp.vue
[license-src]: https://img.shields.io/npm/l/@nuxtify/cms.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmx.dev/package/@nuxtify/cms
