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
import { Plus, ArrowLeft, Layers } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import type { ReferenceFiliere, ReferencePole } from '../../types/api'

export function FilieresPage() {
  const { t } = useI18n()
  const { hasRole } = useAuth()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const canMutate = hasRole(['Admin'])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [poleId, setPoleId] = useState<number | ''>('')
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ReferenceFiliere | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [formPoleId, setFormPoleId] = useState<number | ''>('')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [level, setLevel] = useState('')
  const [description, setDescription] = useState('')

  const { data: polesList } = useQuery({
    queryKey: ['reference', 'poles', 'options'],
    queryFn: () => referenceApi.poles({ per_page: 100 }),
  })
  const poleOptions = useMemo(() => getCollectionRows<ReferencePole>(polesList?.data), [polesList])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['reference', 'filieres', page, perPage, poleId, debouncedQ],
    queryFn: () =>
      referenceApi.filieres({
        page,
        per_page: perPage,
        ...(poleId !== '' ? { pole_id: poleId } : {}),
        ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<ReferenceFiliere>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  const poleName = (id: number) => poleOptions.find((p) => p.id === id)?.name ?? `#${id}`

  const openCreate = () => {
    setEditing(null)
    setFormPoleId(poleOptions[0]?.id ?? '')
    setCode('')
    setName('')
    setLevel('')
    setDescription('')
    setModalOpen(true)
  }

  const openEdit = (row: ReferenceFiliere) => {
    setEditing(row)
    setFormPoleId(row.pole_id)
    setCode(row.code)
    setName(row.name)
    setLevel(row.level ?? '')
    setDescription(row.description ?? '')
    setModalOpen(true)
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const pid = Number(formPoleId)
      const payload = {
        pole_id: pid,
        code: code.trim(),
        name: name.trim(),
        level: level.trim() || null,
        description: description.trim() || null,
      }
      if (editing) return referenceApi.filiereUpdate(editing.id, payload)
      return referenceApi.filiereCreate(payload)
    },
    onSuccess: () => {
      push(editing ? t('academic.reference.updated') : t('academic.reference.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'filieres'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceApi.filiereDelete(id),
    onSuccess: () => {
      push(t('academic.reference.deleted'))
      setDeleteId(null)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'filieres'] })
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
            <Layers className="h-8 w-8 text-violet-600" />
            {t('academic.filieres.title')}
          </h1>
          <p className="section-subtitle">{t('academic.filieres.subtitle')}</p>
        </div>
        {canMutate && (
          <Button startIcon={<Plus />} onClick={openCreate} disabled={!poleOptions.length}>
            {t('academic.filieres.new')}
          </Button>
        )}
      </div>

      <Card className="space-y-3 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <select
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
            value={poleId === '' ? '' : String(poleId)}
            onChange={(e) => {
              setPoleId(e.target.value ? Number(e.target.value) : '')
              setPage(1)
            }}
          >
            <option value="">{t('academic.filieres.allPoles')}</option>
            {poleOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2 md:col-span-2">
            <Input
              placeholder={t('academic.filieres.search')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (setDebouncedQ(q), setPage(1))}
            />
            <Button variant="secondary" size="sm" onClick={() => (setDebouncedQ(q), setPage(1))}>
              {t('learning.courses.search')}
            </Button>
          </div>
        </div>
      </Card>

      <DataTable<ReferenceFiliere>
        rows={rows}
        columns={[
          { key: 'code', header: t('common.code') },
          { key: 'name', header: t('common.name') },
          {
            key: 'pole_id',
            header: t('academic.filieres.pole'),
            render: (row) => <span className="text-sm">{poleName(row.pole_id)}</span>,
          },
          { key: 'level', header: t('academic.filieres.level'), render: (row) => row.level || '—' },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (row) =>
              canMutate ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                    {t('common.edit')}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteId(row.id)}>
                    {t('common.delete')}
                  </Button>
                </div>
              ) : null,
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
        storageKey="academic-filieres-v2"
        emptyState={<p className="p-6 text-center text-slate-500">{t('academic.reference.empty')}</p>}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} showCloseButton>
        <div className="max-w-lg space-y-4 p-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editing ? t('academic.reference.editFiliere') : t('academic.filieres.new')}
          </h3>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{t('academic.filieres.pole')}</label>
            <select
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
              value={formPoleId === '' ? '' : String(formPoleId)}
              onChange={(e) => setFormPoleId(e.target.value ? Number(e.target.value) : '')}
            >
              {poleOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <Input label={t('common.code')} value={code} onChange={(e) => setCode(e.target.value)} />
          <Input label={t('common.name')} value={name} onChange={(e) => setName(e.target.value)} />
          <Input label={t('academic.filieres.level')} value={level} onChange={(e) => setLevel(e.target.value)} />
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{t('academic.reference.description')}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || formPoleId === '' || !code.trim() || !name.trim()}
            >
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteId != null}
        title={t('academic.reference.deleteFiliereTitle')}
        description={t('academic.reference.deleteFiliereHint')}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId != null && deleteMutation.mutate(deleteId)}
      />
    </div>
  )
}
