import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Route, Clock, ChevronRight } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../contexts/I18nContext'
import type { LearningPathItem } from '../../types/api'

export function LearningPathsPage() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['learning', 'paths', page],
    queryFn: () => learningApi.paths({ page, per_page: 12 }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<LearningPathItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <Route className="h-8 w-8 text-primary" />
          {t('learning.paths.title')}
        </h1>
        <p className="section-subtitle">{t('learning.paths.subtitle')}</p>
      </header>

      {isLoading ? (
        <LoadingSkeleton lines={6} type="card" />
      ) : rows.length === 0 ? (
        <EmptyState title={t('learning.paths.empty')} subtitle={t('learning.paths.emptyHint')} />
      ) : (
        <>
          <div className="grid gap-4">
            {rows.map((path) => (
              <Link key={path.id} to={`/learning/paths/${path.id}`}>
                <Card className="group p-5 transition hover:border-violet-400/40 hover:shadow-lg">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{path.title}</h2>
                      {path.summary && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{path.summary}</p>}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant="default">{path.level}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {path.duration_minutes} min
                        </span>
                        {path.courses && (
                          <span className="text-xs text-slate-500">
                            {path.courses.length} {t('learning.paths.courses')}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 group-hover:text-violet-500" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button variant="secondary" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)}>
                {t('common.prev')}
              </Button>
              <span className="flex items-center px-3 text-sm text-slate-600">
                {page} / {meta.totalPages}
              </span>
              <Button variant="secondary" disabled={page >= meta.totalPages || isFetching} onClick={() => setPage((p) => p + 1)}>
                {t('common.next')}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
