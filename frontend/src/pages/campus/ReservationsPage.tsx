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
import type { CampusReservation, CampusResource } from '../../types/api'

export function ReservationsPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [status, setStatus] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    resource_id: '',
    starts_at: '',
    ends_at: '',
    purpose: '',
  })

  const { data: resourcesData } = useQuery({
    queryKey: ['campus-resources', 'list'],
    queryFn: () => campusApi.resources({ per_page: 200, simple: 1 }),
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['campus-reservations', page, perPage, status],
    queryFn: () => campusApi.reservations({ page, per_page: perPage, status, sort_by: 'starts_at', sort_dir: 'asc' }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<CampusReservation>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)
  const resources = getCollectionRows<CampusResource>(resourcesData?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['campus-reservations', nextPage, perPage, status],
      queryFn: () => campusApi.reservations({ page: nextPage, per_page: perPage, status, sort_by: 'starts_at', sort_dir: 'asc' }),
    }),
  })

  const createMutation = useMutation({
    mutationFn: () => campusApi.createReservation({
      resource_id: Number(form.resource_id),
      starts_at: form.starts_at,
      ends_at: form.ends_at,
      purpose: form.purpose,
    }),
    onSuccess: () => {
      push(t('campus.reservations.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['campus-reservations'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const approveMutation = useMutation({
    mutationFn: (id: number) => campusApi.approveReservation(id),
    onSuccess: () => {
      push(t('campus.reservations.approved'))
      void queryClient.invalidateQueries({ queryKey: ['campus-reservations'] })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (id: number) => campusApi.rejectReservation(id),
    onSuccess: () => {
      push(t('campus.reservations.rejected'))
      void queryClient.invalidateQueries({ queryKey: ['campus-reservations'] })
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => campusApi.cancelReservation(id),
    onSuccess: () => {
      push(t('campus.reservations.cancelled'))
      void queryClient.invalidateQueries({ queryKey: ['campus-reservations'] })
    },
  })

  const canApprove = hasRole(['Admin', 'Direction', 'Chef de pole'])

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('campus.reservations.title')}</h2>
        <p className="section-subtitle">{t('campus.reservations.subtitle')}</p>
      </header>

      <div className="surface-card flex flex-wrap items-center justify-between gap-2 p-4">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('campus.reservations.allStatus')}</option>
          <option value="pending">{t('campus.reservations.status.pending')}</option>
          <option value="approved">{t('campus.reservations.status.approved')}</option>
          <option value="rejected">{t('campus.reservations.status.rejected')}</option>
          <option value="cancelled">{t('campus.reservations.status.cancelled')}</option>
        </select>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          {t('campus.reservations.new')}
        </Button>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('campus.reservations.emptyTitle')} subtitle={t('campus.reservations.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<CampusReservation>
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
            storageKey="campus-reservations-table"
            columns={[
              { key: 'resource', header: t('campus.reservations.resource'), render: (row) => row.resource?.name ?? `#${row.resource_id}` },
              { key: 'starts_at', header: t('campus.reservations.startsAt') },
              { key: 'ends_at', header: t('campus.reservations.endsAt') },
              { key: 'status', header: t('common.status') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    {canApprove && row.status === 'pending' && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => approveMutation.mutate(row.id)}>
                          {t('campus.reservations.approve')}
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => rejectMutation.mutate(row.id)}>
                          {t('campus.reservations.reject')}
                        </Button>
                      </>
                    )}
                    {row.status === 'pending' && (
                      <Button size="sm" variant="danger" onClick={() => cancelMutation.mutate(row.id)}>
                        {t('campus.reservations.cancel')}
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} className="max-w-xl">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('campus.reservations.new')}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('campus.reservations.resource')}</label>
              <select
                value={form.resource_id}
                onChange={(e) => setForm({ ...form, resource_id: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">{t('campus.reservations.selectResource')}</option>
                {resources.map((row: any) => (
                  <option key={row.id} value={row.id}>{row.name}</option>
                ))}
              </select>
            </div>
            <Input label={t('campus.reservations.startsAt')} type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            <Input label={t('campus.reservations.endsAt')} type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
            <Input label={t('campus.reservations.purpose')} value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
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
