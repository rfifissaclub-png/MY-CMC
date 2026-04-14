import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { announcementsApi, documentsApi, reportsApi, ticketsApi, usersApi } from '../lib/api'
import { features } from '../config/features'

export function usePrefetchCoreData() {
  const queryClient = useQueryClient()

  return useCallback(() => {
    void queryClient.prefetchQuery({
      queryKey: ['announcements', 1, 20, 'publish_at', 'desc'],
      queryFn: () => announcementsApi.list({ page: 1, per_page: 20, sort_by: 'publish_at', sort_dir: 'desc' }),
    })
    if (features.tickets) {
      void queryClient.prefetchQuery({
        queryKey: ['tickets', '', '', '', 1, 20, 'created_at', 'desc'],
        queryFn: () => ticketsApi.list({ page: 1, per_page: 20, sort_by: 'created_at', sort_dir: 'desc' }),
      })
    }
    void queryClient.prefetchQuery({
      queryKey: ['documents', '', '', 1, 20, 'created_at', 'desc'],
      queryFn: () => documentsApi.list({ page: 1, per_page: 20, sort_by: 'created_at', sort_dir: 'desc' }),
    })
    void queryClient.prefetchQuery({
      queryKey: ['users', '', '', 1, 20, 'name', 'asc'],
      queryFn: () => usersApi.list({ page: 1, per_page: 20, sort_by: 'name', sort_dir: 'asc' }),
    })
    if (features.analytics) {
      void queryClient.prefetchQuery({
        queryKey: ['reports', 'global', undefined, 'monthly'],
        queryFn: () => reportsApi.dashboard('global', undefined, 'monthly'),
      })
    }
  }, [queryClient])
}
