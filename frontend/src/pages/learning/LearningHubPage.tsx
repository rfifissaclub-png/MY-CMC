import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Route as RouteIcon,
  ClipboardCheck,
  UserCircle,
  Sparkles,
  GraduationCap,
  Clock,
  TrendingUp,
} from 'lucide-react'
import { learningApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useI18n } from '../../contexts/I18nContext'
import type { LearningCourse } from '../../types/api'

const cardMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
}

export function LearningHubPage() {
  const { t } = useI18n()
  const { data: rec, isLoading: loadingRec } = useQuery({
    queryKey: ['learning', 'recommendations'],
    queryFn: () => learningApi.recommendations(),
  })
  const { data: profile, isLoading: loadingProf } = useQuery({
    queryKey: ['learning', 'profile'],
    queryFn: () => learningApi.profile(),
  })

  const tiles = [
    { to: '/learning/courses', icon: BookOpen, key: 'learning.nav.courses', desc: 'learning.nav.coursesHint', color: 'from-sky-500 to-primary' },
    { to: '/learning/paths', icon: RouteIcon, key: 'learning.nav.paths', desc: 'learning.nav.pathsHint', color: 'from-violet-500 to-fuchsia-600' },
    { to: '/learning/assessments', icon: ClipboardCheck, key: 'learning.nav.assessments', desc: 'learning.nav.assessmentsHint', color: 'from-emerald-500 to-teal-600' },
    { to: '/learning/profile', icon: UserCircle, key: 'learning.nav.profile', desc: 'learning.nav.profileHint', color: 'from-amber-500 to-orange-600' },
    { to: '/learning/assistant', icon: Sparkles, key: 'learning.nav.assistant', desc: 'learning.nav.assistantHint', color: 'from-indigo-500 to-sky-600' },
  ]

  const summary = profile?.data?.summary
  const resume = profile?.data?.resume

  return (
    <div className="space-y-10">
      <header className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-primary p-8 text-white shadow-2xl dark:border-slate-700/60">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-primary/30 blur-2xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-200/90">
              <GraduationCap className="h-4 w-4" aria-hidden />
              {t('learning.hub.brandKicker')}
            </p>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{t('learning.hub.title')}</h1>
            <p className="max-w-xl text-sm text-slate-200/90">{t('learning.hub.subtitle')}</p>
          </div>
          {!loadingProf && summary && (
            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-sky-100/80">{t('learning.hub.inProgress')}</p>
                <p className="text-2xl font-bold">{summary.in_progress_courses}</p>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-wider text-sky-100/80">{t('learning.hub.completed')}</p>
                <p className="text-2xl font-bold">{summary.completed_courses}</p>
              </div>
            </div>
          )}
        </div>
      </header>

      {resume?.course && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-sky-500/5 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">{t('learning.hub.resume')}</p>
              <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{resume.course.title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {Math.round(Number(resume.progress_percent))}% · {resume.status}
              </p>
            </div>
            <Link
              to={`/learning/courses/${resume.course.id}`}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:opacity-95"
            >
              {t('learning.hub.continue')}
            </Link>
          </div>
        </Card>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{t('learning.hub.explore')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile, i) => (
            <motion.div key={tile.to} {...cardMotion} transition={{ delay: i * 0.05 }}>
              <Link to={tile.to} className="block h-full">
                <Card className="group h-full overflow-hidden border-slate-200/80 p-0 transition hover:border-primary/40 hover:shadow-xl dark:border-slate-700/80">
                  <div className={`bg-gradient-to-br ${tile.color} p-5 text-white`}>
                    <tile.icon className="h-8 w-8 opacity-90 transition group-hover:scale-105" />
                    <h3 className="mt-3 text-lg font-bold">{t(tile.key)}</h3>
                    <p className="mt-1 text-sm text-white/85">{t(tile.desc)}</p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('learning.hub.forYou')}</h2>
        </div>
        {loadingRec ? (
          <LoadingSkeleton lines={4} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {(rec?.data ?? []).slice(0, 4).map((c: LearningCourse) => (
              <Link key={c.id} to={`/learning/courses/${c.id}`}>
                <Card className="flex h-full flex-col gap-2 p-4 transition hover:border-primary/30 hover:shadow-md">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{c.title}</h3>
                    <Badge variant="default">{c.level}</Badge>
                  </div>
                  {c.summary && <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>}
                  <div className="mt-auto flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {c.duration_minutes} min
                    </span>
                    {c.rating_avg != null && (
                      <span>
                        ★ {Number(c.rating_avg).toFixed(1)} ({c.rating_count})
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
