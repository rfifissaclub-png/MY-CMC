import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ticketsApi } from '../lib/api'
import type { Ticket } from '../types/api'
import { useToast } from '../contexts/ToastContext'
import { getCollectionMeta, getCollectionRows } from '../utils/apiCollection'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useI18n } from '../contexts/I18nContext'
import { usePrefetchNextPage } from '../hooks/usePrefetchNextPage'

const statuses: Ticket['status'][] = ['open', 'in_progress', 'waiting_user', 'resolved', 'closed']

export function TicketsPage() {
  const { push } = useToast()
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Ticket['priority']>('medium')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['tickets', debouncedSearch, statusFilter, priorityFilter, page, perPage, sortBy, sortDir],
    queryFn: () =>
      ticketsApi.list({
        per_page: perPage,
        page,
        sort_by: sortBy,
        sort_dir: sortDir,
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['tickets', debouncedSearch, statusFilter, priorityFilter, nextPage, perPage, sortBy, sortDir],
      queryFn: () =>
        ticketsApi.list({
          per_page: perPage,
          page: nextPage,
          sort_by: sortBy,
          sort_dir: sortDir,
          search: debouncedSearch,
          status: statusFilter,
          priority: priorityFilter,
        }),
    }),
  })

  const createMutation = useMutation({
    mutationFn: () => ticketsApi.create({ subject, description, priority, category: 'support' }),
    onSuccess: () => {
      setSubject('')
      setDescription('')
      setPriority('medium')
      push(t('tickets.created'))
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
    onError: () => push(t('tickets.createFailed'), 'error'),
  })

  const transitionMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Ticket['status'] }) => ticketsApi.transition(id, status),
    onSuccess: () => {
      push(t('tickets.statusUpdated'))
      void queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
    onError: () => push(t('tickets.transitionFailed'), 'error'),
  })

  const commentMutation = useMutation({
    mutationFn: ({ id, message }: { id: number; message: string }) => ticketsApi.comment(id, message),
    onSuccess: () => push(t('tickets.commentAdded')),
    onError: () => push(t('tickets.commentFailed'), 'error'),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('tickets.title')}</h2>
        <p className="section-subtitle">{t('tickets.subtitle')}</p>
      </header>

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{t('tickets.new')}</h3>
        <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t('tickets.subject')}
            aria-label={t('tickets.subject')}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Ticket['priority'])}
            aria-label={t('tickets.priority')}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder={t('tickets.description')}
          aria-label={t('tickets.description')}
          className="mt-3 w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <Button
          onClick={() => createMutation.mutate()}
          disabled={!subject || !description || createMutation.isPending}
          className="mt-3"
        >
          {createMutation.isPending ? t('tickets.creating') : t('tickets.create')}
        </Button>
      </Card>

      <Card className="p-5">
        <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder={t('tickets.search')}
            aria-label={t('tickets.search')}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            aria-label={t('tickets.status')}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('tickets.allStatus')}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value)
              setPage(1)
            }}
            aria-label={t('tickets.priority')}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('tickets.allPriority')}</option>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('tickets.emptyTitle')} subtitle={t('tickets.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
        <DataTable<Ticket>
          rows={rows}
          page={meta.currentPage}
          perPage={perPage}
          totalPages={meta.totalPages}
          totalItems={meta.total}
          storageKey="tickets-table"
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
              { key: 'code', header: t('common.code'), sortable: true, sortKey: 'code' },
              { key: 'subject', header: t('common.subject'), sortable: true, sortKey: 'subject' },
              { key: 'priority', header: t('tickets.priority'), sortable: true, sortKey: 'priority' },
              { key: 'status', header: t('tickets.status'), sortable: true, sortKey: 'status' },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <select
                      defaultValue={row.status}
                      aria-label={`${t('tickets.status')} ${row.code}`}
                      className="rounded border border-slate-300 px-2 py-1 text-xs focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-800"
                      onChange={(e) => transitionMutation.mutate({ id: row.id, status: e.target.value as Ticket['status'] })}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <Button
                      variant="secondary"
                      className="text-xs"
                      onClick={() => {
                        const message = window.prompt(t('tickets.addComment'))
                        if (message) {
                          commentMutation.mutate({ id: row.id, message })
                        }
                      }}
                    >
                      {t('tickets.comment')}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
          {isFetching && <p className="text-xs text-slate-500">{t('common.updating')}</p>}
        </div>
      )}
    </div>
  )
}
