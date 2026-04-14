import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Card } from '../../components/ui/Card'
import { useI18n } from '../../contexts/I18nContext'
import { publicApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { useState } from 'react'
import { MediaImage } from '../../components/MediaImage'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import { Link } from 'react-router-dom'
import { usePrefetchNextPage } from '../../hooks/usePrefetchNextPage'

export function NewsPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.news.title')} | ${brand.organisationName}`,
    description: t('public.news.subtitle'),
  })
  const [page, setPage] = useState(1)
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['public-news', page],
    queryFn: () => publicApi.news({ per_page: 6, page }),
    placeholderData: keepPreviousData,
  })

  const items = getCollectionRows<any>(data?.data)
  const meta = getCollectionMeta(data?.data)

  usePrefetchNextPage({
    page,
    totalPages: meta.totalPages,
    getQuery: (nextPage) => ({
      queryKey: ['public-news', nextPage],
      queryFn: () => publicApi.news({ per_page: 6, page: nextPage }),
    }),
  })

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="section-title">{t('public.news.title')}</h1>
        <p className="section-subtitle">{t('public.news.subtitle')}</p>
      </header>
      {isLoading ? (
        <LoadingSkeleton lines={4} type="card" />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="hoverable overflow-hidden">
              {item.cover && (item.cover.optimized_url || item.cover.original_url) && (
                <div className="h-44 w-full bg-slate-100 dark:bg-slate-800">
                  <MediaImage
                    media={item.cover}
                    alt={item.cover.title || item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-5">
                <div className="text-xs text-slate-500">{item.published_at?.slice(0, 10) || ''}</div>
                <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.summary || item.body}</p>
                <Link to={`/news/${item.id}`} className="mt-3 inline-flex text-xs font-semibold text-primary">
                  {t('public.news.readMore')}
                </Link>
              </div>
            </Card>
          ))}
          {!items.length && (
            <div className="surface-muted p-6 text-sm text-slate-500 text-center">{t('public.news.empty')}</div>
          )}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                className="rounded-lg border border-slate-200/80 bg-white/80 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/60"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t('common.prev')}
              </button>
              <span>{page} / {meta.totalPages}</span>
              <button
                type="button"
                className="rounded-lg border border-slate-200/80 bg-white/80 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/60"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                {t('common.next')}
              </button>
            </div>
          )}
          {isFetching && <p className="text-xs text-slate-400">{t('common.updating')}</p>}
        </div>
      )}
    </div>
  )
}
