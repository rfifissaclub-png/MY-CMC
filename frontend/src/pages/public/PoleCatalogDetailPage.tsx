import { Link, Navigate, useParams } from 'react-router-dom'
import { POLE_CATALOG, isPoleCatalogSlug, type PoleCatalogSlug } from '../../config/polesCatalog'
import { useI18n } from '../../contexts/I18nContext'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import { Button } from '../../components/ui/Button'

function sectionTitleClass() {
  return 'font-display text-sm font-bold uppercase tracking-[0.14em] text-primary-dark dark:text-sky-300'
}

export function PoleCatalogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useI18n()
  const valid = isPoleCatalogSlug(slug)
  const catalog = valid && slug ? POLE_CATALOG[slug as PoleCatalogSlug] : null
  const title = catalog ? t(`${catalog.i18nPrefix}.title`) : ''
  const base = valid && slug ? `public.poles.detail.${slug}` : ''

  useSeo({
    title: catalog ? `${title} | ${t('public.poles.detail.meta')}` : t('public.poles.title'),
    description: base ? t(`${base}.intro`) : t('public.poles.subtitle'),
  })

  if (!valid || !catalog || !slug) {
    return <Navigate to="/poles" replace />
  }

  const keywords = t(`${base}.keywords`)
    .split('|')
    .map((k) => k.trim())
    .filter(Boolean)

  return (
    <div className="space-y-10">
      <nav className="text-sm font-semibold text-slate-600 dark:text-slate-400">
        <Link to="/poles" className="transition hover:text-primary-dark dark:hover:text-sky-300">
          ← {t('public.poles.back')}
        </Link>
      </nav>

      <header className="overflow-hidden rounded-[1.75rem] border border-slate-200/70 shadow-[var(--shadow-card)] dark:border-slate-800/70">
        <div className="relative aspect-[16/10] w-full sm:aspect-[21/9] md:aspect-[24/9]">
          <img
            src={catalog.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">{brand.organisationName}</p>
            <h1 className="hero-display mt-2 text-white drop-shadow-sm">{title}</h1>
            <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed text-white/90">
              {t(`${catalog.i18nPrefix}.text`)}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8">
          <section className="surface-card p-6 md:p-8">
            <p className={sectionTitleClass()}>{t('public.poles.detail.section.context')}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(`${base}.intro`)}</p>
          </section>
          <section className="surface-card p-6 md:p-8">
            <p className={sectionTitleClass()}>{t('public.poles.detail.section.pedagogy')}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(`${base}.approach`)}</p>
          </section>
          <section className="surface-card p-6 md:p-8">
            <p className={sectionTitleClass()}>{t('public.poles.detail.section.careers')}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(`${base}.outcomes`)}</p>
          </section>
        </div>
        <aside className="space-y-6">
          <div className="surface-muted p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              {t('public.poles.detail.keywordsLabel')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {keywords.map((k) => (
                <span
                  key={k}
                  className="rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/programs">
              <Button className="w-full" variant="secondary">
                {t('public.programs')}
              </Button>
            </Link>
            <Link to="/admissions">
              <Button className="w-full">{t('public.admissions')}</Button>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
