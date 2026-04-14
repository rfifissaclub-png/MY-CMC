import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../../components/DataTable'
import { Dropzone } from '../../components/Dropzone'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { useToast } from '../../contexts/ToastContext'
import { mediaApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import type { MediaItem } from '../../types/api'
import { useI18n } from '../../contexts/I18nContext'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'

export function MediaLibraryPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [isPublic, setIsPublic] = useState('')
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [albums, setAlbums] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['media', page, perPage, isPublic],
    queryFn: () =>
      mediaApi.list({
        page,
        per_page: perPage,
        ...(isPublic !== '' ? { is_public: isPublic } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<MediaItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['media', nextPage, perPage, isPublic],
      queryFn: () =>
        mediaApi.list({
          page: nextPage,
          per_page: perPage,
          ...(isPublic !== '' ? { is_public: isPublic } : {}),
        }),
    }),
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      mediaApi.upload({
        title: title || file.name,
        file,
        is_public: isPublic === '' ? true : isPublic === 'true',
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        albums: albums ? albums.split(',').map((t) => t.trim()).filter(Boolean) : [],
      }),
    onSuccess: () => {
      push('Media importé')
      void queryClient.invalidateQueries({ queryKey: ['media'] })
    },
    onError: () => push('Echec import media', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => mediaApi.remove(id),
    onSuccess: () => {
      push('Media supprimé')
      void queryClient.invalidateQueries({ queryKey: ['media'] })
    },
    onError: () => push('Suppression impossible', 'error'),
  })

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h2 className="section-title">{t('admin.media.title')}</h2>
        <p className="section-subtitle">{t('admin.media.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 md:grid-cols-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('admin.media.titlePlaceholder')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder={t('admin.media.tagsPlaceholder')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          value={albums}
          onChange={(e) => setAlbums(e.target.value)}
          placeholder={t('admin.media.albumsPlaceholder')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        />
        <select
          value={isPublic}
          onChange={(e) => {
            setIsPublic(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('admin.media.allVisibility')}</option>
          <option value="true">{t('admin.media.public')}</option>
          <option value="false">{t('admin.media.private')}</option>
        </select>
      </div>

      <Dropzone
        accept=".jpg,.jpeg,.png,.webp"
        label={t('admin.media.upload')}
        hint={t('admin.media.uploadHint')}
        onFile={(file) => uploadMutation.mutate(file)}
        disabled={uploadMutation.isPending}
      />

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('admin.media.emptyTitle')} subtitle={t('admin.media.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<MediaItem>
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
            storageKey="admin-media-table"
            columns={[
              { key: 'title', header: t('common.title') },
              { key: 'is_public', header: t('admin.media.visibility'), render: (row) => (row.is_public ? t('admin.media.public') : t('admin.media.private')) },
              { key: 'albums', header: t('admin.media.albums'), render: (row) => row.albums?.join(', ') || '-' },
              { key: 'tags', header: t('admin.media.tags'), render: (row) => row.tags?.join(', ') || '-' },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <Button size="sm" variant="danger" onClick={() => deleteMutation.mutate(row.id)}>
                    {t('common.delete')}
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
