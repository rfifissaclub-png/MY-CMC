import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { useState, useMemo } from 'react'
import { learningApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import type { ApiSuccess, SkillQuestion, SkillResult } from '../../types/api'

export function LearningAssessmentTakePage() {
  const { id } = useParams()
  const assessmentId = Number(id)
  const { t } = useI18n()
  const { push } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['learning', 'assessment', assessmentId, 'take'],
    queryFn: () => learningApi.assessment(assessmentId, true),
    enabled: Number.isFinite(assessmentId),
  })

  const questions = useMemo(() => {
    const qs = data?.data?.questions ?? []
    return [...qs].sort((a, b) => a.position - b.position)
  }, [data])

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload = questions.map((q: SkillQuestion) => ({
        question_id: q.id,
        answer: answers[q.id] ?? null,
      }))
      return learningApi.submitAssessment(assessmentId, payload)
    },
    onSuccess: (apiRes: ApiSuccess<SkillResult>) => {
      push(t('learning.assessments.submitted'))
      void queryClient.invalidateQueries({ queryKey: ['learning', 'profile'] })
      const inner = apiRes.data
      const pct = inner?.result?.percentage
      if (pct != null) {
        push(`${t('learning.assessments.score')}: ${pct}%`, 'info')
      }
      navigate('/learning/assessments')
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  if (!Number.isFinite(assessmentId)) {
    return <p className="text-slate-500">{t('learning.assessments.invalid')}</p>
  }

  if (isLoading || !data) {
    return <LoadingSkeleton lines={8} type="card" />
  }

  const assessment = data.data

  const setSingle = (qid: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: value }))
  }

  const allAnswered = questions.every((q) => {
    const a = answers[q.id]
    if (q.type === 'multi') return Array.isArray(a) && a.length > 0
    return typeof a === 'string' && a.length > 0
  })

  return (
    <div className="space-y-8">
      <Link to="/learning/assessments" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {t('learning.assessments.back')}
      </Link>

      <header className="space-y-2">
        <h1 className="section-title">{assessment.title}</h1>
        {assessment.description && <p className="section-subtitle">{assessment.description}</p>}
      </header>

      <div className="space-y-6">
        {questions.map((q, idx) => (
          <Card key={q.id} className="p-5">
            <p className="text-sm font-semibold text-slate-500">
              {t('learning.assessments.question')} {idx + 1}
            </p>
            <p className="mt-2 text-base font-medium text-slate-900 dark:text-white">{q.question}</p>
            <div className="mt-4 space-y-2">
              {(q.options ?? []).map((opt: string) => (
                <label
                  key={opt}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200/80 px-3 py-2 transition hover:border-primary/40 dark:border-slate-700"
                >
                  <input
                    type={q.type === 'multi' ? 'checkbox' : 'radio'}
                    name={`q-${q.id}`}
                    value={opt}
                    checked={
                      q.type === 'multi'
                        ? Array.isArray(answers[q.id]) && (answers[q.id] as string[]).includes(opt)
                        : answers[q.id] === opt
                    }
                    onChange={() => {
                      if (q.type === 'multi') {
                        const cur = (Array.isArray(answers[q.id]) ? answers[q.id] : []) as string[]
                        const next = cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt]
                        setAnswers((prev) => ({ ...prev, [q.id]: next }))
                      } else {
                        setSingle(q.id, opt)
                      }
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">{opt}</span>
                </label>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => submitMutation.mutate()} disabled={!allAnswered || submitMutation.isPending}>
          <Send className="mr-2 h-4 w-4" />
          {t('learning.assessments.submit')}
        </Button>
      </div>
    </div>
  )
}
