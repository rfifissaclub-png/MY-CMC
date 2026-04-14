import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { DataTable } from '../components/DataTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { pvApi } from '../lib/api'
import { getCollectionRows } from '../utils/apiCollection'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'

type PvRow = {
  id: number
  pv_number?: string | null
  status?: string | null
  generated_at?: string | null
}

export function PvPage() {
  const { push } = useToast()
  const { t } = useI18n()
  const [moduleId, setModuleId] = useState('')
  const [groupId, setGroupId] = useState('')
  const [semesterId, setSemesterId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['pvs', moduleId, groupId, semesterId, startDate, endDate],
    queryFn: () => pvApi.list({
      per_page: 50,
      simple: 1,
      ...(moduleId ? { module_id: moduleId } : {}),
      ...(groupId ? { group_id: groupId } : {}),
      ...(semesterId ? { semester_id: semesterId } : {}),
      ...(startDate ? { start_date: startDate } : {}),
      ...(endDate ? { end_date: endDate } : {}),
    }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<PvRow>(data?.data as PvRow[] | { data: PvRow[] } | undefined), [data])

  const handleDownload = async (id: number) => {
    try {
      const response = await pvApi.download(id)
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
    } catch {
      push(t('pvs.downloadFailed'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('pvs.title')}</h2>
        <p className="section-subtitle">{t('pvs.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-5">
        <input
          value={moduleId}
          onChange={(e) => setModuleId(e.target.value)}
          placeholder={t('pvs.placeholderModuleId')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          placeholder={t('pvs.placeholderGroupId')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
        <input
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value)}
          placeholder={t('pvs.placeholderSemesterId')}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
        />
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
        <LoadingSkeleton lines={5} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('pvs.emptyTitle')} subtitle={t('pvs.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<PvRow>
            rows={rows}
            isFetching={isFetching}
            columns={[
              { key: 'pv_number', header: t('pvs.number') },
              { key: 'status', header: t('common.status') },
              {
                key: 'generated_at',
                header: t('tickets.createdLabel'),
                render: (row) => (row.generated_at ? new Date(row.generated_at).toLocaleString() : '-'),
              },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <Button size="sm" onClick={() => void handleDownload(row.id)}>
                    {t('pvs.download')}
                  </Button>
                ),
              },
            ]}
            storageKey="pvs-table"
          />
        </div>
      )}
    </div>
  )
}
