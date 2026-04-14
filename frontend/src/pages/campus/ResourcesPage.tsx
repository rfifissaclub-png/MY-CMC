import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { campusApi } from '../../lib/api'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'
import type { CampusResource } from '../../types/api'

export function ResourcesPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [type, setType] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CampusResource | null>(null)
  const [form, setForm] = useState<CampusResource>({
    id: 0,
    type: 'room',
    code: '',
    name: '',
    location: '',
    capacity: undefined,
    is_active: true,
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['campus-resources', page, perPage, type],
    queryFn: () =>
      campusApi.resources({
        page,
        per_page: perPage,
        ...(type ? { type } : {}),
        sort_by: 'name',
        sort_dir: 'asc',
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<CampusResource>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['campus-resources', nextPage, perPage, type],
      queryFn: () =>
        campusApi.resources({
          page: nextPage,
          per_page: perPage,
          ...(type ? { type } : {}),
          sort_by: 'name',
          sort_dir: 'asc',
        }),
    }),
  })

  const createMutation = useMutation({
    mutationFn: () => campusApi.createResource(form),
    onSuccess: () => {
      push(t('campus.resources.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['campus-resources'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => campusApi.updateResource(editing!.id, form),
    onSuccess: () => {
      push(t('campus.resources.updated'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['campus-resources'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('campus.resources.title')}</h2>
        <p className="section-subtitle">{t('campus.resources.subtitle')}</p>
      </header>

      <div className="surface-card flex flex-wrap items-center justify-between gap-2 p-4">
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('campus.resources.allTypes')}</option>
          <option value="room">{t('campus.resources.types.room')}</option>
          <option value="lab">{t('campus.resources.types.lab')}</option>
          <option value="platform">{t('campus.resources.types.platform')}</option>
          <option value="equipment">{t('campus.resources.types.equipment')}</option>
        </select>
        <Button size="sm" onClick={() => {
          setEditing(null)
          setForm({ id: 0, type: 'room', name: '', code: '', location: '', capacity: undefined, is_active: true })
          setModalOpen(true)
        }}>
          {t('campus.resources.new')}
        </Button>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('campus.resources.emptyTitle')} subtitle={t('campus.resources.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<CampusResource>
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
            storageKey="campus-resources-table"
            columns={[
              { key: 'name', header: t('common.name') },
              { key: 'type', header: t('campus.resources.type') },
              { key: 'location', header: t('campus.resources.location') },
              { key: 'capacity', header: t('campus.resources.capacity') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <Button size="sm" variant="secondary" onClick={() => {
                    setEditing(row)
                    setForm({ ...row })
                    setModalOpen(true)
                  }}>
                    {t('common.edit')}
                  </Button>
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-xl">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editing ? t('campus.resources.edit') : t('campus.resources.new')}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label={t('common.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label={t('campus.resources.code')} value={form.code ?? ''} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <Input label={t('campus.resources.location')} value={form.location ?? ''} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Input label={t('campus.resources.capacity')} type="number" value={form.capacity ?? ''} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) || undefined })} />
            <div>
              <label className="mb-1 block text-sm font-medium">{t('campus.resources.type')}</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="room">{t('campus.resources.types.room')}</option>
                <option value="lab">{t('campus.resources.types.lab')}</option>
                <option value="platform">{t('campus.resources.types.platform')}</option>
                <option value="equipment">{t('campus.resources.types.equipment')}</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button
              onClick={() => {
                if (editing) updateMutation.mutate()
                else createMutation.mutate()
              }}
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
