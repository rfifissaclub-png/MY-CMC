import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, GraduationCap, Briefcase, HeartHandshake, ShieldCheck } from 'lucide-react'
import { POLE_CATALOG, type PoleCatalogSlug } from '../../config/polesCatalog'
import { brand } from '../../config/brand'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'
import { publicApi } from '../../lib/api'
import { getCollectionRows } from '../../utils/apiCollection'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { MediaImage } from '../../components/MediaImage'
import { useSeo } from '../../hooks/useSeo'

export function HomePage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.home')} | ${brand.shortName}`,
    description: t('public.hero.subtitle'),
  })
  const { data } = useQuery({
    queryKey: ['public-media-hero'],
    queryFn: () => publicApi.media({ album: 'homepage', per_page: 1 }),
  })

  const { data: newsData, isLoading: newsLoading } = useQuery({
    queryKey: ['public-news-home'],
    queryFn: () => publicApi.news({ per_page: 3, page: 1 }),
  })

  const hero = getCollectionRows<any>(data?.data)?.[0]
  const homeNews = getCollectionRows<any>(newsData?.data)

  const highlights = [
    {
      icon: GraduationCap,
      title: t('public.highlights.training'),
      text: t('public.highlights.trainingHint'),
    },
    {
      icon: Briefcase,
      title: t('public.highlights.employability'),
      text: t('public.highlights.employabilityHint'),
    },
    {
      icon: HeartHandshake,
      title: t('public.highlights.mentoring'),
      text: t('public.highlights.mentoringHint'),
    },
  ]

  const stats = [
    { label: t('public.stats.chip1Label'), value: t('public.stats.chip1Value') },
    { label: t('public.stats.chip2Label'), value: t('public.stats.chip2Value') },
    { label: t('public.stats.chip3Label'), value: t('public.stats.chip3Value') },
    { label: t('public.stats.chip4Label'), value: t('public.stats.chip4Value') },
  ]

  const polesSpotlight: PoleCatalogSlug[] = ['industrie', 'digital', 'gestion']

  return (
    <div className="space-y-12 md:space-y-16">
      <section className="public-hero-shell relative grid min-w-0 gap-10 overflow-hidden rounded-[1.75rem] p-8 md:grid-cols-[1.12fr_0.88fr] md:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ background: 'var(--public-hero-glow)' }}
          aria-hidden
        />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/15" aria-hidden />
        <div className="min-w-0">
          <p className="section-kicker">{t('public.hero.kicker')}</p>
          <h1 className="hero-display mt-3 text-balance">{t('public.hero.title')}</h1>
          <p className="mt-4 max-w-xl text-[0.9375rem] font-medium leading-relaxed text-[var(--color-text-secondary)]">
            {t('public.hero.subtitle')}
          </p>
          <div className="institutional-strip mt-6 w-fit max-w-full">
            <span>{t('public.trust.ofppt')}</span>
            <span className="text-[var(--color-text-subtle)] opacity-70" aria-hidden>
              ·
            </span>
            <span>{t('public.trust.network')}</span>
            <span className="text-[var(--color-text-subtle)] opacity-70" aria-hidden>
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary dark:text-sky-300" aria-hidden />
              {t('public.trust.secure')}
            </span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" className="inline-flex">
              <Button size="lg" className="shadow-lg shadow-primary/30 dark:shadow-sky-500/20">
                {t('public.hero.cta')}
              </Button>
            </Link>
            <Link to="/programs" className="inline-flex">
              <Button variant="secondary" size="lg">
                {t('public.hero.programs')}
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {stats.map((stat) => (
              <div key={stat.label} className="chip">
                <span className="text-sm font-bold text-[var(--color-navy-950)] dark:text-[var(--color-text)]">{stat.value}</span>
                <span className="text-[11px] font-semibold text-[var(--color-text-muted)]">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="public-hero-aside relative flex min-w-0 flex-col rounded-2xl p-6 md:p-8">
          <div className="mb-5 aspect-[16/10] w-full overflow-hidden rounded-xl ring-1 ring-[var(--color-border)]">
            <MediaImage
              media={hero}
              alt={hero?.title || brand.organisationName}
              className="h-full w-full object-cover"
              placeholderSrc={brand.defaultHeroImagePath}
              fallback={
                <div className="flex h-full min-h-[10rem] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-50 px-4 text-center dark:from-slate-800 dark:to-slate-900/90">
                  <span className="text-xs font-bold uppercase tracking-widest text-primary-dark dark:text-sky-200">{brand.shortName}</span>
                  <span className="text-[11px] font-medium text-[var(--color-text-muted)]">{t('public.media.empty')}</span>
                </div>
              }
            />
          </div>
          <p className="section-kicker opacity-95">{brand.organisationName}</p>
          <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[var(--color-navy-950)] dark:text-[var(--color-text)]">
            {brand.tagline}
          </h2>
          <ul className="mt-5 space-y-3.5 border-t border-[var(--color-border)] pt-5 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary dark:bg-sky-400" aria-hidden />
              <span>{t('public.hero.point1')}</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary dark:bg-sky-400" aria-hidden />
              <span>{t('public.hero.point2')}</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary dark:bg-sky-400" aria-hidden />
              <span>{t('public.hero.point3')}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="surface-card overflow-hidden p-0">
        <div className="border-b border-[var(--color-border)] bg-gradient-to-r from-primary/[0.08] via-primary/[0.04] to-transparent px-6 py-5 md:px-8 dark:from-sky-500/10 dark:via-sky-500/5">
          <h2 className="section-title">{t('public.poles.spotlight.title')}</h2>
          <p className="section-subtitle mt-1 max-w-2xl">{t('public.poles.spotlight.subtitle')}</p>
        </div>
        <div className="grid gap-0 md:grid-cols-3">
          {polesSpotlight.map((slug) => {
            const cfg = POLE_CATALOG[slug]
            const title = t(`${cfg.i18nPrefix}.title`)
            return (
              <Link
                key={slug}
                to={`/poles/${slug}`}
                className="group relative flex min-h-[11rem] flex-col justify-end overflow-hidden border-b border-slate-200/60 p-5 md:border-b-0 md:border-r md:border-slate-200/60 md:p-6 dark:border-slate-700/50"
              >
                <img
                  src={cfg.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-900/40 to-slate-950/5" />
                <div className="relative">
                  <h3 className="font-display text-lg font-bold text-white drop-shadow-md">{title}</h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-white drop-shadow-sm">
                    {t('public.poles.cardCta')}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
        <div className="border-t border-slate-200/70 px-6 py-4 text-center dark:border-slate-700/60 md:px-8">
          <Link
            to="/poles"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary-dark underline-offset-4 transition hover:underline dark:text-sky-200"
          >
            {t('public.poles.spotlight.cta')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="surface-card overflow-hidden p-0">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--color-border)] bg-gradient-to-r from-slate-50/90 via-white to-transparent px-6 py-5 md:px-8 dark:from-slate-900/80 dark:via-slate-900/40">
          <div>
            <h2 className="section-title">{t('public.home.latestNews')}</h2>
            <p className="section-subtitle mt-1 max-w-2xl">{t('public.news.subtitle')}</p>
          </div>
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-dark underline-offset-4 transition hover:underline dark:text-sky-200"
          >
            {t('public.home.viewAllNews')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="p-6 md:p-8">
          {newsLoading ? (
            <LoadingSkeleton lines={3} type="card" />
          ) : homeNews.length === 0 ? (
            <p className="text-center text-sm font-medium text-[var(--color-text-muted)]">{t('public.home.noNews')}</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-3">
              {homeNews.map((item: { id: number; title: string; summary?: string; body?: string; published_at?: string }) => (
                <li key={item.id}>
                  <Link
                    to={`/news/${item.id}`}
                    className="group flex h-full flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition hover:border-primary/30 hover:shadow-md dark:hover:border-sky-500/30"
                  >
                    <time className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                      {item.published_at?.slice(0, 10) ?? '—'}
                    </time>
                    <h3 className="mt-2 font-display text-base font-bold text-[var(--color-navy-950)] group-hover:text-primary-dark dark:text-[var(--color-text)] dark:group-hover:text-sky-200">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">
                      {item.summary || item.body || ''}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-dark dark:text-sky-200">
                      {t('public.news.readMore')}
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {highlights.map((item) => (
          <Card key={item.title} className="hoverable group p-6 transition-shadow md:p-7">
            <div className="highlight-card-icon mb-4 transition-transform group-hover:scale-[1.03]">
              <item.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </div>
            <h3 className="font-display text-lg font-bold text-[var(--color-navy-950)] dark:text-[var(--color-text)]">{item.title}</h3>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">{item.text}</p>
          </Card>
        ))}
      </section>

      <section className="surface-card p-7 md:p-9">
        <h2 className="section-title">{t('public.why.title')}</h2>
        <p className="section-subtitle max-w-3xl">{t('public.why.subtitle')}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="surface-muted p-5 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">{t('public.why.point1')}</div>
          <div className="surface-muted p-5 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">{t('public.why.point2')}</div>
        </div>
      </section>

      <section className="surface-card p-7 md:p-9">
        <h2 className="section-title">{t('public.learning.title')}</h2>
        <p className="section-subtitle max-w-3xl">{t('public.learning.subtitle')}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            t('public.learning.point1'),
            t('public.learning.point2'),
            t('public.learning.point3'),
            t('public.learning.point4'),
            t('public.learning.point5'),
            t('public.learning.point6'),
          ].map((item) => (
            <div key={item} className="surface-muted flex items-start gap-3 p-4 text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">
              <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-primary" aria-hidden />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200/60 pt-8 dark:border-slate-700/50">
          <Link to="/poles">
            <Button variant="secondary">{t('public.poles')}</Button>
          </Link>
          <a href={brand.mywayUrl} target="_blank" rel="noreferrer">
            <Button>{t('public.admissions.mywayCta')}</Button>
          </a>
        </div>
      </section>
    </div>
  )
}
