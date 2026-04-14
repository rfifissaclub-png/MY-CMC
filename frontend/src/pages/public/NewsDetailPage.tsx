import { useQuery } from '@tanstack/react-query'
import { useParams, Link } from 'react-router-dom'
import { publicApi } from '../../lib/api'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { MediaImage } from '../../components/MediaImage'
import { useSeo } from '../../hooks/useSeo'
import { useI18n } from '../../contexts/I18nContext'
import { brand } from '../../config/brand'

export function NewsDetailPage() {
  const { slug } = useParams()
  const { t } = useI18n()

  const { data, isLoading } = useQuery({
    queryKey: ['public-news-detail', slug],
    queryFn: () => publicApi.newsDetail(slug ?? ''),
    enabled: !!slug,
  })

  const item: any = (data?.data as any) || null

  useSeo({
    title: item?.title ? `${item.title} | ${brand.organisationName}` : `${t('public.news.title')} | ${brand.organisationName}`,
    description: item?.summary || t('public.news.subtitle'),
  })

  if (isLoading) {
    return <LoadingSkeleton lines={6} type="card" />
  }

  if (!item) {
    return (
      <div className="surface-muted p-6 text-sm text-slate-500 text-center">
        {t('public.news.empty')} — <Link to="/news" className="text-primary">{t('public.news.back')}</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/news" className="text-xs font-semibold text-primary">{t('public.news.back')}</Link>
      <div className="surface-card p-6">
        <div className="text-xs text-slate-500">{item.published_at?.slice(0, 10) || ''}</div>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{item.title}</h1>
        {item.summary && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.summary}</p>}
      </div>
      {item.cover && (item.cover.optimized_url || item.cover.original_url) && (
        <div className="h-72 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
          <MediaImage media={item.cover} alt={item.cover.title || item.title} className="h-full w-full object-cover" />
        </div>
      )}
      <div className="surface-card p-6 prose max-w-none text-sm text-slate-700 dark:prose-invert dark:text-slate-200">
        {item.body}
      </div>
    </div>
  )
}
