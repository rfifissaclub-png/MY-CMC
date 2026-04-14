import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  announcementsApi,
  attendanceApi,
  campusApi,
  documentsApi,
  gradesApi,
  mediaApi,
  publicApi,
  reportsApi,
  ticketsApi,
  usersApi,
  academicApi,
  newsAdminApi,
  contentBlocksApi,
  learningApi,
  adminContactApi,
  referenceApi,
  scheduleApi,
} from '../lib/api'
import { features } from '../config/features'

export function useRoutePrefetchData() {
  const queryClient = useQueryClient()

  return useCallback((path: string) => {
    if (path.startsWith('/announcements')) {
      void queryClient.prefetchQuery({
        queryKey: ['announcements', 1, 20, 'publish_at', 'desc'],
        queryFn: () => announcementsApi.list({ page: 1, per_page: 20, sort_by: 'publish_at', sort_dir: 'desc' }),
      })
      return
    }

    if (features.tickets && path.startsWith('/tickets')) {
      void queryClient.prefetchQuery({
        queryKey: ['tickets', '', '', '', 1, 20, 'created_at', 'desc'],
        queryFn: () => ticketsApi.list({ page: 1, per_page: 20, sort_by: 'created_at', sort_dir: 'desc' }),
      })
      return
    }

    if (path.startsWith('/documents')) {
      void queryClient.prefetchQuery({
        queryKey: ['documents', '', '', 1, 20, 'created_at', 'desc'],
        queryFn: () => documentsApi.list({ page: 1, per_page: 20, sort_by: 'created_at', sort_dir: 'desc' }),
      })
      return
    }

    if (path.startsWith('/users')) {
      void queryClient.prefetchQuery({
        queryKey: ['users', '', '', 1, 20, 'name', 'asc'],
        queryFn: () => usersApi.list({ page: 1, per_page: 20, sort_by: 'name', sort_dir: 'asc' }),
      })
      return
    }

    if (features.analytics && path.startsWith('/analytics')) {
      void queryClient.prefetchQuery({
        queryKey: ['reports', 'global', undefined, 'monthly'],
        queryFn: () => reportsApi.dashboard('global', undefined, 'monthly'),
      })
      void queryClient.prefetchQuery({
        queryKey: ['analytics', 'poles'],
        queryFn: () => academicApi.poles(),
      })
      return
    }

    if (features.analytics && path.startsWith('/admin/reports')) {
      void queryClient.prefetchQuery({
        queryKey: ['reports', 'global', undefined, 'monthly'],
        queryFn: () => reportsApi.dashboard('global', undefined, 'monthly'),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reports-filiere-options'],
        queryFn: () => academicApi.filieres(),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reports-pole-options'],
        queryFn: () => academicApi.poles(),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reports-year-options'],
        queryFn: () => academicApi.academicYears(),
      })
      return
    }

    if (path.startsWith('/academic')) {
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'poles', 1, 15, ''],
        queryFn: () => referenceApi.poles({ page: 1, per_page: 15 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'poles', 'options'],
        queryFn: () => referenceApi.poles({ per_page: 100 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'filieres', 'options'],
        queryFn: () => referenceApi.filieres({ per_page: 200 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'years', 'options'],
        queryFn: () => referenceApi.academicYears({ per_page: 50 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'filieres', 1, 15, '', ''],
        queryFn: () => referenceApi.filieres({ page: 1, per_page: 15 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['reference', 'groups', 1, 15, ''],
        queryFn: () => referenceApi.groups({ page: 1, per_page: 15 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['schedule', 'sessions', 1, 15],
        queryFn: () => scheduleApi.sessions({ page: 1, per_page: 15 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['schedule', 'exams', 1, 15],
        queryFn: () => scheduleApi.exams({ page: 1, per_page: 15 }),
      })
      return
    }

    if (path.startsWith('/admin/contact-messages')) {
      void queryClient.prefetchQuery({
        queryKey: ['admin', 'contact-messages', 1, 20, ''],
        queryFn: () => adminContactApi.list({ page: 1, per_page: 20 }),
      })
      return
    }

    if (features.learning && path.startsWith('/admin/learning')) {
      void queryClient.prefetchQuery({
        queryKey: ['admin', 'learning', 'courses', 1, 12],
        queryFn: () => learningApi.courses({ page: 1, per_page: 12, sort_by: 'updated_at', sort_dir: 'desc' }),
      })
      return
    }

    if (path.startsWith('/attendance')) {
      void queryClient.prefetchQuery({
        queryKey: ['attendance', 1, 20],
        queryFn: () => attendanceApi.list({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/grades')) {
      void queryClient.prefetchQuery({
        queryKey: ['grades', 1, 20],
        queryFn: () => gradesApi.list({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/campus/resources')) {
      void queryClient.prefetchQuery({
        queryKey: ['campus', 'resources', 1, 20],
        queryFn: () => campusApi.resources({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/campus/reservations')) {
      void queryClient.prefetchQuery({
        queryKey: ['campus', 'reservations', 1, 20],
        queryFn: () => campusApi.reservations({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/campus/incidents')) {
      void queryClient.prefetchQuery({
        queryKey: ['campus', 'incidents', 1, 20],
        queryFn: () => campusApi.incidents({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/admin/media')) {
      void queryClient.prefetchQuery({
        queryKey: ['media', 1, 20],
        queryFn: () => mediaApi.list({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/admin/news')) {
      void queryClient.prefetchQuery({
        queryKey: ['news-admin', 1, 20],
        queryFn: () => newsAdminApi.list({ page: 1, per_page: 20 }),
      })
      return
    }

    if (path.startsWith('/admin/content')) {
      void queryClient.prefetchQuery({
        queryKey: ['content-blocks'],
        queryFn: () => contentBlocksApi.list(),
      })
      return
    }

    if (features.learning && path.startsWith('/learning')) {
      void queryClient.prefetchQuery({
        queryKey: ['learning', 'recommendations'],
        queryFn: () => learningApi.recommendations(),
      })
      void queryClient.prefetchQuery({
        queryKey: ['learning', 'profile'],
        queryFn: () => learningApi.profile(),
      })
      return
    }

    if (path === '/poles' || path.startsWith('/poles/')) {
      void queryClient.prefetchQuery({
        queryKey: ['public-poles'],
        queryFn: () => publicApi.poles(),
      })
      const refPrefix = '/poles/ref/'
      if (path.startsWith(refPrefix)) {
        const id = decodeURIComponent(path.slice(refPrefix.length))
        if (id) {
          void queryClient.prefetchQuery({
            queryKey: ['public-pole', id],
            queryFn: () => publicApi.pole(id),
          })
        }
      }
      return
    }

    if (path.startsWith('/')) {
      void queryClient.prefetchQuery({
        queryKey: ['public', 'content'],
        queryFn: () => publicApi.content(),
      })
      void queryClient.prefetchQuery({
        queryKey: ['public', 'media'],
        queryFn: () => publicApi.media({ page: 1, per_page: 12 }),
      })
      void queryClient.prefetchQuery({
        queryKey: ['public', 'news'],
        queryFn: () => publicApi.news({ page: 1, per_page: 6 }),
      })
    }
  }, [queryClient, features.learning, features.analytics])
}
