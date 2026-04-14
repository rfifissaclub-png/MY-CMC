import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { referenceApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { DataTable } from '../../components/DataTable'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Plus, ArrowLeft, Library } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import type { ReferencePole } from '../../types/api'

export function PolesPage() {
  const { t } = useI18n()
  const { hasRole } = useAuth()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const canMutate = hasRole(['Admin'])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ReferencePole | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['reference', 'poles', page, perPage, debouncedQ],
    queryFn: () =>
      referenceApi.poles({
        page,
        per_page: perPage,
        ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<ReferencePole>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  const openCreate = () => {
    setEditing(null)
    setCode('')
    setName('')
    setDescription('')
    setModalOpen(true)
  }

  const openEdit = (row: ReferencePole) => {
    setEditing(row)
    setCode(row.code)
    setName(row.name)
    setDescription(row.description ?? '')
    setModalOpen(true)
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { code: code.trim(), name: name.trim(), description: description.trim() || null }
      if (editing) {
        return referenceApi.poleUpdate(editing.id, payload)
      }
      return referenceApi.poleCreate(payload)
    },
    onSuccess: () => {
      push(editing ? t('academic.reference.updated') : t('academic.reference.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'poles'] })
      void queryClient.invalidateQueries({ queryKey: ['analytics', 'poles'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceApi.poleDelete(id),
    onSuccess: () => {
      push(t('academic.reference.deleted'))
      setDeleteId(null)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'poles'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/academic" className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />
            {t('academic.hub.back')}
          </Link>
          <h1 className="section-title flex items-center gap-2">
            <Library className="h-8 w-8 text-primary" />
            {t('academic.poles.title')}
          </h1>
          <p className="section-subtitle">{t('academic.poles.subtitle')}</p>
        </div>
        {canMutate && (
          <Button startIcon={<Plus />} onClick={openCreate}>
            {t('academic.poles.new')}
          </Button>
        )}
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            className="sm:max-w-md"
            placeholder={t('academic.poles.search')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (setDebouncedQ(q), setPage(1))}
          />
          <Button variant="secondary" size="sm" onClick={() => (setDebouncedQ(q), setPage(1))}>
            {t('learning.courses.search')}
          </Button>
        </div>
      </Card>

      <DataTable<ReferencePole>
        rows={rows}
        columns={[
          { key: 'code', header: t('common.code') },
          { key: 'name', header: t('common.name') },
          {
            key: 'description',
            header: t('academic.reference.description'),
            render: (row) => <span className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{row.description || '—'}</span>,
          },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                {canMutate && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                      {t('common.edit')}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteId(row.id)}>
                      {t('common.delete')}
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]}
        page={meta.currentPage}
        totalPages={meta.totalPages}
        totalItems={meta.total}
        perPage={perPage}
        onPageChange={setPage}
        onPerPageChange={(n) => {
          setPerPage(n)
          setPage(1)
        }}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="academic-poles-v2"
        emptyState={<p className="p-6 text-center text-slate-500">{t('academic.reference.empty')}</p>}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} showCloseButton>
        <div className="max-w-lg space-y-4 p-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editing ? t('academic.reference.editPole') : t('academic.poles.new')}
          </h3>
          <Input label={t('common.code')} value={code} onChange={(e) => setCode(e.target.value)} />
          <Input label={t('common.name')} value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{t('academic.reference.description')}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !code.trim() || !name.trim()}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteId != null}
        title={t('academic.reference.deletePoleTitle')}
        description={t('academic.reference.deletePoleHint')}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId != null && deleteMutation.mutate(deleteId)}
      />
    </div>
  )
}
