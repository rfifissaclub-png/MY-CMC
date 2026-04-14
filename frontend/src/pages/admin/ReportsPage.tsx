import { useEffect, useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { reportsApi, academicApi } from '../../lib/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Download, TrendingUp } from 'lucide-react'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import { getCollectionRows } from '../../utils/apiCollection'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'

type ReportType = 'global' | 'filiere' | 'groupe' | 'pole' | 'year'

const REPORT_TYPES: ReportType[] = ['global', 'filiere', 'groupe', 'pole', 'year']

function reportTypeKey(type: ReportType): string {
  const map: Record<ReportType, string> = {
    global: 'analytics.scopes.global',
    filiere: 'analytics.scopes.filiere',
    groupe: 'analytics.scopes.groupe',
    pole: 'analytics.scopes.pole',
    year: 'analytics.scopes.year',
  }
  return map[type]
}

export function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('global')
  const [scopeId, setScopeId] = useState<number | undefined>(undefined)
  const [period, setPeriod] = useState<'monthly' | 'semester'>('monthly')
  const { push } = useToast()
  const { t } = useI18n()

  const { data, isLoading } = useQuery({
    queryKey: ['reports', reportType, scopeId, period],
    queryFn: () => reportsApi.dashboard(reportType, scopeId, period),
  })

  const exportMutation = useMutation({
    mutationFn: (format: 'pdf' | 'excel') => reportsApi.export(format, reportType, scopeId, period),
    onSuccess: (response) => {
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
      push(t('analytics.exportStarted'), 'success')
    },
    onError: () => push(t('analytics.exportFailed'), 'error'),
  })

  const filiereExportMutation = useMutation({
    mutationFn: (format: 'pdf' | 'excel') => reportsApi.exportFiliereDetail(format, scopeId as number),
    onSuccess: (response) => {
      window.open(response.data.url, '_blank', 'noopener,noreferrer')
      push(t('analytics.exportStarted'), 'success')
    },
    onError: () => push(t('analytics.exportFailed'), 'error'),
  })

  const { data: filieresData } = useQuery({
    queryKey: ['reports-filiere-options'],
    queryFn: () => academicApi.filieres(),
    enabled: reportType === 'filiere',
  })

  const { data: groupesData } = useQuery({
    queryKey: ['reports-group-options', scopeId],
    queryFn: () => academicApi.groupes(),
    enabled: reportType === 'groupe',
  })

  const { data: polesData } = useQuery({
    queryKey: ['reports-pole-options'],
    queryFn: () => academicApi.poles(),
    enabled: reportType === 'pole',
  })

  const { data: yearsData } = useQuery({
    queryKey: ['reports-year-options'],
    queryFn: () => academicApi.academicYears(),
    enabled: reportType === 'year',
  })

  useEffect(() => {
    if (reportType === 'global') {
      setScopeId(undefined)
    }
  }, [reportType])

  const filiereOptions = getCollectionRows<{ id: number; name: string }>(filieresData?.data as any)
  const groupOptions = getCollectionRows<{ id: number; name: string }>(groupesData?.data as any)
  const poleOptionsList = getCollectionRows<{ id: number; name: string }>(polesData?.data as any)
  const yearOptionsList = getCollectionRows<{ id: number; label: string }>(yearsData?.data as any)

  const report = data?.data as any

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" aria-hidden />
            {t('reports.title')}
          </h1>
          <p className="section-subtitle">{t('reports.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => exportMutation.mutate('pdf')}
            loading={exportMutation.isPending}
          >
            <Download className="h-4 w-4" aria-hidden />
            {t('analytics.exportPdf')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => exportMutation.mutate('excel')}
            loading={exportMutation.isPending}
          >
            <Download className="h-4 w-4" aria-hidden />
            {t('analytics.exportExcel')}
          </Button>
          {reportType === 'filiere' && scopeId && (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => filiereExportMutation.mutate('pdf')}
                loading={filiereExportMutation.isPending}
              >
                <Download className="h-4 w-4" aria-hidden />
                {t('analytics.exportFilierePdf')}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => filiereExportMutation.mutate('excel')}
                loading={filiereExportMutation.isPending}
              >
                <Download className="h-4 w-4" aria-hidden />
                {t('analytics.exportFiliereExcel')}
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-2">
          {REPORT_TYPES.map((type) => (
            <Button
              key={type}
              variant={reportType === type ? 'primary' : 'secondary'}
              onClick={() => setReportType(type)}
              size="sm"
            >
              {t(reportTypeKey(type))}
            </Button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['monthly', 'semester'] as const).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'primary' : 'secondary'}
              onClick={() => setPeriod(p)}
              size="sm"
            >
              {t(p === 'monthly' ? 'analytics.periods.monthly' : 'analytics.periods.semester')}
            </Button>
          ))}
        </div>
        {(reportType === 'filiere' || reportType === 'groupe') && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <select
              className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
              value={scopeId ?? ''}
              onChange={(e) => setScopeId(e.target.value ? Number(e.target.value) : undefined)}
              aria-label={t('analytics.scopeId')}
            >
              <option value="">{t('analytics.scopePlaceholder')}</option>
              {(reportType === 'filiere' ? filiereOptions : groupOptions).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {reportType === 'pole' && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <select
              className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
              value={scopeId ?? ''}
              onChange={(e) => setScopeId(e.target.value ? Number(e.target.value) : undefined)}
              aria-label={t('analytics.scopeId')}
            >
              <option value="">{t('analytics.scopePlaceholder')}</option>
              {poleOptionsList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {reportType === 'year' && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <select
              className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
              value={scopeId ?? ''}
              onChange={(e) => setScopeId(e.target.value ? Number(e.target.value) : undefined)}
              aria-label={t('analytics.scopeId')}
            >
              <option value="">{t('analytics.scopePlaceholder')}</option>
              {yearOptionsList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </Card>

      {isLoading ? (
        <Card className="p-6">
          <LoadingSkeleton lines={4} type="card" />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('analytics.totalStudents')}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {report?.total_students ?? 0}
              </p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('analytics.attendanceRate')}</p>
              <p className="mt-2 text-3xl font-bold text-green-600">{report?.attendance_rate ?? 0}%</p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('analytics.averageGrade')}</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">{report?.average_grade ?? 0}</p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('analytics.passRate')}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {report?.pass_rate ?? 0}%
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{t('analytics.attendanceTrend')}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={report?.attendance_data ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={period === 'semester' ? 'label' : 'month'} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="rate" name={t('analytics.attendanceRate')} stroke="#0b4fd6" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{t('analytics.gradeDistribution')}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={report?.grade_data ?? []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name={t('grades.score')} fill="#0b4fd6" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card>
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{t('analytics.periodSeries')}</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={report?.period_series ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="avg" name={t('analytics.averageGrade')} stroke="#111827" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}
    </div>
  )
}
