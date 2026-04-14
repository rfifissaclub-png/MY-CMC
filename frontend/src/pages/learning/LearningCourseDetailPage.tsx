import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Circle, Clock } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import type { CourseModule } from '../../types/api'

export function LearningCourseDetailPage() {
  const { id } = useParams()
  const courseId = Number(id)
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['learning', 'course', courseId],
    queryFn: () => learningApi.course(courseId),
    enabled: Number.isFinite(courseId),
  })

  const progressMutation = useMutation({
    mutationFn: (payload: { module_id?: number | null; progress_percent: number; status: 'not_started' | 'in_progress' | 'completed' }) =>
      learningApi.updateProgress({
        course_id: courseId,
        module_id: payload.module_id,
        progress_percent: payload.progress_percent,
        status: payload.status,
      }),
    onSuccess: () => {
      push(t('learning.course.progressSaved'))
      void queryClient.invalidateQueries({ queryKey: ['learning', 'profile'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  if (!Number.isFinite(courseId)) {
    return <p className="text-slate-500">{t('learning.course.invalid')}</p>
  }

  if (isLoading || !data) {
    return <LoadingSkeleton lines={6} type="card" />
  }

  const course = data.data
  const modules = course.modules ?? []

  const markModule = (moduleId: number, index: number) => {
    const total = modules.length || 1
    const pct = Math.min(100, Math.round(((index + 1) / total) * 100))
    progressMutation.mutate({
      module_id: moduleId,
      progress_percent: pct,
      status: index + 1 >= total ? 'completed' : 'in_progress',
    })
  }

  const markCourseDone = () => {
    progressMutation.mutate({ progress_percent: 100, status: 'completed' })
  }

  return (
    <div className="space-y-8">
      <Link to="/learning/courses" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {t('learning.course.back')}
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">{course.level}</Badge>
          <Badge variant="default">{course.type}</Badge>
          <span className="inline-flex items-center gap-1 text-sm text-slate-500">
            <Clock className="h-4 w-4" />
            {course.duration_minutes} min
          </span>
        </div>
        <h1 className="section-title">{course.title}</h1>
        {course.summary && <p className="section-subtitle">{course.summary}</p>}
      </header>

      {course.description && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{t('learning.course.about')}</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{course.description}</p>
        </Card>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">{t('learning.course.modules')}</h2>
        <div className="space-y-3">
          {modules.length === 0 ? (
            <p className="text-sm text-slate-500">{t('learning.course.noModules')}</p>
          ) : (
            modules.map((m: CourseModule, i: number) => (
              <Card key={m.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <div className="mt-0.5 text-slate-400">
                    <Circle className="h-5 w-5 sm:hidden" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {m.position}. {m.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {m.content_type} · {m.duration_minutes} min
                      {m.is_required ? ` · ${t('learning.course.required')}` : ''}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="secondary" disabled={progressMutation.isPending} onClick={() => markModule(m.id, i)}>
                  <CheckCircle2 className="mr-1 h-4 w-4" />
                  {t('learning.course.markDone')}
                </Button>
              </Card>
            ))
          )}
        </div>
        {modules.length > 0 && (
          <div className="mt-4">
            <Button onClick={markCourseDone} disabled={progressMutation.isPending}>
              {t('learning.course.completeAll')}
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
