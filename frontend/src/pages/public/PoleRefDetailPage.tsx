import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useI18n } from '../../contexts/I18nContext'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import { publicApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { Card } from '../../components/ui/Card'

type Filiere = {
  id: number
  name: string
  code: string
  level?: string | null
  description?: string | null
}

type PoleRef = {
  id: number
  name: string
  code: string
  description?: string | null
  filieres: Filiere[]
}

const DEFAULT_HERO = '/images/poles/gestion.jpg'

export function PoleRefDetailPage() {
  const { identifier } = useParams<{ identifier: string }>()
  const { t } = useI18n()
  const raw = identifier ? decodeURIComponent(identifier) : ''

  const { data: res, isLoading, isError } = useQuery({
    queryKey: ['public-pole', raw],
    queryFn: () => publicApi.pole(raw),
    enabled: !!raw,
    retry: 0,
  })

  const pole = res?.data as PoleRef | undefined

  useSeo({
    title: pole ? `${pole.name} | ${t('public.poles.detail.meta')}` : t('public.poles.title'),
    description: pole?.description ?? t('public.poles.ref.lead'),
  })

  if (!raw) {
    return (
      <div className="text-center text-sm text-slate-600 dark:text-slate-400">
        <Link to="/poles" className="font-semibold text-primary-dark dark:text-sky-300">
          {t('public.poles.back')}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <nav className="text-sm font-semibold text-slate-600 dark:text-slate-400">
        <Link to="/poles" className="transition hover:text-primary-dark dark:hover:text-sky-300">
          ← {t('public.poles.back')}
        </Link>
      </nav>

      {isLoading ? (
        <LoadingSkeleton lines={5} type="card" />
      ) : isError || !pole ? (
        <Card className="p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          {t('public.poles.empty')}
          <div className="mt-4">
            <Link to="/poles" className="font-semibold text-primary-dark dark:text-sky-300">
              {t('public.poles.back')}
            </Link>
          </div>
        </Card>
      ) : (
        <>
          <header className="overflow-hidden rounded-[1.75rem] border border-slate-200/70 shadow-[var(--shadow-card)] dark:border-slate-800/70">
            <div className="relative aspect-[16/10] w-full sm:aspect-[21/9] md:aspect-[24/9]">
              <img src={DEFAULT_HERO} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-900/25" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">{brand.organisationName}</p>
                <h1 className="hero-display mt-2 text-white drop-shadow-sm">{pole.name}</h1>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/75">{pole.code}</p>
                {pole.description && (
                  <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-white/90">{pole.description}</p>
                )}
              </div>
            </div>
          </header>

          <section className="surface-card p-6 md:p-8">
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-primary-dark dark:text-sky-300">
              {t('public.poles.ref.section.filieres')}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('public.poles.ref.lead')}</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {pole.filieres?.length ? (
                pole.filieres.map((f) => (
                  <div key={f.id} className="surface-muted rounded-2xl p-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{f.name}</div>
                    <div className="text-xs font-medium text-slate-500">{f.code}</div>
                    {f.level && <div className="mt-1 text-xs text-slate-500">{f.level}</div>}
                    {f.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">{t('public.poles.empty')}</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
