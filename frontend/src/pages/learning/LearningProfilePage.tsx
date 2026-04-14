import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Target, Award, Medal, ArrowLeft } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'

export function LearningProfilePage() {
  const { t } = useI18n()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [minutes, setMinutes] = useState(120)
  const [coursesN, setCoursesN] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['learning', 'profile'],
    queryFn: () => learningApi.profile(),
  })

  useEffect(() => {
    if (data?.data?.goal) {
      setMinutes(data.data.goal.weekly_minutes)
      setCoursesN(data.data.goal.weekly_courses)
    }
  }, [data])

  const goalMutation = useMutation({
    mutationFn: () => learningApi.updateGoal({ weekly_minutes: minutes, weekly_courses: coursesN }),
    onSuccess: () => {
      push(t('learning.profile.goalSaved'))
      void queryClient.invalidateQueries({ queryKey: ['learning', 'profile'] })
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  if (isLoading || !data) {
    return <LoadingSkeleton lines={8} type="card" />
  }

  const p = data.data
  const latest = p.latest_assessment

  return (
    <div className="space-y-8">
      <Link to="/learning" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {t('learning.profile.backHub')}
      </Link>

      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <Target className="h-8 w-8 text-amber-500" />
          {t('learning.profile.title')}
        </h1>
        <p className="section-subtitle">{t('learning.profile.subtitle')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t('learning.profile.inProgress')}</p>
          <p className="mt-2 text-3xl font-bold text-primary">{p.summary.in_progress_courses}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t('learning.profile.completed')}</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{p.summary.completed_courses}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-slate-500">{t('learning.profile.total')}</p>
          <p className="mt-2 text-3xl font-bold text-slate-800 dark:text-white">{p.summary.total_courses}</p>
        </Card>
      </div>

      {latest && (
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Medal className="h-4 w-4 text-amber-500" />
            {t('learning.profile.lastAssessment')}
          </h2>
          <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
            {latest.score} / {latest.max_score}
            {latest.result?.percentage != null && (
              <span className="ml-2 text-sm font-normal text-slate-500">({latest.result.percentage}%)</span>
            )}
          </p>
        </Card>
      )}

      <Card className="space-y-4 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{t('learning.profile.weeklyGoal')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            type="number"
            label={t('learning.profile.minutesWeek')}
            min={30}
            max={6000}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
          <Input
            type="number"
            label={t('learning.profile.coursesWeek')}
            min={1}
            max={20}
            value={coursesN}
            onChange={(e) => setCoursesN(Number(e.target.value))}
          />
        </div>
        <Button onClick={() => goalMutation.mutate()} disabled={goalMutation.isPending}>
          {t('learning.profile.saveGoal')}
        </Button>
      </Card>

      {p.badges.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Award className="h-5 w-5 text-violet-500" />
            {t('learning.profile.badges')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {p.badges.map((b: { id: number; name: string }) => (
              <span key={b.id} className="rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-800 dark:bg-violet-900/40 dark:text-violet-200">
                {b.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
