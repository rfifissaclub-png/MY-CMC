import { useQuery } from '@tanstack/react-query'
import { useI18n } from '../../contexts/I18nContext'
import { Card } from '../../components/ui/Card'
import { publicApi } from '../../lib/api'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import type { ContentBlock } from '../../types/api'

export function AboutPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.about.title')} | ${brand.organisationName}`,
    description: t('public.about.subtitle'),
  })
  const { data } = useQuery({
    queryKey: ['public-content', 'about'],
    queryFn: () => publicApi.content({ key: 'about' }),
  })
  const block = (Array.isArray(data?.data) ? (data?.data?.[0] as ContentBlock) : null)

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="section-kicker">{t('public.about.kicker')}</p>
        <h1 className="section-title">{block?.title || t('public.about.title')}</h1>
        <p className="section-subtitle max-w-3xl">{block?.body || t('public.about.subtitle')}</p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('public.about.missionTitle')}</h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{t('public.about.missionText')}</p>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('public.about.visionTitle')}</h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{t('public.about.visionText')}</p>
        </Card>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {(block?.data?.points ?? [1, 2, 3]).map((item: any, idx: number) => (
          <Card key={idx} className="p-6">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t(`public.about.value${idx + 1}.label`)}</div>
            <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
              {typeof item === 'string' ? item : t(`public.about.value${idx + 1}.title`)}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t(`public.about.value${idx + 1}.text`)}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('public.about.infrastructureTitle')}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('public.about.infrastructureText')}</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>• {t('public.about.infrastructurePoint1')}</li>
            <li>• {t('public.about.infrastructurePoint2')}</li>
            <li>• {t('public.about.infrastructurePoint3')}</li>
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t('public.about.campusLifeTitle')}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('public.about.campusLifeText')}</p>
        </Card>
      </section>
    </div>
  )
}
