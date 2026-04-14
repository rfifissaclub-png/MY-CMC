import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Clock, ChevronRight } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../contexts/I18nContext'
import type { LearningCourse } from '../../types/api'

export function LearningCoursesPage() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['learning', 'courses', page, debounced],
    queryFn: () =>
      debounced.trim()
        ? learningApi.searchCourses(debounced.trim(), { page, per_page: 12 })
        : learningApi.courses({ page, per_page: 12, sort_by: 'published_at', sort_dir: 'desc' }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<LearningCourse>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  const runSearch = () => {
    setDebounced(q)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title">{t('learning.courses.title')}</h1>
        <p className="section-subtitle">{t('learning.courses.subtitle')}</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            placeholder={t('learning.courses.searchPlaceholder')}
            className="pl-10"
          />
        </div>
        <Button onClick={runSearch} className="shrink-0">
          {t('learning.courses.search')}
        </Button>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={8} type="card" />
      ) : rows.length === 0 ? (
        <EmptyState title={t('learning.courses.empty')} subtitle={t('learning.courses.emptyHint')} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((c) => (
              <Link key={c.id} to={`/learning/courses/${c.id}`}>
                <Card className="group h-full p-5 transition hover:border-primary/35 hover:shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-slate-900 dark:text-white">{c.title}</h2>
                      {c.summary && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant="default">{c.level}</Badge>
                        <Badge variant="default">{c.type}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {c.duration_minutes} min
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary-dark dark:group-hover:text-sky-300" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <Button variant="secondary" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)}>
                {t('common.prev')}
              </Button>
              <span className="flex items-center px-3 text-sm text-slate-600 dark:text-slate-300">
                {page} / {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= meta.totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('common.next')}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
