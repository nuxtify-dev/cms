# Changelog

## v0.5.0

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.4.3...v0.5.0)

### 🩹 Fixes

- **ui:** Docs last updated ([78fef01](https://github.com/nuxtify-dev/cms/commit/78fef01))
- Html validation issues ([b243dc3](https://github.com/nuxtify-dev/cms/commit/b243dc3))

### 💅 Refactors

- ⚠️  Augment NuxtifyConfig schema and drop useNuxtifyConfig override ([8ffd002](https://github.com/nuxtify-dev/cms/commit/8ffd002))

### 📖 Documentation

- Add Nuxtify starter installation method ([f09c76d](https://github.com/nuxtify-dev/cms/commit/f09c76d))

### 🏡 Chore

- Normalize line endings to LF ([04e5142](https://github.com/nuxtify-dev/cms/commit/04e5142))

#### ⚠️ Breaking Changes

- ⚠️  Augment NuxtifyConfig schema and drop useNuxtifyConfig override ([8ffd002](https://github.com/nuxtify-dev/cms/commit/8ffd002))

## v0.4.3

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.4.2...v0.4.3)

### 🚀 Enhancements

- Add ProsePre component ([ed1ee36](https://github.com/nuxtify-dev/cms/commit/ed1ee36))
- Add ProseCode component ([ef11f60](https://github.com/nuxtify-dev/cms/commit/ef11f60))
- **docs:** Add configurable lastUpdated ([c2a0a23](https://github.com/nuxtify-dev/cms/commit/c2a0a23))

### 🩹 Fixes

- HtmlValidate in @nuxt/hints ([8b8c12c](https://github.com/nuxtify-dev/cms/commit/8b8c12c))
- **ui:** Remove toc fade ([1fdb680](https://github.com/nuxtify-dev/cms/commit/1fdb680))
- **styles:** Define default line-clamp ([534156c](https://github.com/nuxtify-dev/cms/commit/534156c))

### 📖 Documentation

- Add example extending pageSchema ([665af0e](https://github.com/nuxtify-dev/cms/commit/665af0e))
- Fix page schema example ([9b0b857](https://github.com/nuxtify-dev/cms/commit/9b0b857))
- Revamp README with CMS features, Nuxt SEO/Content, and docs links ([7d16423](https://github.com/nuxtify-dev/cms/commit/7d16423))
- Positioning overhaul ([1a405a5](https://github.com/nuxtify-dev/cms/commit/1a405a5))

### 🏡 Chore

- **pkg:** Update description and add keywords ([3078e68](https://github.com/nuxtify-dev/cms/commit/3078e68))

## v0.4.2

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.4.1...v0.4.2)

### 🚀 Enhancements

- Export nuxt content schemas ([1dca248](https://github.com/nuxtify-dev/cms/commit/1dca248))
- Add createSeoSchema utility ([3986d65](https://github.com/nuxtify-dev/cms/commit/3986d65))

### 🔥 Performance

- Skip registering CMS routes overridden by host app ([1bb8acc](https://github.com/nuxtify-dev/cms/commit/1bb8acc))

## v0.4.1

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.4.0...v0.4.1)

### 🩹 Fixes

- Preserve Nuxt context across awaits in public collection queries ([ec8b2ed](https://github.com/nuxtify-dev/cms/commit/ec8b2ed))

## v0.4.0

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.3.1...v0.4.0)

### 🩹 Fixes

- Allow markdown in page card components ([d77dfa1](https://github.com/nuxtify-dev/cms/commit/d77dfa1))

### 💅 Refactors

- ⚠️  Disable notes by default ([00a9a3d](https://github.com/nuxtify-dev/cms/commit/00a9a3d))

#### ⚠️ Breaking Changes

- ⚠️  Disable notes by default ([00a9a3d](https://github.com/nuxtify-dev/cms/commit/00a9a3d))

## v0.3.1

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.3.0...v0.3.1)

### 🚀 Enhancements

- **content:** Add UTC-normalized scheduled publishing support ([7f9eee3](https://github.com/nuxtify-dev/cms/commit/7f9eee3))
- Add inline for TOC rail & fade on mobile ([8725f06](https://github.com/nuxtify-dev/cms/commit/8725f06))

### 🩹 Fixes

- **imports:** Lower module auto-import priority so host app overrides win ([77960e8](https://github.com/nuxtify-dev/cms/commit/77960e8))
- **content:** Use !import.meta.dev instead of import.meta.env.PROD in public collection composables ([87f7e74](https://github.com/nuxtify-dev/cms/commit/87f7e74))
- **ui:** Wider page body on xl screens ([d97e25c](https://github.com/nuxtify-dev/cms/commit/d97e25c))

### 📖 Documentation

- Document correct configuration behavior ([911b578](https://github.com/nuxtify-dev/cms/commit/911b578))

## v0.3.0

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.2.2...v0.3.0)

### 🚀 Enhancements

- **seo:** Improve Schema.org structured data across pages and components ([428c0d5](https://github.com/nuxtify-dev/cms/commit/428c0d5))
- **docs:** Add docs layout, routing, and toc ([660995f](https://github.com/nuxtify-dev/cms/commit/660995f))
- Add toc to article page ([4a7e89e](https://github.com/nuxtify-dev/cms/commit/4a7e89e))

### 🩹 Fixes

- **seo:** Filter drafts and custom prefixes in sitemap, add article OG meta ([8360a5a](https://github.com/nuxtify-dev/cms/commit/8360a5a))
- **test:** NuxtCtx deprecation ([ca26e28](https://github.com/nuxtify-dev/cms/commit/ca26e28))
- **dx:** Deprecated createError props ([5e777cc](https://github.com/nuxtify-dev/cms/commit/5e777cc))
- **build:** Annotate public collection composable return types ([0c49fbc](https://github.com/nuxtify-dev/cms/commit/0c49fbc))

### 🏡 Chore

- **deps:** ⚠️  Update nuxtify pages ([5363fa0](https://github.com/nuxtify-dev/cms/commit/5363fa0))
- ⚠️  Support @nuxtify/core v0.10.1 and @nuxtify/pages v0.8.0 types ([5278de5](https://github.com/nuxtify-dev/cms/commit/5278de5))

#### ⚠️ Breaking Changes

- **deps:** ⚠️  Update nuxtify pages ([5363fa0](https://github.com/nuxtify-dev/cms/commit/5363fa0))
- ⚠️  Support @nuxtify/core v0.10.1 and @nuxtify/pages v0.8.0 types ([5278de5](https://github.com/nuxtify-dev/cms/commit/5278de5))

## v0.2.2

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.2.1...v0.2.2)

### 🩹 Fixes

- **ui:** Only apply image styles to p img ([6dd0ca8](https://github.com/nuxtify-dev/cms/commit/6dd0ca8))
- **ui:** Page banner text color ([f96824e](https://github.com/nuxtify-dev/cms/commit/f96824e))

## v0.2.1

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.2.0...v0.2.1)

### 🩹 Fixes

- **ui:** Add placeholder social icons ([3666a84](https://github.com/nuxtify-dev/cms/commit/3666a84))
- **ui:** Author byline link ([3264303](https://github.com/nuxtify-dev/cms/commit/3264303))
- **ui:** Notes styling and width ([848f276](https://github.com/nuxtify-dev/cms/commit/848f276))
- **ui:** Markdown image formatting ([d48a1ae](https://github.com/nuxtify-dev/cms/commit/d48a1ae))

## v0.2.0

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.1.4...v0.2.0)

### 🚀 Enhancements

- Add article read time ([dd50141](https://github.com/nuxtify-dev/cms/commit/dd50141))
- Add notes and tags ([c9ce720](https://github.com/nuxtify-dev/cms/commit/c9ce720))
- Configurable route prefix ([3754c16](https://github.com/nuxtify-dev/cms/commit/3754c16))
- Custom tag icon ([d151d57](https://github.com/nuxtify-dev/cms/commit/d151d57))
- Allow disabling of CMS features ([0c24d5c](https://github.com/nuxtify-dev/cms/commit/0c24d5c))

### 🩹 Fixes

- **ui:** Allow classes passthrough to author byline ([91749fc](https://github.com/nuxtify-dev/cms/commit/91749fc))
- **ui:** Article top margin ([75700a8](https://github.com/nuxtify-dev/cms/commit/75700a8))
- Type errors ([9d06f5c](https://github.com/nuxtify-dev/cms/commit/9d06f5c))

### 💅 Refactors

- Author byline ([a13cc16](https://github.com/nuxtify-dev/cms/commit/a13cc16))

## v0.1.4

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.1.3...v0.1.4)

### 🏡 Chore

- Update `@nuxtify/core` and `@nuxtify/pages` packages
- Update Nuxt content and better-sqlite3

### 📖 Documentation

- Simplify readme module section ([d8a26a9](https://github.com/nuxtify-dev/cms/commit/d8a26a9))

## v0.1.3

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.1.2...v0.1.3)

### ⚠️ Breaking Changes

- [v0.8.0](https://github.com/nuxtify-dev/core/releases/tag/v0.8.0) and [v0.9.0](https://github.com/nuxtify-dev/core/releases/tag/v0.9.0) of `@nuxtify/core` had breaking changes.

### 🏡 Chore

- Update `@nuxtify/core` and `@nuxtify/pages` packages

## v0.1.2

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.1.1...v0.1.2)

- ui: style heading links in content

### 📖 Documentation

- Update readme title ([44d59ea](https://github.com/nuxtify-dev/cms/commit/44d59ea))

## v0.1.1

[compare changes](https://github.com/nuxtify-dev/cms/compare/v0.1.0...v0.1.1)

### 🩹 Fixes

- Index page 404 if no template defined ([70620e2](https://github.com/nuxtify-dev/cms/commit/70620e2))

### 🏡 Chore

- **dx:** Make npm run test only run once ([b43dc87](https://github.com/nuxtify-dev/cms/commit/b43dc87))

## [0.1.0] - 2026-06-01

- chore: install and configure Nuxt
- chore: setup dev environment (TypeScript, eslint, etc)
- docs: add readme and changelog
- feat: add initial set of features

## Meta

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) and [Conventional Commits](https://www.conventionalcommits.org/).
