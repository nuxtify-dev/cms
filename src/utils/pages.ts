import type { NuxtPage } from '@nuxt/schema'

function normalizeFilePath(file?: string): string {
  return (file ?? '').replace(/\\/g, '/')
}

export function isNuxtifyPagesDynamicSlug(page: NuxtPage): boolean {
  const file = normalizeFilePath(page.file)
  return file.includes('@nuxtify/pages/') && file.endsWith('/DynamicSlug.vue')
}

export function removeNuxtifyPagesDynamicSlug(pages: NuxtPage[]): void {
  for (let i = pages.length - 1; i >= 0; i--) {
    const page = pages[i]
    if (!page) continue

    if (isNuxtifyPagesDynamicSlug(page)) {
      pages.splice(i, 1)
      continue
    }

    if (page.children?.length) {
      removeNuxtifyPagesDynamicSlug(page.children)
    }
  }
}

export function joinRoutePath(parentPath: string, childPath: string): string {
  if (!childPath) {
    return parentPath || '/'
  }
  if (childPath.startsWith('/')) {
    return childPath
  }
  const base = parentPath.endsWith('/') ? parentPath.slice(0, -1) : parentPath
  return `${base}/${childPath}`
}

export function normalizeRoutePath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed || trimmed === '/') {
    return '/'
  }

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  const withoutTrailing = normalized.replace(/\/+$/, '') || '/'

  return withoutTrailing
    .split('/')
    .map((segment) => {
      if (!segment.startsWith(':')) {
        return segment
      }
      // Catch-all param (e.g. `:slug(.*)*`, `:pathMatch(.*)*`, `:slug(.*)+`)
      if (/\(\.\*\)[*+]$|\+$/.test(segment)) {
        return ':*'
      }
      // Optional single param (e.g. `:slug?`, `:slug()?`)
      if (/^:[^/()]+(?:\(\))?\?$/.test(segment)) {
        return ':?'
      }
      // Required single dynamic param (e.g. `:slug`, `:slug()`, `:id()`)
      if (/^:[^/()]+(?:\(\))?$/.test(segment)) {
        return ':'
      }
      // Custom regex param (e.g. `:id(\\d+)`) — keep distinct
      return segment
    })
    .join('/')
}

export function hasMatchingPage(
  pages: NuxtPage[],
  target: Pick<NuxtPage, 'name' | 'path'>,
  parentPath = '',
): boolean {
  const targetNormalizedPath = normalizeRoutePath(target.path)

  for (const page of pages) {
    const fullPath = joinRoutePath(parentPath, page.path)
    const nameMatches = Boolean(target.name && page.name && page.name === target.name)
    const pathMatches = normalizeRoutePath(fullPath) === targetNormalizedPath

    if (nameMatches || pathMatches) {
      return true
    }

    if (page.children?.length && hasMatchingPage(page.children, target, fullPath)) {
      return true
    }
  }

  return false
}

export function unshiftPageIfMissing(pages: NuxtPage[], page: NuxtPage): boolean {
  if (hasMatchingPage(pages, page)) {
    return false
  }
  pages.unshift(page)
  return true
}
