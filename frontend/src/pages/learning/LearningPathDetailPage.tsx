import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useI18n } from '../../contexts/I18nContext'
import type { LearningCourse } from '../../types/api'

export function LearningPathDetailPage() {
  const { id } = useParams()
  const pathId = Number(id)
  const { t } = useI18n()

  const { data, isLoading } = useQuery({
    queryKey: ['learning', 'path', pathId],
    queryFn: () => learningApi.path(pathId),
    enabled: Number.isFinite(pathId),
  })

  if (!Number.isFinite(pathId)) {
    return <p className="text-slate-500">{t('learning.paths.invalid')}</p>
  }

  if (isLoading || !data) {
    return <LoadingSkeleton lines={6} type="card" />
  }

  const path = data.data
  const courses = path.courses ?? []

  return (
    <div className="space-y-8">
      <Link to="/learning/paths" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {t('learning.paths.back')}
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">{path.level}</Badge>
        </div>
        <h1 className="section-title">{path.title}</h1>
        {path.description && <p className="section-subtitle whitespace-pre-wrap">{path.description}</p>}
      </header>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <BookOpen className="h-5 w-5 text-primary" />
          {t('learning.paths.sequence')}
        </h2>
        <ol className="space-y-3">
          {courses.map((c: LearningCourse, i: number) => (
            <li key={c.id}>
              <Link to={`/learning/courses/${c.id}`}>
                <Card className="flex items-center gap-4 p-4 transition hover:border-primary/30">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{c.title}</p>
                    {c.summary && <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>}
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
