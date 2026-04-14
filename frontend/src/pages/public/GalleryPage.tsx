import { useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { publicApi } from '../../lib/api'
import { useI18n } from '../../contexts/I18nContext'
import { Card } from '../../components/ui/Card'
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton'
import { getCollectionRows } from '../../utils/apiCollection'
import { MediaImage } from '../../components/MediaImage'
import { useSeo } from '../../hooks/useSeo'
import { brand } from '../../config/brand'
import type { MediaAlbum, MediaItem } from '../../types/api'

export function GalleryPage() {
  const { t } = useI18n()
  useSeo({
    title: `${t('public.gallery.title')} | ${brand.organisationName}`,
    description: t('public.gallery.subtitle'),
  })
  const [album, setAlbum] = useState('')
  const [tag, setTag] = useState('')
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['public-media', album, tag],
    queryFn: () =>
      publicApi.media({
        per_page: 24,
        ...(album ? { album } : {}),
        ...(tag ? { tag } : {}),
      }),
    placeholderData: keepPreviousData,
  })
  const { data: albumData } = useQuery({
    queryKey: ['public-media-albums'],
    queryFn: () => publicApi.albums(),
  })
  const { data: featuredData } = useQuery({
    queryKey: ['public-media-featured'],
    queryFn: () => publicApi.media({ per_page: 8, album: 'featured' }),
  })

  const items = getCollectionRows<MediaItem>(data?.data)
  const albums = useMemo(() => getCollectionRows<MediaAlbum>(albumData?.data), [albumData])
  const featured = useMemo(() => getCollectionRows<MediaItem>(featuredData?.data), [featuredData])

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="section-kicker">{t('public.gallery.kicker')}</p>
        <h1 className="section-title">{t('public.gallery.title')}</h1>
        <p className="section-subtitle max-w-3xl">{t('public.gallery.subtitle')}</p>
      </header>

      {!!featured.length && (
        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{t('public.gallery.featured')}</h2>
          </div>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {featured.map((item) => (
              <div key={item.id} className="min-w-[220px] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                <MediaImage media={item} alt={item.title} className="h-40 w-full object-cover" />
                <div className="p-3 text-sm font-medium text-slate-900 dark:text-white">{item.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="surface-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={album}
            onChange={(event) => setAlbum(event.target.value)}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          >
            <option value="">{t('public.gallery.allAlbums')}</option>
            {albums.map((albumItem) => (
              <option key={albumItem.id} value={albumItem.slug}>
                {albumItem.name}
              </option>
            ))}
          </select>
          <input
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            placeholder={t('public.gallery.tagPlaceholder')}
            className="flex-1 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary dark:border-slate-700 dark:bg-slate-900/80"
          />
          <button
            type="button"
            onClick={() => {
              setAlbum('')
              setTag('')
            }}
            className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {t('public.gallery.reset')}
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} type="card" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800">
                <MediaImage media={item} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                {item.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>}
              </div>
            </Card>
          ))}
          {!items.length && (
            <div className="col-span-full surface-muted p-6 text-center text-sm text-slate-500">
              {t('public.gallery.empty')}
            </div>
          )}
          {isFetching && (
            <div className="col-span-full surface-muted p-3 text-center text-xs text-slate-400">
              {t('common.updating')}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
