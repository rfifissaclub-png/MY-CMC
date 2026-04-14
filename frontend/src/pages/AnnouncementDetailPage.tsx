import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { announcementsApi } from '../lib/api'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Calendar, Eye } from 'lucide-react'
import { getCollectionRows } from '../utils/apiCollection'
import { useI18n } from '../contexts/I18nContext'

export function AnnouncementDetailPage() {
  const { t } = useI18n()
  const { id } = useParams<{ id: string }>()
  const idNumber = Number(id)

  const { data: listData, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => announcementsApi.list(),
  })

  const { data: statsData } = useQuery({
    queryKey: ['announcements.stats', id],
    queryFn: () => announcementsApi.stats(idNumber),
    enabled: Number.isFinite(idNumber),
  })

  useEffect(() => {
    if (Number.isFinite(idNumber)) {
      void announcementsApi.markRead(idNumber)
    }
  }, [idNumber])

  const announcement = getCollectionRows(listData?.data).find((item) => item.id === idNumber)
  const stats = statsData?.data as any

  if (isLoading) return <div className="p-6 text-slate-500">{t('announcements.loading')}</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="section-title">
              {announcement?.title}
            </h1>
            <div className="mt-3 flex items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {announcement?.publish_at ? new Date(announcement.publish_at).toLocaleDateString() : '-'}
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {stats?.total_reads || 0} {t('announcements.views')}
              </div>
            </div>
          </div>
          <Badge variant="info">{t('announcements.published')}</Badge>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Content */}
        <div className="lg:col-span-2">
          <Card>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-slate-600 dark:text-slate-300">
                {announcement?.body}
              </p>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Author */}
          <Card>
            <p className="text-sm font-medium text-slate-500">{t('announcements.publishedBy')}</p>
            <p className="mt-2 font-medium">Direction réseau CMC</p>
          </Card>

          {/* Targets */}
          <Card>
            <p className="text-sm font-medium text-slate-500 mb-2">{t('announcements.targetedTo')}</p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-500">{t('announcements.allUsers')}</span>
            </div>
          </Card>

        </div>
      </div>
    </div>
  )
}
