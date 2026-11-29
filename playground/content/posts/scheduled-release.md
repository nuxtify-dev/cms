---
title: Scheduled Publishing Preview
description: Sample future-dated article demonstrating UTC-normalized scheduled publishing in @nuxtify/cms.
summary: Visible during local development for preview, and automatically excluded from queries, sitemaps, and search indexing in production until publishedAt passes.
author: sparky
topics: ["tips"]
publishedAt: 2099-01-15T14:00:00-05:00
draft: false
---

This article is authored with a future non-UTC timestamp (`2099-01-15T14:00:00-05:00`) and `draft: false`.

## How It Works

1. During `content:file:afterParse`, `@nuxtify/cms` normalizes `publishedAt` to canonical UTC ISO-8601 (`2099-01-15T19:00:00.000Z`) before storing it in SQLite.
2. In **development** (`nuxt dev`), this post remains visible so authors can preview the rendered page and layout.
3. Outside **development** (`nuxt build` / `nuxt preview`), `usePublicCollection('articles')` excludes it in SQLite and `applyContentSitemapMeta` sets `sitemap: false` and `robots: false` until the publish time passes.
