import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { gradesApi, modulesApi } from '../lib/api'
import { getCollectionRows } from '../utils/apiCollection'
import { useToast } from '../contexts/ToastContext'
import type { ModuleItem } from '../types/api'
import { useI18n } from '../contexts/I18nContext'

type AssessmentRow = {
  id: number
  title: string
  type: string
  status: string
  max_score: number
  scheduled_at?: string
  module_id?: number
}

type GradeRow = {
  id: number
  student_id: number
  assessment_id: number
  score: number
  status: string
  created_at?: string
}

export function GradesPage() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  const { t } = useI18n()
  const [studentId, setStudentId] = useState('')
  const [gradeStatus, setGradeStatus] = useState('')
  const [moduleId, setModuleId] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => gradesApi.assessments({ per_page: 50, simple: 1 }),
    placeholderData: keepPreviousData,
  })

  const { data: modulesData } = useQuery({
    queryKey: ['modules'],
    queryFn: () => modulesApi.list({ page: 1 }),
    placeholderData: keepPreviousData,
  })

  const { data: gradesData, isLoading: gradesLoading } = useQuery({
    queryKey: ['grades', studentId, gradeStatus],
    queryFn: () => gradesApi.list({
      per_page: 50,
      simple: 1,
      ...(studentId ? { student_id: studentId } : {}),
      ...(gradeStatus ? { status: gradeStatus } : {}),
    }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(
    () => getCollectionRows<AssessmentRow>(data?.data as AssessmentRow[] | { data: AssessmentRow[] } | undefined),
    [data],
  )

  const modules = useMemo(() => getCollectionRows<ModuleItem>(modulesData?.data), [modulesData])

  const gradeRows = useMemo(
    () => getCollectionRows<GradeRow>(gradesData?.data as GradeRow[] | { data: GradeRow[] } | undefined),
    [gradesData],
  )

  const moduleAssessments = useMemo(() => {
    if (!moduleId) return []
    return rows.filter((item) => String(item.module_id ?? '') === moduleId)
  }, [moduleId, rows])

  const moduleAssessmentIds = useMemo(
    () => new Set(moduleAssessments.map((item) => item.id)),
    [moduleAssessments],
  )

  const moduleGrades = useMemo(
    () => gradeRows.filter((grade) => moduleAssessmentIds.has(grade.assessment_id)),
    [gradeRows, moduleAssessmentIds],
  )

  const validateMutation = useMutation({
    mutationFn: (id: number) => gradesApi.assessmentValidate(id),
    onSuccess: () => {
      push(t('grades.validatedToast'))
      void queryClient.invalidateQueries({ queryKey: ['assessments'] })
    },
    onError: () => push(t('grades.validateFailed'), 'error'),
  })

  const publishMutation = useMutation({
    mutationFn: (id: number) => gradesApi.assessmentPublish(id),
    onSuccess: () => {
      push(t('grades.publishedToast'))
      void queryClient.invalidateQueries({ queryKey: ['assessments'] })
    },
    onError: () => push(t('grades.publishFailed'), 'error'),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('grades.title')}</h2>
        <p className="section-subtitle">{t('grades.subtitle')}</p>
      </header>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('grades.emptyAssessments')} subtitle={t('grades.emptyAssessmentsHint')} />
      ) : (
        <div className="space-y-2">
          <DataTable<AssessmentRow>
            rows={rows}
            storageKey="assessments-table"
            isFetching={isFetching}
            columns={[
              { key: 'title', header: t('common.title') },
              { key: 'type', header: t('common.type') },
              { key: 'status', header: t('common.status') },
              { key: 'max_score', header: t('grades.maxScore') },
              {
                key: 'scheduled_at',
                header: t('common.date'),
                render: (row) => (row.scheduled_at ? new Date(row.scheduled_at).toLocaleDateString() : '-'),
              },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => validateMutation.mutate(row.id)}>
                      {t('grades.validate')}
                    </Button>
                    <Button size="sm" onClick={() => publishMutation.mutate(row.id)}>
                      {t('grades.publish')}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      <div className="pt-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('grades.byStudent')}</h3>
        <p className="text-sm text-slate-500">{t('grades.byStudentHint')}</p>
      </div>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-2">
        <input
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder={t('grades.placeholderStudentId')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <select
          value={gradeStatus}
          onChange={(e) => setGradeStatus(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('grades.statusAll')}</option>
          <option value="draft">{t('grades.statusDraft')}</option>
          <option value="validated">{t('grades.statusValidated')}</option>
          <option value="published">{t('grades.statusPublished')}</option>
          <option value="locked">{t('grades.statusLocked')}</option>
        </select>
      </div>

      {gradesLoading ? (
        <LoadingSkeleton lines={4} />
      ) : gradeRows.length === 0 ? (
        <EmptyState title={t('grades.emptyGrades')} subtitle={t('grades.emptyGradesHint')} />
      ) : (
        <DataTable<GradeRow>
          rows={gradeRows}
          storageKey="grades-table"
          columns={[
            { key: 'student_id', header: t('attendance.student') },
            { key: 'assessment_id', header: t('grades.assessment') },
            { key: 'score', header: t('grades.score') },
            { key: 'status', header: t('common.status') },
            {
              key: 'created_at',
              header: t('tickets.createdLabel'),
              render: (row) => (row.created_at ? new Date(row.created_at).toLocaleDateString() : '-'),
            },
          ]}
        />
      )}

      <div className="pt-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('grades.byModule')}</h3>
        <p className="text-sm text-slate-500">{t('grades.byModuleHint')}</p>
      </div>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-2">
        <select
          value={moduleId}
          onChange={(e) => setModuleId(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('grades.chooseModule')}</option>
          {modules.map((module) => (
            <option key={module.id} value={String(module.id)}>
              {module.name ?? module.code ?? `Module ${module.id}`}
            </option>
          ))}
        </select>
        <div className="surface-muted px-3 py-2 text-xs text-slate-500">
          {moduleAssessments.length > 0
            ? `${moduleAssessments.length} ${t('grades.evaluationsLinked')}`
            : t('grades.noEvalForModule')}
        </div>
      </div>

      {moduleId && moduleGrades.length === 0 ? (
        <EmptyState title={t('grades.emptyModule')} subtitle={t('grades.emptyModuleHint')} />
      ) : moduleId ? (
        <DataTable<GradeRow>
          rows={moduleGrades}
          storageKey="module-grades-table"
          columns={[
            { key: 'student_id', header: t('attendance.student') },
            { key: 'assessment_id', header: t('grades.assessment') },
            { key: 'score', header: t('grades.score') },
            { key: 'status', header: t('common.status') },
          ]}
        />
      ) : null}
    </div>
  )
}
