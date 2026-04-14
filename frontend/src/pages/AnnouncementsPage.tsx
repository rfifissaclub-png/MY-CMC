import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { announcementsApi } from '../lib/api'
import { DataTable } from '../components/DataTable'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { useToast } from '../contexts/ToastContext'
import { useAuth } from '../contexts/AuthContext'
import { useState } from 'react'
import { getCollectionMeta, getCollectionRows } from '../utils/apiCollection'
import { useI18n } from '../contexts/I18nContext'
import { usePrefetchNextPage } from '../hooks/usePrefetchNextPage'

export function AnnouncementsPage() {
  const { push } = useToast()
  const { t } = useI18n()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [stats, setStats] = useState<Record<number, number>>({})
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [sortBy, setSortBy] = useState('publish_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['announcements', page, perPage, sortBy, sortDir],
    queryFn: () => announcementsApi.list({ per_page: perPage, page, sort_by: sortBy, sort_dir: sortDir }),
    placeholderData: keepPreviousData,
  })

  const readMutation = useMutation({
    mutationFn: (id: number) => announcementsApi.markRead(id),
    onSuccess: () => {
      push(t('announcements.readOk'))
      void queryClient.invalidateQueries({ queryKey: ['announcements'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const canSeeStats = hasRole(['Admin', 'Direction', 'Chef de pole'])
  const rows = getCollectionRows(data?.data)
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['announcements', nextPage, perPage, sortBy, sortDir],
      queryFn: () => announcementsApi.list({ per_page: perPage, page: nextPage, sort_by: sortBy, sort_dir: sortDir }),
    }),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('announcements.title')}</h2>
        <p className="section-subtitle">{t('announcements.subtitle')}</p>
      </header>

      {isLoading ? (
        <LoadingSkeleton lines={5} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('announcements.emptyTitle')} subtitle={t('announcements.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable
            rows={rows}
            page={meta.currentPage}
            perPage={perPage}
            totalPages={meta.totalPages}
            totalItems={meta.total}
            storageKey="announcements-table"
            isFetching={isFetching}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value)
              setPage(1)
            }}
            sortBy={sortBy}
            sortDir={sortDir}
            onSortChange={(nextBy, nextDir) => {
              setSortBy(nextBy)
              setSortDir(nextDir)
              setPage(1)
            }}
            columns={[
              { key: 'title', header: t('common.title'), sortable: true, sortKey: 'title' },
              { key: 'status', header: t('tickets.status'), sortable: true, sortKey: 'status' },
              { key: 'publish_at', header: t('common.date'), sortable: true, sortKey: 'publish_at' },
              {
                key: 'read',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => readMutation.mutate(row.id)}
                    >
                      {t('announcements.markRead')}
                    </Button>
                    {canSeeStats && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={async () => {
                          const res = await announcementsApi.stats(row.id)
                          setStats((prev) => ({ ...prev, [row.id]: res.data.total_reads }))
                        }}
                      >
                        {t('announcements.stats')}
                      </Button>
                    )}
                    {stats[row.id] !== undefined && (
                      <span className="chip">
                        {t('announcements.reads')}: {stats[row.id]}
                      </span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  )
}
