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
import { Plus, ArrowLeft, Users } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import type { ReferenceFiliere, ReferenceGroup, ReferenceAcademicYear } from '../../types/api'

export function GroupesPage() {
  const { t } = useI18n()
  const { hasRole } = useAuth()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const canMutate = hasRole(['Admin'])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [filiereId, setFiliereId] = useState<number | ''>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ReferenceGroup | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [formFiliereId, setFormFiliereId] = useState<number | ''>('')
  const [formYearId, setFormYearId] = useState<number | ''>('')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')
  const [description, setDescription] = useState('')

  const { data: filieresList } = useQuery({
    queryKey: ['reference', 'filieres', 'options'],
    queryFn: () => referenceApi.filieres({ per_page: 200 }),
  })
  const filiereOptions = useMemo(() => getCollectionRows<ReferenceFiliere>(filieresList?.data), [filieresList])

  const { data: yearsList } = useQuery({
    queryKey: ['reference', 'years', 'options'],
    queryFn: () => referenceApi.academicYears({ per_page: 50 }),
  })
  const yearOptions = useMemo(() => getCollectionRows<ReferenceAcademicYear>(yearsList?.data), [yearsList])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['reference', 'groups', page, perPage, filiereId],
    queryFn: () =>
      referenceApi.groups({
        page,
        per_page: perPage,
        ...(filiereId !== '' ? { filiere_id: filiereId } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<ReferenceGroup>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  const filiereName = (id: number) => filiereOptions.find((f) => f.id === id)?.name ?? `#${id}`
  const yearLabel = (id: number) => yearOptions.find((y) => y.id === id)?.label ?? `#${id}`

  const openCreate = () => {
    setEditing(null)
    setFormFiliereId(filiereOptions[0]?.id ?? '')
    setFormYearId(yearOptions.find((y) => y.is_active)?.id ?? yearOptions[0]?.id ?? '')
    setCode('')
    setName('')
    setCapacity('')
    setDescription('')
    setModalOpen(true)
  }

  const openEdit = (row: ReferenceGroup) => {
    setEditing(row)
    setFormFiliereId(row.filiere_id)
    setFormYearId(row.academic_year_id)
    setCode(row.code)
    setName(row.name)
    setCapacity(row.capacity != null ? String(row.capacity) : '')
    setDescription(row.description ?? '')
    setModalOpen(true)
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        filiere_id: Number(formFiliereId),
        academic_year_id: Number(formYearId),
        code: code.trim(),
        name: name.trim(),
        capacity: capacity.trim() ? Number(capacity) : null,
        description: description.trim() || null,
      }
      if (editing) return referenceApi.groupUpdate(editing.id, payload)
      return referenceApi.groupCreate(payload)
    },
    onSuccess: () => {
      push(editing ? t('academic.reference.updated') : t('academic.reference.created'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'groups'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => referenceApi.groupDelete(id),
    onSuccess: () => {
      push(t('academic.reference.deleted'))
      setDeleteId(null)
      void queryClient.invalidateQueries({ queryKey: ['reference', 'groups'] })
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
            <Users className="h-8 w-8 text-emerald-600" />
            {t('academic.groupes.title')}
          </h1>
          <p className="section-subtitle">{t('academic.groupes.subtitle')}</p>
        </div>
        {canMutate && (
          <Button startIcon={<Plus />} onClick={openCreate} disabled={!filiereOptions.length || !yearOptions.length}>
            {t('academic.groupes.new')}
          </Button>
        )}
      </div>

      <Card className="p-4">
        <select
          className="w-full max-w-md rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
          value={filiereId === '' ? '' : String(filiereId)}
          onChange={(e) => {
            setFiliereId(e.target.value ? Number(e.target.value) : '')
            setPage(1)
          }}
        >
          <option value="">{t('academic.groupes.allFilieres')}</option>
          {filiereOptions.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </Card>

      <DataTable<ReferenceGroup>
        rows={rows}
        columns={[
          { key: 'code', header: t('common.code') },
          { key: 'name', header: t('common.name') },
          {
            key: 'filiere_id',
            header: t('academic.groupes.filiere'),
            render: (row) => <span className="text-sm">{filiereName(row.filiere_id)}</span>,
          },
          {
            key: 'academic_year_id',
            header: t('academic.groupes.year'),
            render: (row) => <span className="text-sm">{yearLabel(row.academic_year_id)}</span>,
          },
          {
            key: 'capacity',
            header: t('academic.groupes.capacity'),
            render: (row) => row.capacity ?? '—',
          },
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
        storageKey="academic-groupes-v2"
        emptyState={<p className="p-6 text-center text-slate-500">{t('academic.reference.empty')}</p>}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} showCloseButton>
        <div className="max-w-lg space-y-4 p-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editing ? t('academic.reference.editGroup') : t('academic.groupes.new')}
          </h3>
          <div>
            <label className="mb-1 block text-sm font-medium">{t('academic.groupes.filiere')}</label>
            <select
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
              value={formFiliereId === '' ? '' : String(formFiliereId)}
              onChange={(e) => setFormFiliereId(e.target.value ? Number(e.target.value) : '')}
            >
              {filiereOptions.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">{t('academic.groupes.year')}</label>
            <select
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
              value={formYearId === '' ? '' : String(formYearId)}
              onChange={(e) => setFormYearId(e.target.value ? Number(e.target.value) : '')}
            >
              {yearOptions.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
          <Input label={t('common.code')} value={code} onChange={(e) => setCode(e.target.value)} />
          <Input label={t('common.name')} value={name} onChange={(e) => setName(e.target.value)} />
          <Input label={t('academic.groupes.capacity')} type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <div>
            <label className="mb-1 block text-sm font-medium">{t('academic.reference.description')}</label>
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
              disabled={saveMutation.isPending || formFiliereId === '' || formYearId === '' || !code.trim() || !name.trim()}
            >
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteId != null}
        title={t('academic.reference.deleteGroupTitle')}
        description={t('academic.reference.deleteGroupHint')}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId != null && deleteMutation.mutate(deleteId)}
      />
    </div>
  )
}
