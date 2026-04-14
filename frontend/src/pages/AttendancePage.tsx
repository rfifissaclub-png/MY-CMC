import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { attendanceApi } from '../lib/api'
import { getCollectionRows } from '../utils/apiCollection'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'

type AttendanceRow = {
  id: number
  status: string
  workflow_status: string
  minutes_late?: number | null
  student: number
  session: number
}

export function AttendancePage() {
  const queryClient = useQueryClient()
  const { push } = useToast()
  const { t } = useI18n()
  const [workflowFilter, setWorkflowFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['attendance', workflowFilter, startDate, endDate],
    queryFn: () =>
      attendanceApi.list({
        per_page: 50,
        simple: 1,
        ...(startDate ? { start_date: startDate } : {}),
        ...(endDate ? { end_date: endDate } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => {
    const list = getCollectionRows<AttendanceRow>(data?.data as AttendanceRow[] | { data: AttendanceRow[] } | undefined)
    if (!workflowFilter) return list
    return list.filter((item) => item.workflow_status === workflowFilter)
  }, [data, workflowFilter])

  const submitMutation = useMutation({
    mutationFn: (id: number) => attendanceApi.submit(id),
    onSuccess: () => {
      push('Soumission OK')
      void queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
    onError: () => push('Soumission echouee', 'error'),
  })

  const validateMutation = useMutation({
    mutationFn: (id: number) => attendanceApi.validate(id),
    onSuccess: () => {
      push('Validation OK')
      void queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
    onError: () => push('Validation echouee', 'error'),
  })

  const rejectMutation = useMutation({
    mutationFn: (id: number) => attendanceApi.reject(id),
    onSuccess: () => {
      push('Rejet OK')
      void queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
    onError: () => push('Rejet echoue', 'error'),
  })

  const justifyMutation = useMutation({
    mutationFn: ({ id, reason, file }: { id: number; reason: string; file?: File }) => {
      if (file) {
        return attendanceApi.submitJustificationWithFile(id, reason, file)
      }
      return attendanceApi.submitJustification(id, reason)
    },
    onSuccess: () => {
      push('Justification envoyee')
      void queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
    onError: () => push('Justification echouee', 'error'),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('attendance.title')}</h2>
        <p className="section-subtitle">{t('attendance.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-3">
        <select
          value={workflowFilter}
          onChange={(e) => setWorkflowFilter(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('attendance.filterWorkflow')}</option>
          <option value="draft">draft</option>
          <option value="submitted">submitted</option>
          <option value="validated">validated</option>
          <option value="rejected">rejected</option>
        </select>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('attendance.emptyTitle')} subtitle={t('attendance.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<AttendanceRow>
            rows={rows}
            storageKey="attendance-table"
            isFetching={isFetching}
            columns={[
              { key: 'id', header: 'ID' },
              { key: 'student', header: t('attendance.student') },
              { key: 'session', header: t('attendance.session') },
              { key: 'status', header: t('attendance.presence') },
              { key: 'workflow_status', header: t('attendance.workflow') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => submitMutation.mutate(row.id)}>{t('attendance.submit')}</Button>
                    <Button size="sm" onClick={() => validateMutation.mutate(row.id)}>{t('attendance.validate')}</Button>
                    <Button size="sm" variant="danger" onClick={() => rejectMutation.mutate(row.id)}>{t('attendance.reject')}</Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const reason = window.prompt(t('attendance.promptJustify'))
                        if (reason && reason.trim()) {
                          const fileInput = document.createElement('input')
                          fileInput.type = 'file'
                          fileInput.accept = '.pdf,.jpg,.jpeg,.png'
                          fileInput.onchange = () => {
                            const file = fileInput.files?.[0]
                            justifyMutation.mutate({ id: row.id, reason: reason.trim(), file })
                          }
                          fileInput.click()
                        }
                      }}
                    >
                      {t('attendance.justify')}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  )
}
