import { useMemo } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutGrid,
  Settings,
  Ticket,
  TrendingUp,
  UploadCloud,
  UserMinus,
  Users,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { announcementsApi, dashboardApi } from '../lib/api'
import { getCollectionRows } from '../utils/apiCollection'
import { useAuth } from '../contexts/AuthContext'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { useI18n } from '../contexts/I18nContext'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/PageHeader'
import { features } from '../config/features'
import type { Announcement } from '../types/api'

type DashboardKind = 'admin' | 'direction' | 'chef-pole' | 'formateur' | 'stagiaire'

const METRIC_ICONS: Record<string, LucideIcon> = {
  users: Users,
  tickets_open: Ticket,
  attendance_absent: UserMinus,
  grades_pending: ClipboardList,
  tickets: Ticket,
}

function resolveDashboardKind(hasRole: (roles: string[]) => boolean): DashboardKind {
  if (hasRole(['Admin'])) return 'admin'
  if (hasRole(['Direction'])) return 'direction'
  if (hasRole(['Chef de pole'])) return 'chef-pole'
  if (hasRole(['Formateur'])) return 'formateur'
  if (hasRole(['Stagiaire'])) return 'stagiaire'
  return 'stagiaire'
}

type QuickLink = { to: string; labelKey: string; icon: LucideIcon; show: boolean }

function quickLinksFor(hasRole: (roles: string[]) => boolean): QuickLink[] {
  const staff = hasRole(['Admin', 'Direction', 'Chef de pole'])
  const isAdmin = hasRole(['Admin'])
  return [
    { to: '/announcements', labelKey: 'dashboard.quick.announcements', icon: Bell, show: true },
    { to: '/documents', labelKey: 'dashboard.quick.documents', icon: FileText, show: true },
    { to: '/tickets', labelKey: 'dashboard.quick.tickets', icon: Ticket, show: features.tickets },
    { to: '/users', labelKey: 'dashboard.quick.users', icon: Users, show: staff },
    { to: '/attendance', labelKey: 'dashboard.quick.attendance', icon: ClipboardList, show: true },
    { to: '/grades', labelKey: 'dashboard.quick.grades', icon: GraduationCap, show: true },
    { to: '/academic', labelKey: 'dashboard.quick.academic', icon: LayoutGrid, show: staff },
    { to: '/campus/resources', labelKey: 'dashboard.quick.campus', icon: Building2, show: true },
    { to: '/learning', labelKey: 'dashboard.quick.learning', icon: BookOpen, show: features.learning },
    { to: '/admin/reports', labelKey: 'dashboard.quick.reports', icon: TrendingUp, show: staff && features.analytics },
    { to: '/admin/import', labelKey: 'dashboard.quick.import', icon: UploadCloud, show: staff },
    { to: '/admin/settings', labelKey: 'nav.settings', icon: Settings, show: isAdmin },
  ]
}

function greetingTranslationKey(): 'dashboard.greeting.morning' | 'dashboard.greeting.afternoon' | 'dashboard.greeting.evening' {
  const h = new Date().getHours()
  if (h < 12) return 'dashboard.greeting.morning'
  if (h < 18) return 'dashboard.greeting.afternoon'
  return 'dashboard.greeting.evening'
}

export function DashboardPage() {
  const { user, hasRole } = useAuth()
  const { t } = useI18n()

  const kind = useMemo(() => resolveDashboardKind(hasRole), [hasRole])
  const quickLinks = useMemo(() => quickLinksFor(hasRole).filter((l) => l.show), [hasRole])
  const greetKey = greetingTranslationKey()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard', kind],
    queryFn: async () => {
      switch (kind) {
        case 'admin':
          return dashboardApi.admin()
        case 'direction':
          return dashboardApi.direction()
        case 'chef-pole':
          return dashboardApi.chefPole()
        case 'formateur':
          return dashboardApi.formateur()
        case 'stagiaire':
        default:
          return dashboardApi.stagiaire()
      }
    },
    retry: 0,
  })

  const { data: annData, isLoading: annLoading } = useQuery({
    queryKey: ['dashboard-recent-announcements'],
    queryFn: () => announcementsApi.list({ per_page: 5, page: 1, sort_by: 'publish_at', sort_dir: 'desc' }),
    staleTime: 60_000,
  })
  const recentAnnouncements = getCollectionRows<Announcement>(annData?.data)

  const metrics = data?.data ?? {}
  const metricEntries = Object.entries(metrics)

  return (
    <div className="space-y-10">
      <PageHeader
        kicker={t('nav.dashboard')}
        title={t('dashboard.title')}
        subtitle={
          <>
            <span className="block font-medium text-slate-800 dark:text-slate-100">
              {t(greetKey)}, {user?.name ?? '—'}
            </span>
            <span className="mt-1 block text-slate-600 dark:text-slate-400">{t('dashboard.scopeLine')}</span>
          </>
        }
      />

      <section>
        <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {t('dashboard.quickLinks')}
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {quickLinks.map(({ to, labelKey, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-primary/25 hover:bg-primary/[0.04] hover:text-primary-dark dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-100 dark:hover:border-sky-500/40 dark:hover:bg-slate-800 dark:hover:text-sky-100"
            >
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-primary/10 group-hover:text-primary-dark dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700 dark:group-hover:text-sky-200">
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 truncate">{t(labelKey)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            {t('dashboard.recentAnnouncements')}
          </h2>
          <Link
            to="/announcements"
            className="text-xs font-bold text-primary-dark underline-offset-4 transition hover:underline dark:text-sky-200"
          >
            {t('dashboard.viewAllAnnouncements')}
          </Link>
        </div>
        {annLoading ? (
          <LoadingSkeleton lines={3} />
        ) : recentAnnouncements.length === 0 ? (
          <Card className="border-slate-200/80 p-5 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
            {t('dashboard.noAnnouncements')}
          </Card>
        ) : (
          <ul className="space-y-2">
            {recentAnnouncements.map((row) => (
              <li key={row.id}>
                <Link
                  to={`/announcements/${row.id}`}
                  className="flex flex-col gap-0.5 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm shadow-sm transition hover:border-primary/25 hover:bg-primary/[0.04] dark:border-slate-700/80 dark:bg-slate-900/50 dark:hover:border-sky-500/40 dark:hover:bg-slate-800"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{row.title}</span>
                  {(row.publish_at || row.created_at) && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {(row.publish_at || row.created_at)?.slice(0, 10)}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {t('dashboard.subtitle')}
        </h2>
        {isLoading ? (
          <LoadingSkeleton lines={3} />
        ) : isError ? (
          <Card className="border-amber-200/80 bg-amber-50/50 p-5 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100">
            {t('dashboard.loadError')}
          </Card>
        ) : metricEntries.length === 0 ? (
          <Card className="border-slate-200/80 p-6 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
            {t('dashboard.subtitle')}
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metricEntries.map(([key, value]) => {
              const Icon = METRIC_ICONS[key] ?? BarChart3
              const label = t(`dashboard.metric.${key}`)
              return (
                <div key={key} className="stat-tile flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-700 dark:text-slate-400">{label}</p>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 dark:bg-primary/20 dark:text-primary-light">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </span>
                  </div>
                  <p className="text-3xl font-bold tabular-nums tracking-tight text-primary-dark dark:text-sky-100">{value as number}</p>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
