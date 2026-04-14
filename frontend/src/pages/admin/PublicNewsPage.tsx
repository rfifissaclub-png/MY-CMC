import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { useToast } from '../../contexts/ToastContext'
import { mediaApi, newsAdminApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import type { MediaItem, PublicNewsItem } from '../../types/api'
import { useI18n } from '../../contexts/I18nContext'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'

export function PublicNewsPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [body, setBody] = useState('')
  const [coverId, setCoverId] = useState('')
  const [isPublished, setIsPublished] = useState(true)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['news-admin', page, perPage],
    queryFn: () => newsAdminApi.list({ page, per_page: perPage }),
    placeholderData: keepPreviousData,
  })

  const { data: mediaData } = useQuery({
    queryKey: ['media-admin'],
    queryFn: () => mediaApi.list({ per_page: 50, is_public: 1 }),
  })

  const rows = useMemo(() => getCollectionRows<PublicNewsItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)
  const mediaRows = useMemo(() => getCollectionRows<MediaItem>(mediaData?.data), [mediaData])
  const selectedCover = useMemo(() => mediaRows.find((media) => String(media.id) === coverId), [coverId, mediaRows])

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['news-admin', nextPage, perPage],
      queryFn: () => newsAdminApi.list({ page: nextPage, per_page: perPage }),
    }),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      newsAdminApi.create({
        title,
        summary,
        body,
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : undefined,
        cover_media_id: coverId ? Number(coverId) : undefined,
      }),
    onSuccess: () => {
      push(isPublished ? t('admin.news.createdPublished') : t('admin.news.createdDraft'))
      setTitle('')
      setSummary('')
      setBody('')
      setCoverId('')
      setIsPublished(true)
      void queryClient.invalidateQueries({ queryKey: ['news-admin'] })
    },
    onError: () => push('Echec creation actualite', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: (payload: { id: number; is_published: boolean }) =>
      newsAdminApi.update(payload.id, {
        is_published: payload.is_published,
        published_at: payload.is_published ? new Date().toISOString() : null,
      }),
    onSuccess: () => {
      push(t('admin.news.statusUpdated'))
      void queryClient.invalidateQueries({ queryKey: ['news-admin'] })
    },
    onError: () => push('Mise à jour impossible', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => newsAdminApi.remove(id),
    onSuccess: () => {
      push('Actualité supprimée')
      void queryClient.invalidateQueries({ queryKey: ['news-admin'] })
    },
    onError: () => push('Suppression impossible', 'error'),
  })

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h2 className="section-title">{t('admin.news.title')}</h2>
        <p className="section-subtitle">{t('admin.news.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 md:grid-cols-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('admin.news.titlePlaceholder')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder={t('admin.news.summaryPlaceholder')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t('admin.news.bodyPlaceholder')}
          className="min-h-[120px] rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80 md:col-span-2"
        />
        <div className="grid gap-3 md:grid-cols-2 md:col-span-2">
          <select
            value={coverId}
            onChange={(e) => setCoverId(e.target.value)}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('admin.news.coverPlaceholder')}</option>
            {mediaRows.map((media) => (
              <option key={media.id} value={media.id}>
                {media.title}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-200">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
            />
            {isPublished ? t('admin.news.published') : t('admin.news.draft')}
          </label>
          {selectedCover && (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <img
                src={selectedCover.optimized_url || selectedCover.original_url || ''}
                alt={selectedCover.title}
                className="h-40 w-full object-cover"
              />
            </div>
          )}
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!title || !body || createMutation.isPending}
            className="md:col-span-2"
          >
            {isPublished ? t('admin.news.create') : t('admin.news.saveDraft')}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('admin.news.emptyTitle')} subtitle={t('admin.news.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<PublicNewsItem>
            rows={rows}
            page={meta.currentPage}
            perPage={perPage}
            totalPages={meta.totalPages}
            totalItems={meta.total}
            isFetching={isFetching}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value)
              setPage(1)
            }}
            storageKey="admin-news-table"
            columns={[
              { key: 'title', header: t('common.title') },
              { key: 'summary', header: t('admin.news.summary') },
              {
                key: 'status',
                header: t('admin.news.status'),
                render: (row) => (
                  <span className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                    {row.is_published ? t('admin.news.published') : t('admin.news.draft')}
                  </span>
                ),
              },
              {
                key: 'published_at',
                header: t('common.date'),
                render: (row) => (row.published_at ? new Date(row.published_at).toLocaleDateString() : '-'),
              },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={row.is_published ? 'secondary' : 'primary'}
                      onClick={() => updateMutation.mutate({ id: row.id, is_published: !row.is_published })}
                    >
                      {row.is_published ? t('admin.news.unpublish') : t('admin.news.publish')}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => deleteMutation.mutate(row.id)}>
                      {t('common.delete')}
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
