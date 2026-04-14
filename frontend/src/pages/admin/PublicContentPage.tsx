import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { useToast } from '../../contexts/ToastContext'
import { contentBlocksApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { useI18n } from '../../contexts/I18nContext'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'
import type { ContentBlock } from '../../types/api'

export function PublicContentPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [editing, setEditing] = useState<ContentBlock | null>(null)
  const [creating, setCreating] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [newDataJson, setNewDataJson] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [dataJson, setDataJson] = useState('')
  const [isPublic, setIsPublic] = useState(true)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['content-blocks', page, perPage],
    queryFn: () => contentBlocksApi.list({ page, per_page: perPage }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<ContentBlock>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['content-blocks', nextPage, perPage],
      queryFn: () => contentBlocksApi.list({ page: nextPage, per_page: perPage }),
    }),
  })

  const updateMutation = useMutation({
    mutationFn: (payload: { id: number; title?: string; body?: string; data?: Record<string, unknown> }) =>
      contentBlocksApi.update(payload.id, {
        title: payload.title,
        body: payload.body,
        data: payload.data,
      }),
    onSuccess: () => {
      push(t('admin.content.updated'))
      setEditing(null)
      void queryClient.invalidateQueries({ queryKey: ['content-blocks'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const createMutation = useMutation({
    mutationFn: (payload: { key: string; title?: string; body?: string; data?: Record<string, unknown>; is_public: boolean }) =>
      contentBlocksApi.create(payload),
    onSuccess: () => {
      push(t('admin.content.created'))
      setCreating(false)
      setNewKey('')
      setNewTitle('')
      setNewBody('')
      setNewDataJson('')
      void queryClient.invalidateQueries({ queryKey: ['content-blocks'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const startEdit = (block: ContentBlock) => {
    setEditing(block)
    setTitle(block.title || '')
    setBody(block.body || '')
    setDataJson(block.data ? JSON.stringify(block.data, null, 2) : '')
  }

  const handleSave = () => {
    if (!editing) return
    let parsed: Record<string, unknown> | undefined
    try {
      parsed = dataJson ? (JSON.parse(dataJson) as Record<string, unknown>) : undefined
    } catch {
      push(t('admin.content.invalidJson'), 'error')
      return
    }
    updateMutation.mutate({ id: editing.id, title, body, data: parsed })
  }

  const handleCreate = () => {
    const key = newKey.trim()
    if (!key) {
      push(t('admin.content.needKey'), 'warning')
      return
    }
    let parsed: Record<string, unknown> | undefined
    try {
      parsed = newDataJson ? (JSON.parse(newDataJson) as Record<string, unknown>) : undefined
    } catch {
      push(t('admin.content.invalidJson'), 'error')
      return
    }
    createMutation.mutate({
      key,
      title: newTitle || undefined,
      body: newBody || undefined,
      data: parsed,
      is_public: isPublic,
    })
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h2 className="section-title">{t('admin.content.title')}</h2>
          <p className="section-subtitle">{t('admin.content.subtitle')}</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setCreating((c) => !c)
            setEditing(null)
          }}
        >
          {t('admin.content.create')}
        </Button>
      </header>

      {creating && (
        <div className="surface-card space-y-3 border-primary/20 p-4">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('admin.content.createTitle')}</p>
          <input
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder={t('admin.content.keyHint')}
            className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
          />
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-primary" />
            {t('admin.media.public')}
          </label>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t('admin.content.titlePlaceholder')}
            className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
          />
          <textarea
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder={t('admin.content.bodyPlaceholder')}
            className="min-h-[100px] w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
          />
          <textarea
            value={newDataJson}
            onChange={(e) => setNewDataJson(e.target.value)}
            placeholder={t('admin.content.dataPlaceholder')}
            className="min-h-[80px] w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-xs font-mono shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {t('common.save')}
            </Button>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {editing && (
        <div className="surface-card space-y-3 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{editing.key}</div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('admin.content.titlePlaceholder')}
            className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('admin.content.bodyPlaceholder')}
            className="min-h-[140px] w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
          />
          <textarea
            value={dataJson}
            onChange={(e) => setDataJson(e.target.value)}
            placeholder={t('admin.content.dataPlaceholder')}
            className="min-h-[120px] w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-xs font-mono shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              {t('common.save')}
            </Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('admin.content.emptyTitle')} subtitle={t('admin.content.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<ContentBlock>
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
            storageKey="admin-content-table"
            columns={[
              { key: 'key', header: t('admin.content.key') },
              { key: 'title', header: t('common.title') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <Button size="sm" onClick={() => startEdit(row)}>
                    {t('common.edit')}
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
