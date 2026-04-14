import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { Dropzone } from '../components/Dropzone'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { documentsApi } from '../lib/api'
import { getCollectionMeta, getCollectionRows } from '../utils/apiCollection'
import { useToast } from '../contexts/ToastContext'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { DocumentItem } from '../types/api'
import { useI18n } from '../contexts/I18nContext'
import { usePrefetchNextPage } from '../hooks/usePrefetchNextPage'

export function DocumentsPage() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  const { t } = useI18n()
  const [visibility, setVisibility] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [sortBy, setSortBy] = useState('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['documents', visibility, debouncedSearch, page, perPage, sortBy, sortDir],
    queryFn: () =>
      documentsApi.list({
        per_page: perPage,
        page,
        sort_by: sortBy,
        sort_dir: sortDir,
        visibility,
        search: debouncedSearch,
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<DocumentItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['documents', visibility, debouncedSearch, nextPage, perPage, sortBy, sortDir],
      queryFn: () =>
        documentsApi.list({
          per_page: perPage,
          page: nextPage,
          sort_by: sortBy,
          sort_dir: sortDir,
          visibility,
          search: debouncedSearch,
        }),
    }),
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) => documentsApi.upload(file),
    onSuccess: () => {
      push(t('documents.uploadSuccess'))
      void queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: () => push(t('documents.uploadError'), 'error'),
  })

  const handleDownload = async (id: number) => {
    try {
      const response = await documentsApi.download(id)
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
    } catch {
      push(t('documents.downloadError'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('documents.title')}</h2>
        <p className="section-subtitle">{t('documents.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-2">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder={t('documents.search')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <select
          value={visibility}
          onChange={(e) => {
            setVisibility(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('documents.visibilityAll')}</option>
          <option value="all">all</option>
          <option value="group">group</option>
          <option value="role">role</option>
          <option value="filiere">filiere</option>
          <option value="pole">pole</option>
        </select>
      </div>

      <Dropzone
        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
        label={t('documents.upload')}
        hint={t('documents.uploadHint')}
        onFile={(file) => uploadMutation.mutate(file)}
        disabled={uploadMutation.isPending}
      />

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('documents.emptyTitle')} subtitle={t('documents.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
        <DataTable<DocumentItem>
          rows={rows}
          page={meta.currentPage}
          perPage={perPage}
          totalPages={meta.totalPages}
          totalItems={meta.total}
          storageKey="documents-table"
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
              { key: 'visibility', header: t('documents.visibility'), sortable: true, sortKey: 'visibility' },
              { key: 'mime_type', header: t('common.type') },
              {
                key: 'created_at',
                header: t('common.date'),
                sortable: true,
                sortKey: 'created_at',
                render: (row) => (row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <Button size="sm" onClick={() => void handleDownload(row.id)}>
                    {t('documents.download')}
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  )
}
