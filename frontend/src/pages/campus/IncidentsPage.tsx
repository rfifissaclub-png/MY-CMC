import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { campusApi } from '../../lib/api'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { useAuth } from '../../contexts/AuthContext'
import Modal from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'
import type { CampusIncident, CampusResource } from '../../types/api'

export function IncidentsPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    subject: '',
    description: '',
    priority: 'medium',
    resource_id: '',
  })

  const { data: resourcesData } = useQuery({
    queryKey: ['campus-resources', 'list'],
    queryFn: () => campusApi.resources({ per_page: 200, simple: 1 }),
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['campus-incidents', page, perPage, status, priority],
    queryFn: () => campusApi.incidents({ page, per_page: perPage, status, priority, sort_by: 'created_at', sort_dir: 'desc' }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<CampusIncident>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)
  const resources = getCollectionRows<CampusResource>(resourcesData?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['campus-incidents', nextPage, perPage, status, priority],
      queryFn: () =>
        campusApi.incidents({ page: nextPage, per_page: perPage, status, priority, sort_by: 'created_at', sort_dir: 'desc' }),
    }),
  })

  const createMutation = useMutation({
    mutationFn: () => campusApi.createIncident({
      subject: form.subject,
      description: form.description,
      priority: form.priority,
      resource_id: form.resource_id ? Number(form.resource_id) : undefined,
    }),
    onSuccess: () => {
      push(t('campus.incidents.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['campus-incidents'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => campusApi.updateIncidentStatus(id, status),
    onSuccess: () => {
      push(t('campus.incidents.updated'))
      void queryClient.invalidateQueries({ queryKey: ['campus-incidents'] })
    },
  })

  const uploadMutation = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => campusApi.uploadIncidentAttachment(id, file),
    onSuccess: () => push(t('campus.incidents.uploaded')),
  })

  const canManage = hasRole(['Admin', 'Direction', 'Chef de pole'])

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('campus.incidents.title')}</h2>
        <p className="section-subtitle">{t('campus.incidents.subtitle')}</p>
      </header>

      <div className="surface-card flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('campus.incidents.allStatus')}</option>
            <option value="open">{t('campus.incidents.status.open')}</option>
            <option value="in_progress">{t('campus.incidents.status.in_progress')}</option>
            <option value="resolved">{t('campus.incidents.status.resolved')}</option>
            <option value="closed">{t('campus.incidents.status.closed')}</option>
          </select>
          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('campus.incidents.allPriority')}</option>
            <option value="low">{t('campus.incidents.priority.low')}</option>
            <option value="medium">{t('campus.incidents.priority.medium')}</option>
            <option value="high">{t('campus.incidents.priority.high')}</option>
          </select>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          {t('campus.incidents.new')}
        </Button>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('campus.incidents.emptyTitle')} subtitle={t('campus.incidents.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<CampusIncident>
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
            storageKey="campus-incidents-table"
            columns={[
              { key: 'subject', header: t('common.subject') },
              { key: 'priority', header: t('tickets.priority') },
              { key: 'status', header: t('tickets.status') },
              { key: 'sla_due_at', header: t('campus.incidents.sla') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    {canManage && (
                      <select
                        defaultValue={row.status}
                        onChange={(e) => statusMutation.mutate({ id: row.id, status: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="open">{t('campus.incidents.status.open')}</option>
                        <option value="in_progress">{t('campus.incidents.status.in_progress')}</option>
                        <option value="resolved">{t('campus.incidents.status.resolved')}</option>
                        <option value="closed">{t('campus.incidents.status.closed')}</option>
                      </select>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        const fileInput = document.createElement('input')
                        fileInput.type = 'file'
                        fileInput.accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx'
                        fileInput.onchange = () => {
                          const file = fileInput.files?.[0]
                          if (file) uploadMutation.mutate({ id: row.id, file })
                        }
                        fileInput.click()
                      }}
                    >
                      {t('campus.incidents.upload')}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-xl">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('campus.incidents.new')}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label={t('common.subject')} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <div>
              <label className="mb-1 block text-sm font-medium">{t('campus.incidents.priority.label')}</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="low">{t('campus.incidents.priority.low')}</option>
                <option value="medium">{t('campus.incidents.priority.medium')}</option>
                <option value="high">{t('campus.incidents.priority.high')}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('campus.incidents.resource')}</label>
              <select
                value={form.resource_id}
                onChange={(e) => setForm({ ...form, resource_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">{t('campus.incidents.selectResource')}</option>
                {resources.map((row: any) => (
                  <option key={row.id} value={row.id}>{row.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">{t('campus.incidents.description')}</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending}>{t('common.create')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
