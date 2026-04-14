import { useI18n } from '../../contexts/I18nContext'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { brand } from '../../config/brand'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '../../lib/api'
import { useSeo } from '../../hooks/useSeo'
import type { ContentBlock } from '../../types/api'

export function AdmissionsPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.admissions.title')} | ${brand.organisationName}`,
    description: t('public.admissions.subtitle'),
  })
  const { data } = useQuery({
    queryKey: ['public-content', 'admissions'],
    queryFn: () => publicApi.content({ key: 'admissions' }),
  })
  const block = (Array.isArray(data?.data) ? (data?.data?.[0] as ContentBlock) : null)

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="section-kicker">{t('public.admissions.kicker')}</p>
        <h1 className="section-title">{block?.title || t('public.admissions.title')}</h1>
        <p className="section-subtitle max-w-3xl">{block?.body || t('public.admissions.subtitle')}</p>
      </header>

      <section className="glass-panel p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('public.admissions.mywayTitle')}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('public.admissions.mywayHint')}</p>
          </div>
          <a href={brand.mywayUrl} target="_blank" rel="noreferrer">
            <Button>{t('public.admissions.mywayCta')}</Button>
          </a>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {(block?.data?.steps ?? [1, 2, 3]).map((step: any, idx: number) => (
          <Card key={idx} className="p-6">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(`public.admissions.step${idx + 1}.label`)}</div>
            <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
              {typeof step === 'string' ? step : t(`public.admissions.step${idx + 1}.title`)}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t(`public.admissions.step${idx + 1}.text`)}</p>
          </Card>
        ))}
      </section>

      <section className="surface-card p-6 text-sm text-slate-600 dark:text-slate-300">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{t('public.admissions.faqTitle')}</h3>
        <ul className="mt-3 space-y-2">
          <li>• {t('public.admissions.faq1')}</li>
          <li>• {t('public.admissions.faq2')}</li>
          <li>• {t('public.admissions.faq3')}</li>
        </ul>
      </section>
    </div>
  )
}
