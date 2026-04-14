import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, ChevronRight } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../contexts/I18nContext'
import type { SkillAssessmentItem } from '../../types/api'

export function LearningAssessmentsPage() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['learning', 'assessments', page],
    queryFn: () => learningApi.assessments({ page, per_page: 12 }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<SkillAssessmentItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <ClipboardList className="h-8 w-8 text-emerald-600" />
          {t('learning.assessments.title')}
        </h1>
        <p className="section-subtitle">{t('learning.assessments.subtitle')}</p>
      </header>

      {isLoading ? (
        <LoadingSkeleton lines={6} type="card" />
      ) : rows.length === 0 ? (
        <EmptyState title={t('learning.assessments.empty')} subtitle={t('learning.assessments.emptyHint')} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((a) => (
              <Link key={a.id} to={`/learning/assessments/${a.id}`}>
                <Card className="group flex h-full flex-col gap-3 p-5 transition hover:border-emerald-400/40 hover:shadow-lg">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-slate-900 dark:text-white">{a.title}</h2>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 group-hover:text-emerald-600" />
                  </div>
                  {a.description && <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>}
                  <div className="mt-auto flex items-center gap-2">
                    <Badge variant={a.is_active ? 'success' : 'default'}>{a.level}</Badge>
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
