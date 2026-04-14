import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'

const faqs = [
  { qKey: 'public.faq.q1', aKey: 'public.faq.a1' },
  { qKey: 'public.faq.q2', aKey: 'public.faq.a2' },
  { qKey: 'public.faq.q3', aKey: 'public.faq.a3' },
  { qKey: 'public.faq.q4', aKey: 'public.faq.a4' },
]

export function FaqPage() {
  const { t } = useI18n()

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="section-title">{t('public.faq.title')}</h1>
        <p className="section-subtitle">{t('public.faq.subtitle')}</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {faqs.map((faq) => (
          <Card key={faq.qKey} className="p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t(faq.qKey)}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t(faq.aKey)}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
