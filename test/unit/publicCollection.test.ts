import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePublicCollection } from '../../src/runtime/composables/usePublicCollection'
import { usePublicCollectionNavigation } from '../../src/runtime/composables/usePublicCollectionNavigation'
import { usePublicCollectionSurroundings } from '../../src/runtime/composables/usePublicCollectionSurroundings'

interface MockQuery {
  where: ReturnType<typeof vi.fn>
  orWhere: ReturnType<typeof vi.fn>
  groupWhere: ReturnType<typeof vi.fn>
}

const createMockQuery = (): MockQuery => {
  const groupWhere = vi.fn()
  const group = { where: groupWhere }
  groupWhere.mockReturnValue(group)

  const query: MockQuery = {
    where: vi.fn(),
    orWhere: vi.fn((cb: (g: typeof group) => unknown) => {
      cb(group)
      return query
    }),
    groupWhere,
  }
  query.where.mockReturnValue(query)
  return query
}

const {
  mockQueryCollection,
  mockQueryCollectionNavigation,
  mockQueryCollectionItemSurroundings,
  mockTryUseNuxtApp,
  mockUseAppConfig,
} = vi.hoisted(() => ({
  mockQueryCollection: vi.fn(),
  mockQueryCollectionNavigation: vi.fn(),
  mockQueryCollectionItemSurroundings: vi.fn(),
  mockTryUseNuxtApp: vi.fn(),
  mockUseAppConfig: vi.fn(),
}))

vi.mock('#imports', () => ({
  queryCollection: mockQueryCollection,
  queryCollectionNavigation: mockQueryCollectionNavigation,
  queryCollectionItemSurroundings: mockQueryCollectionItemSurroundings,
  tryUseNuxtApp: mockTryUseNuxtApp,
  useAppConfig: mockUseAppConfig,
}))

describe('public collection composables outside dev mode', () => {
  beforeEach(() => {
    mockQueryCollection.mockReset()
    mockQueryCollectionNavigation.mockReset()
    mockQueryCollectionItemSurroundings.mockReset()
    mockTryUseNuxtApp.mockReset()
    mockUseAppConfig.mockReset()
  })

  it('runs in non-dev mode so production filtering branches execute', () => {
    expect(import.meta.dev).toBe(false)
  })

  it('reads scheduledCollections from appConfig when Nuxt context is active', () => {
    const collectionQuery = createMockQuery()
    const navQuery = createMockQuery()
    const surroundQuery = createMockQuery()

    mockQueryCollection.mockReturnValue(collectionQuery)
    mockQueryCollectionNavigation.mockReturnValue(navQuery)
    mockQueryCollectionItemSurroundings.mockReturnValue(surroundQuery)
    mockTryUseNuxtApp.mockReturnValue({ _id: 'nuxt-app' })
    mockUseAppConfig.mockReturnValue({
      nuxtify: {
        content: {
          scheduledCollections: ['articles'],
        },
      },
    })

    usePublicCollection('articles' as never)
    expect(collectionQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(collectionQuery.orWhere).toHaveBeenCalledTimes(1)

    usePublicCollectionNavigation('docs' as never, ['icon'] as never)
    expect(navQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(navQuery.orWhere).not.toHaveBeenCalled()

    usePublicCollectionSurroundings('docs' as never, '/docs/getting-started/introduction', { fields: ['description'] } as never)
    expect(surroundQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(surroundQuery.orWhere).not.toHaveBeenCalled()
    expect(mockUseAppConfig).toHaveBeenCalledTimes(3)
  })

  it('does not throw when called outside an active Nuxt context (e.g. after await)', () => {
    const collectionQuery = createMockQuery()
    const navQuery = createMockQuery()
    const surroundQuery = createMockQuery()

    mockQueryCollection.mockReturnValue(collectionQuery)
    mockQueryCollectionNavigation.mockReturnValue(navQuery)
    mockQueryCollectionItemSurroundings.mockReturnValue(surroundQuery)
    mockTryUseNuxtApp.mockReturnValue(undefined)
    mockUseAppConfig.mockImplementation(() => {
      throw new Error('[nuxt] A composable that requires access to the Nuxt instance was called outside of a plugin, Nuxt hook, Nuxt middleware, or Vue setup function.')
    })

    expect(() => usePublicCollection('docs' as never)).not.toThrow()
    expect(() => usePublicCollectionNavigation('docs' as never, ['icon'] as never)).not.toThrow()
    expect(() => usePublicCollectionSurroundings('docs' as never, '/docs/getting-started/introduction', { fields: ['description'] } as never)).not.toThrow()

    expect(mockUseAppConfig).not.toHaveBeenCalled()
    expect(collectionQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(collectionQuery.orWhere).toHaveBeenCalledTimes(1)
    expect(navQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(navQuery.orWhere).toHaveBeenCalledTimes(1)
    expect(surroundQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(surroundQuery.orWhere).toHaveBeenCalledTimes(1)
  })

  it('respects explicit filterScheduled override even without Nuxt context', () => {
    const surroundQuery = createMockQuery()
    mockQueryCollectionItemSurroundings.mockReturnValue(surroundQuery)
    mockTryUseNuxtApp.mockReturnValue(undefined)

    usePublicCollectionSurroundings('docs' as never, '/docs/getting-started/introduction', {
      fields: ['description'],
      filterScheduled: false,
    } as never)

    expect(mockQueryCollectionItemSurroundings).toHaveBeenCalledWith(
      'docs',
      '/docs/getting-started/introduction',
      { fields: ['description'] },
    )
    expect(surroundQuery.where).toHaveBeenCalledWith('draft', '=', false)
    expect(surroundQuery.orWhere).not.toHaveBeenCalled()
  })
})
