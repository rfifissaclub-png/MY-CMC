import { useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { reportsApi, academicApi } from '../lib/api'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'
import { getCollectionRows } from '../utils/apiCollection'
import { EmptyState } from '../components/ui/EmptyState'

type ReportType = 'global' | 'filiere' | 'groupe' | 'pole' | 'year'
type Period = 'monthly' | 'semester'

export function AnalyticsPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const [type, setType] = useState<ReportType>('global')
  const [period, setPeriod] = useState<Period>('monthly')
  const [scopeId, setScopeId] = useState<number | undefined>(undefined)
  const [compareEnabled, setCompareEnabled] = useState(false)
  const comparePeriod: Period = period === 'monthly' ? 'semester' : 'monthly'

  const { data: polesData } = useQuery({
    queryKey: ['analytics', 'poles'],
    queryFn: () => academicApi.poles(),
  })
  const { data: filieresData } = useQuery({
    queryKey: ['analytics', 'filieres', scopeId],
    queryFn: () => academicApi.filieres(),
  })
  const { data: groupsData } = useQuery({
    queryKey: ['analytics', 'groups'],
    queryFn: () => academicApi.groupes(),
  })
  const { data: yearsData } = useQuery({
    queryKey: ['analytics', 'years'],
    queryFn: () => academicApi.academicYears(),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['reports', type, scopeId, period],
    queryFn: () => reportsApi.dashboard(type, scopeId, period),
    placeholderData: keepPreviousData,
  })

  const { data: compareData } = useQuery({
    queryKey: ['reports', type, scopeId, comparePeriod],
    queryFn: () => reportsApi.dashboard(type, scopeId, comparePeriod),
    enabled: compareEnabled,
    placeholderData: keepPreviousData,
  })

  const report = data?.data as any
  const attendanceData = report?.attendance_data ?? []
  const gradeData = report?.grade_data ?? []
  const periodSeries = report?.period_series ?? []

  const compareReport = compareData?.data as any
  const compareAttendance = compareReport?.attendance_data ?? []
  const compareSeries = compareReport?.period_series ?? []

  const poles = getCollectionRows(polesData?.data)
  const filieres = getCollectionRows(filieresData?.data)
  const groups = getCollectionRows(groupsData?.data)
  const years = getCollectionRows(yearsData?.data)

  const scopeOptions = useMemo(() => {
    if (type === 'pole') return poles
    if (type === 'filiere') return filieres
    if (type === 'groupe') return groups
    if (type === 'year') return years
    return []
  }, [type, poles, filieres, groups, years])

  const mergeSeries = (primary: any[], secondary: any[], key: string, primaryKey: string, secondaryKey: string) => {
    const map = new Map<string, any>()
    primary.forEach((row) => {
      const label = String(row[key])
      map.set(label, { [key]: label, [primaryKey]: row[primaryKey] ?? row.rate ?? row.avg })
    })
    secondary.forEach((row) => {
      const label = String(row[key])
      const existing = map.get(label) ?? { [key]: label }
      map.set(label, { ...existing, [secondaryKey]: row[secondaryKey] ?? row.rate ?? row.avg })
    })
    return Array.from(map.values())
  }

  const attendanceKey = period === 'monthly' ? 'month' : 'label'
  const attendanceMerged = compareEnabled
    ? mergeSeries(attendanceData, compareAttendance, attendanceKey, 'rate', 'compare_rate')
    : attendanceData

  const periodMerged = compareEnabled
    ? mergeSeries(periodSeries, compareSeries, 'label', 'avg', 'compare_avg')
    : periodSeries

  const exportReport = async (format: 'pdf' | 'excel') => {
    try {
      const response = await reportsApi.export(format, type, scopeId, period)
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
      push(t('analytics.exportStarted'))
    } catch {
      push(t('analytics.exportFailed'), 'error')
    }
  }

  const exportFiliereDetail = async (format: 'pdf' | 'excel') => {
    if (type !== 'filiere' || !scopeId) return
    try {
      const response = await reportsApi.exportFiliereDetail(format, scopeId)
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
      push(t('analytics.exportStarted'))
    } catch {
      push(t('analytics.exportFailed'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="section-title">{t('analytics.title')}</h2>
        <p className="section-subtitle">{t('analytics.subtitle')}</p>
      </header>

      <Card className="p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-slate-500">{t('analytics.scope')}</label>
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value as ReportType)
                setScopeId(undefined)
              }}
              className="mt-1 w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
            >
              <option value="global">{t('analytics.scopes.global')}</option>
              <option value="pole">{t('analytics.scopes.pole')}</option>
              <option value="filiere">{t('analytics.scopes.filiere')}</option>
              <option value="groupe">{t('analytics.scopes.groupe')}</option>
              <option value="year">{t('analytics.scopes.year')}</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">{t('analytics.period')}</label>
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value as Period)}
              className="mt-1 w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
            >
              <option value="monthly">{t('analytics.periods.monthly')}</option>
              <option value="semester">{t('analytics.periods.semester')}</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">{t('analytics.scopeId')}</label>
            <select
              value={scopeId ?? ''}
              onChange={(event) => setScopeId(event.target.value ? Number(event.target.value) : undefined)}
              disabled={type === 'global'}
              className="mt-1 w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
            >
              <option value="">{t('analytics.scopePlaceholder')}</option>
              {scopeOptions.map((row: any) => (
                <option key={row.id} value={row.id}>{row.name ?? row.code ?? `#${row.id}`}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <label className="chip">
            <input
              type="checkbox"
              checked={compareEnabled}
              onChange={(event) => setCompareEnabled(event.target.checked)}
            />
            {t('analytics.compareToggle')} {t(`analytics.periods.${comparePeriod}`)}
          </label>
          <span>{t('analytics.compareHint')}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void exportReport('pdf')}>
            {t('analytics.exportPdf')}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => void exportReport('excel')}>
            {t('analytics.exportExcel')}
          </Button>
          {type === 'filiere' && scopeId && (
            <>
              <Button size="sm" variant="secondary" onClick={() => void exportFiliereDetail('pdf')}>
                {t('analytics.exportFilierePdf')}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => void exportFiliereDetail('excel')}>
                {t('analytics.exportFiliereExcel')}
              </Button>
            </>
          )}
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-none p-4">
            <div className="text-xs text-slate-500">{t('analytics.totalStudents')}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{report?.total_students ?? '-'}</div>
          </Card>
          <Card className="border-none p-4">
            <div className="text-xs text-slate-500">{t('analytics.attendanceRate')}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{report?.attendance_rate ?? 0}%</div>
          </Card>
          <Card className="border-none p-4">
            <div className="text-xs text-slate-500">{t('analytics.averageGrade')}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{report?.average_grade ?? 0}</div>
          </Card>
          <Card className="border-none p-4">
            <div className="text-xs text-slate-500">{t('analytics.passRate')}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{report?.pass_rate ?? 0}%</div>
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-none p-4">
          <div className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{t('analytics.attendanceTrend')}</div>
          <div className="h-64">
            {attendanceMerged.length === 0 ? (
              <EmptyState title={t('analytics.noData')} subtitle={t('analytics.noDataHint')} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceMerged}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={attendanceKey} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="rate" stroke="#0b4fd6" strokeWidth={2} />
                  {compareEnabled && (
                    <Line type="monotone" dataKey="compare_rate" stroke="#f97316" strokeWidth={2} strokeDasharray="4 4" />
                  )}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="border-none p-4">
          <div className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{t('analytics.gradeDistribution')}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0b4fd6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="border-none p-4">
        <div className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{t('analytics.periodSeries')}</div>
        <div className="h-64">
          {periodMerged.length === 0 ? (
            <EmptyState title={t('analytics.noData')} subtitle={t('analytics.noDataHint')} />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodMerged}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="avg" stroke="#0b4fd6" strokeWidth={2} />
                {compareEnabled && (
                  <Line type="monotone" dataKey="compare_avg" stroke="#f97316" strokeWidth={2} strokeDasharray="4 4" />
                )}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  )
}
