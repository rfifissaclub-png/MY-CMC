import type { PaginatedCollection } from '../types/api'

export function getCollectionRows<T>(collection: T[] | PaginatedCollection<T> | undefined): T[] {
  if (!collection) return []
  return Array.isArray(collection) ? collection : collection.data ?? []
}

export function getCollectionMeta<T>(collection: T[] | PaginatedCollection<T> | undefined) {
  if (!collection || Array.isArray(collection)) {
    return { currentPage: 1, totalPages: 1, perPage: undefined, total: undefined }
  }

  const lastPage = collection.last_page ?? 1
  return {
    currentPage: collection.current_page ?? 1,
    totalPages: Math.max(1, lastPage),
    perPage: collection.per_page,
    total: collection.total,
  }
}
