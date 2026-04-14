import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

export function usePrefetchNextPage({
  page,
  totalPages,
  enabled = true,
  getQuery,
}: {
  page: number
  totalPages: number
  enabled?: boolean
  getQuery: (nextPage: number) => { queryKey: unknown[]; queryFn: () => Promise<unknown> }
}) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!enabled) return
    if (page >= totalPages) return
    const nextPage = page + 1
    const { queryKey, queryFn } = getQuery(nextPage)
    void queryClient.prefetchQuery({ queryKey, queryFn })
  }, [enabled, page, totalPages, getQuery, queryClient])
}

