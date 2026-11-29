export const DEFAULT_SCHEDULED_COLLECTIONS = ['articles', 'notes', 'pages', 'docs'] as const

/**
 * Parses a `publishedAt` value (`string | Date`) into a valid `Date`, or `null` if missing/invalid.
 */
export function parsePublishedAt(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = new Date(trimmed)
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }
  return null
}

/**
 * Normalizes a `publishedAt` value to a canonical 24-character UTC ISO-8601 string
 * (`YYYY-MM-DDTHH:mm:ss.sssZ`) so SQLite lexicographical comparisons (`<=`) match exact UTC epoch order
 * across all timezone offsets and date formats.
 * Returns `undefined` when the value is missing or not a valid date.
 */
export function normalizePublishedAtUtc(value: unknown): string | undefined {
  const parsed = parsePublishedAt(value)
  return parsed ? parsed.toISOString() : undefined
}

/**
 * Returns `true` when `value` represents a valid timestamp strictly in the future relative to `now`.
 */
export function isScheduledFuture(value: unknown, now: Date | number = Date.now()): boolean {
  const parsed = parsePublishedAt(value)
  if (!parsed) return false
  const nowMs = now instanceof Date ? now.getTime() : now
  return parsed.getTime() > nowMs
}

/**
 * Resolves whether scheduled-publishing (`publishedAt <= now`) filtering should be applied
 * for a given collection, honoring per-call overrides and configured `scheduledCollections`.
 */
export function shouldFilterScheduledCollection(
  collection: string,
  scheduledCollections?: readonly string[],
  override?: boolean,
): boolean {
  if (typeof override === 'boolean') return override
  const list = scheduledCollections ?? DEFAULT_SCHEDULED_COLLECTIONS
  return list.includes(collection)
}
