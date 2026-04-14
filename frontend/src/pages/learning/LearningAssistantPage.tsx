import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react'
import { learningApi } from '../../lib/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../contexts/I18nContext'
import type { ApiSuccess, LearningCourse } from '../../types/api'

export function LearningAssistantPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const [question, setQuestion] = useState('')
  const [message, setMessage] = useState('')
  const [suggestions, setSuggestions] = useState<LearningCourse[]>([])

  const askMutation = useMutation({
    mutationFn: () => learningApi.assistant(question.trim()),
    onSuccess: (res: ApiSuccess<{ message: string; suggestions: unknown }>) => {
      setMessage(res.data.message)
      const sug = res.data.suggestions
      let list: LearningCourse[] = []
      if (Array.isArray(sug)) {
        list = sug as LearningCourse[]
      } else if (sug && typeof sug === 'object' && 'data' in sug && Array.isArray((sug as { data: unknown }).data)) {
        list = (sug as { data: LearningCourse[] }).data
      }
      setSuggestions(list)
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  return (
    <div className="space-y-8">
      <Link to="/learning" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" />
        {t('learning.assistant.back')}
      </Link>

      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-indigo-500" />
          {t('learning.assistant.title')}
        </h1>
        <p className="section-subtitle">{t('learning.assistant.subtitle')}</p>
      </header>

      <Card className="space-y-4 border-indigo-200/60 bg-gradient-to-br from-indigo-50/80 to-white p-5 dark:border-indigo-800/40 dark:from-indigo-950/40 dark:to-slate-900">
        <Textarea
          rows={4}
          placeholder={t('learning.assistant.placeholder')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full"
        />
        <Button
          onClick={() => {
            if (!question.trim()) {
              push(t('learning.assistant.needQuestion'), 'warning')
              return
            }
            askMutation.mutate()
          }}
          disabled={askMutation.isPending}
        >
          {askMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('learning.assistant.thinking')}
            </>
          ) : (
            t('learning.assistant.ask')
          )}
        </Button>
      </Card>

      {message && (
        <Card className="p-5">
          <p className="text-sm font-semibold text-slate-500">{t('learning.assistant.answer')}</p>
          <p className="mt-2 text-slate-800 dark:text-slate-100">{message}</p>
        </Card>
      )}

      {suggestions.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{t('learning.assistant.suggestions')}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {suggestions.map((c) => (
              <Link key={c.id} to={`/learning/courses/${c.id}`}>
                <Card className="p-4 transition hover:border-primary/30">
                  <p className="font-medium text-slate-900 dark:text-white">{c.title}</p>
                  {c.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
