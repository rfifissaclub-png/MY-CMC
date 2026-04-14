import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { scheduleApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { DataTable } from '../../components/DataTable'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Calendar, ArrowLeft } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import type { ExamSessionRow, ScheduleSessionRow } from '../../types/api'

function formatDt(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function SchedulePage() {
  const { t } = useI18n()
  const [type, setType] = useState<'sessions' | 'exams'>('sessions')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)

  const sessionsQuery = useQuery({
    queryKey: ['schedule', 'sessions', page, perPage],
    queryFn: () => scheduleApi.sessions({ page, per_page: perPage }),
    enabled: type === 'sessions',
    placeholderData: keepPreviousData,
  })

  const examsQuery = useQuery({
    queryKey: ['schedule', 'exams', page, perPage],
    queryFn: () => scheduleApi.exams({ page, per_page: perPage }),
    enabled: type === 'exams',
    placeholderData: keepPreviousData,
  })

  const active = type === 'sessions' ? sessionsQuery : examsQuery
  const sessionRows = getCollectionRows<ScheduleSessionRow>(sessionsQuery.data?.data)
  const examRows = getCollectionRows<ExamSessionRow>(examsQuery.data?.data)
  const meta = getCollectionMeta(active.data?.data)
  const loadError = active.isError

  return (
    <div className="space-y-6">
      <div>
        <Link to="/academic" className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {t('academic.hub.back')}
        </Link>
        <header className="space-y-2">
          <h1 className="section-title flex items-center gap-2">
            <Calendar className="h-8 w-8 text-sky-600" />
            {t('academic.schedule.title')}
          </h1>
          <p className="section-subtitle">{t('academic.schedule.subtitle')}</p>
        </header>
      </div>

      <Card className="flex flex-wrap gap-2 p-4">
        <Button variant={type === 'sessions' ? 'primary' : 'secondary'} size="sm" onClick={() => (setType('sessions'), setPage(1))}>
          {t('academic.schedule.sessions')}
        </Button>
        <Button variant={type === 'exams' ? 'primary' : 'secondary'} size="sm" onClick={() => (setType('exams'), setPage(1))}>
          {t('academic.schedule.exams')}
        </Button>
      </Card>

      {loadError && (
        <Card className="border-amber-200/80 bg-amber-50/50 p-5 text-sm text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100">
          {t('academic.schedule.loadError')}
        </Card>
      )}

      {!loadError && type === 'sessions' ? (
        <DataTable<ScheduleSessionRow>
          rows={sessionRows}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'group_id', header: t('academic.schedule.groupId') },
            { key: 'module_id', header: t('academic.schedule.moduleId') },
            {
              key: 'starts_at',
              header: t('academic.schedule.start'),
              render: (row) => formatDt(row.starts_at),
            },
            {
              key: 'ends_at',
              header: t('academic.schedule.end'),
              render: (row) => formatDt(row.ends_at),
            },
            {
              key: 'status',
              header: t('academic.schedule.status'),
              render: (row) => <Badge variant="default">{row.status || '—'}</Badge>,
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
          isLoading={sessionsQuery.isLoading}
          isFetching={sessionsQuery.isFetching}
          storageKey="academic-sessions-v2"
          emptyState={<p className="p-6 text-center text-slate-500">{t('academic.schedule.emptySessions')}</p>}
        />
      ) : !loadError ? (
        <DataTable<ExamSessionRow>
          rows={examRows}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'group_id', header: t('academic.schedule.groupId') },
            { key: 'module_id', header: t('academic.schedule.moduleId') },
            {
              key: 'starts_at',
              header: t('academic.schedule.start'),
              render: (row) => formatDt(row.starts_at),
            },
            {
              key: 'ends_at',
              header: t('academic.schedule.end'),
              render: (row) => formatDt(row.ends_at),
            },
            { key: 'exam_type', header: t('academic.schedule.examType'), render: (row) => row.exam_type || '—' },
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
          isLoading={examsQuery.isLoading}
          isFetching={examsQuery.isFetching}
          storageKey="academic-exams-v2"
          emptyState={<p className="p-6 text-center text-slate-500">{t('academic.schedule.emptyExams')}</p>}
        />
      ) : null}
    </div>
  )
}
