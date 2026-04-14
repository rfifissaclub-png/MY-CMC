import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Building2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'
import { publicApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import { POLE_CATALOG, POLE_CATALOG_SLUGS, type PoleCatalogSlug } from '../../config/polesCatalog'

type Filiere = {
  id: number
  name: string
  code: string
  level?: string | null
  description?: string | null
}

type Pole = {
  id: number
  name: string
  code: string
  description?: string | null
  filieres: Filiere[]
}

export function PolesPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.poles.title')} | ${brand.organisationName}`,
    description: t('public.poles.hero.subtitle'),
  })
  const { data, isLoading } = useQuery({
    queryKey: ['public-poles'],
    queryFn: () => publicApi.poles(),
  })

  const apiPoles = ((data?.data as Pole[]) || []).filter(Boolean)

  return (
    <div className="space-y-14 md:space-y-16">
      <header className="relative overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-gradient-to-br from-slate-900 via-slate-900 to-primary-dark p-8 text-white shadow-[var(--shadow-elevated)] md:p-12">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-primary/30 blur-3xl"
          aria-hidden
        />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/70">
            <Building2 className="h-4 w-4 opacity-90" aria-hidden />
            {brand.organisationName}
          </p>
          <h1 className="hero-display mt-4 text-white">{t('public.poles.hero.title')}</h1>
          <p className="mt-4 text-base font-medium leading-relaxed text-white/85">{t('public.poles.hero.subtitle')}</p>
        </div>
      </header>

      <section>
        <div className="mb-8 max-w-3xl">
          <h2 className="section-title text-slate-900 dark:text-white">{t('public.poles.section.catalog')}</h2>
          <p className="section-subtitle mt-2">{t('public.poles.section.catalogHint')}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {POLE_CATALOG_SLUGS.map((slug) => {
            const cfg = POLE_CATALOG[slug as PoleCatalogSlug]
            const title = t(`${cfg.i18nPrefix}.title`)
            const text = t(`${cfg.i18nPrefix}.text`)
            return (
              <Link key={slug} to={`/poles/${slug}`} className="group block">
                <Card className="h-full overflow-hidden transition-shadow duration-200 hover:shadow-[var(--shadow-elevated)]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={cfg.image}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="font-display text-lg font-bold text-white drop-shadow-sm">{title}</h3>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 p-5">
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-dark dark:text-sky-200">
                      {t('public.poles.cardCta')}
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      {isLoading ? (
        <LoadingSkeleton lines={4} type="card" />
      ) : apiPoles.length > 0 ? (
        <section>
          <div className="mb-8 max-w-3xl">
            <h2 className="section-title text-slate-900 dark:text-white">{t('public.poles.section.local')}</h2>
            <p className="section-subtitle mt-2">{t('public.poles.section.localHint')}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {apiPoles.map((pole) => (
              <Card key={pole.id} className="flex flex-col p-6">
                <div className="flex flex-1 flex-col gap-2">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{pole.name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary-dark dark:text-sky-300">{pole.code}</p>
                  {pole.description && (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{pole.description}</p>
                  )}
                  {pole.filieres?.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                      {pole.filieres.slice(0, 4).map((f) => (
                        <li key={f.id}>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{f.name}</span>
                          {f.level ? <span className="text-slate-500"> — {f.level}</span> : null}
                        </li>
                      ))}
                      {pole.filieres.length > 4 && (
                        <li className="text-xs text-slate-500">
                          +{pole.filieres.length - 4} {t('public.poles.moreFilieres')}
                        </li>
                      )}
                    </ul>
                  )}
                </div>
                <Link
                  to={`/poles/ref/${encodeURIComponent(pole.code)}`}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-dark dark:text-sky-200"
                >
                  {t('public.poles.refCta')}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
