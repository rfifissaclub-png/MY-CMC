import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { learningApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Badge } from '../../components/ui/Badge'
import { Plus, ArrowLeft } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import type { LearningCourse } from '../../types/api'

export function AdminLearningCoursesPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const canManage = hasRole(['Admin'])
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(12)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<LearningCourse | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [type, setType] = useState('video')
  const [level, setLevel] = useState('beginner')
  const [duration, setDuration] = useState('60')
  const [language, setLanguage] = useState('fr')
  const [isPublished, setIsPublished] = useState(false)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['admin', 'learning', 'courses', page, perPage],
    queryFn: () => learningApi.courses({ page, per_page: perPage, sort_by: 'updated_at', sort_dir: 'desc' }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<LearningCourse>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  const openCreate = () => {
    setEditing(null)
    setTitle('')
    setSummary('')
    setType('video')
    setLevel('beginner')
    setDuration('60')
    setLanguage('fr')
    setIsPublished(false)
    setModalOpen(true)
  }

  const openEdit = (row: LearningCourse) => {
    setEditing(row)
    setTitle(row.title)
    setSummary(row.summary ?? '')
    setType(row.type)
    setLevel(row.level)
    setDuration(String(row.duration_minutes ?? 0))
    setLanguage(row.language || 'fr')
    setIsPublished(row.is_published)
    setModalOpen(true)
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const base = {
        title: title.trim(),
        summary: summary.trim() || null,
        type,
        level,
        duration_minutes: Math.max(0, parseInt(duration, 10) || 0),
        language,
        is_active: true,
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
      }
      if (editing) {
        return learningApi.updateCourse(editing.id, base)
      }
      return learningApi.createCourse({
        ...base,
        description: summary.trim() || null,
      })
    },
    onSuccess: () => {
      push(t('admin.learning.saved'))
      setModalOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'learning', 'courses'] })
      void queryClient.invalidateQueries({ queryKey: ['learning'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => learningApi.deleteCourse(id),
    onSuccess: () => {
      push(t('admin.learning.deleted'))
      setDeleteId(null)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'learning', 'courses'] })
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
          <h1 className="section-title">{t('admin.learning.title')}</h1>
          <p className="section-subtitle">{t('admin.learning.subtitle')}</p>
        </div>
        {canManage && (
          <Button startIcon={<Plus />} onClick={openCreate}>
            {t('admin.learning.create')}
          </Button>
        )}
      </div>

      <DataTable<LearningCourse>
        rows={rows}
        columns={[
          { key: 'title', header: t('common.title') },
          {
            key: 'level',
            header: t('learning.courses.title'),
            render: (row) => (
              <div className="flex flex-wrap gap-1">
                <Badge variant="default">{row.level}</Badge>
                <Badge variant={row.is_published ? 'success' : 'warning'}>{row.is_published ? t('admin.learning.published') : t('admin.learning.draft')}</Badge>
              </div>
            ),
          },
          { key: 'duration_minutes', header: t('admin.learning.duration'), render: (row) => `${row.duration_minutes} min` },
          {
            key: 'actions',
            header: t('common.actions'),
            render: (row) =>
              canManage ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
                    {t('common.edit')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => navigate(`/learning/courses/${row.id}`)}>
                    {t('admin.learning.preview')}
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
        storageKey="admin-learning-courses"
        emptyState={<p className="p-6 text-center text-slate-500">{t('admin.learning.empty')}</p>}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} showCloseButton>
        <div className="max-w-lg space-y-3 p-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{editing ? t('admin.learning.edit') : t('admin.learning.create')}</h3>
          <Input label={t('common.title')} value={title} onChange={(e) => setTitle(e.target.value)} />
          <div>
            <label className="mb-1 block text-sm font-medium">{t('admin.learning.summary')}</label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium">{t('admin.learning.type')}</label>
              <select
                className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="video">video</option>
                <option value="article">article</option>
                <option value="mixed">mixed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">{t('admin.learning.level')}</label>
              <select
                className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/80"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="beginner">beginner</option>
                <option value="intermediate">intermediate</option>
                <option value="advanced">advanced</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input label={t('admin.learning.duration')} value={duration} onChange={(e) => setDuration(e.target.value)} type="number" min={0} />
            <Input label={t('admin.learning.language')} value={language} onChange={(e) => setLanguage(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="accent-primary" />
            {t('admin.learning.publishNow')}
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !title.trim()}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteId != null}
        title={t('admin.learning.deleteTitle')}
        description={t('admin.learning.deleteHint')}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId != null && deleteMutation.mutate(deleteId)}
      />
    </div>
  )
}
