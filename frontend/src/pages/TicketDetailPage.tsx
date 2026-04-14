import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { ticketsApi } from '../lib/api'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { MessageCircle, Send } from 'lucide-react'
import { useToast } from '../contexts/ToastContext'
import { useI18n } from '../contexts/I18nContext'

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { push } = useToast()
  const { t } = useI18n()
  const [comment, setComment] = useState('')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => ticketsApi.get(parseInt(id!)),
    enabled: !!id,
  })

  const commentMutation = useMutation({
    mutationFn: (message: string) => ticketsApi.comment(parseInt(id!), message),
    onSuccess: () => {
      push(t('tickets.commentAdded'), 'success')
      setComment('')
      refetch()
    },
    onError: () => push(t('tickets.commentFailed'), 'error'),
  })

  const statusTransitionMutation = useMutation({
    mutationFn: (status: string) => ticketsApi.transition(parseInt(id!), status as any),
    onSuccess: () => {
      push(t('tickets.statusUpdated'), 'success')
      refetch()
    },
    onError: () => push(t('tickets.transitionFailed'), 'error'),
  })

  const ticket = data?.data as any

  if (isLoading) return <div className="p-6 text-slate-500">{t('tickets.loading')}</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="section-title">
              {ticket?.subject}
            </h1>
            <p className="mt-2 text-sm text-slate-500">#{ticket?.id}</p>
          </div>
          <Badge variant={ticket?.priority as any}>
            {ticket?.priority}
          </Badge>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <h2 className="mb-4 text-lg font-semibold">{t('tickets.description')}</h2>
            <p className="text-slate-600 dark:text-slate-300">{ticket?.description}</p>
          </Card>

          {/* Comments */}
          <Card>
            <h2 className="mb-4 text-lg font-semibold">
              <MessageCircle className="mb-1 inline-block mr-2 h-5 w-5" />
              {t('tickets.comments')}
            </h2>
            <div className="space-y-4">
              {ticket?.messages?.map((msg: any) => (
                <div key={msg.id} className="border-l-2 border-blue-300 pl-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{msg.author}</p>
                    <p className="text-xs text-slate-500">{new Date(msg.created_at).toLocaleString()}</p>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{msg.message}</p>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="mt-6 flex gap-2">
              <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('tickets.addComment')} />
              <Button
                startIcon={<Send />}
                loading={commentMutation.isPending}
                onClick={() => {
                  if (!comment.trim()) return
                  commentMutation.mutate(comment.trim())
                }}
              >
                {t('tickets.send')}
              </Button>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status */}
          <Card>
            <p className="text-sm font-medium text-slate-500">{t('tickets.status')}</p>
            <Badge variant={ticket?.status as any} className="mt-2">
              {ticket?.status}
            </Badge>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                size="sm"
                onClick={() => statusTransitionMutation.mutate('in_progress')}
                loading={statusTransitionMutation.isPending}
              >
                {t('tickets.inProgress')}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => statusTransitionMutation.mutate('resolved')}
              >
                {t('tickets.resolve')}
              </Button>
            </div>
          </Card>

          {/* Details */}
          <Card>
            <p className="text-sm font-medium text-slate-500">{t('tickets.category')}</p>
            <p className="mt-1 font-medium">{ticket?.category}</p>

            <div className="mt-4">
              <p className="text-sm font-medium text-slate-500">{t('tickets.createdLabel')}</p>
              <p className="mt-1 text-sm">{new Date(ticket?.created_at).toLocaleDateString()}</p>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium text-slate-500">{t('tickets.assignedTo')}</p>
              <p className="mt-1 font-medium">{ticket?.assigned_to || t('tickets.unassigned')}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
