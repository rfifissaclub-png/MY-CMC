import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { DataTable } from '../components/DataTable'
import { Dropzone } from '../components/Dropzone'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { attestationsApi, ticketsApi } from '../lib/api'
import { getCollectionRows } from '../utils/apiCollection'
import { useToast } from '../contexts/ToastContext'
import { useState } from 'react'
import type { Ticket } from '../types/api'
import { useI18n } from '../contexts/I18nContext'

export function AttestationsPage() {
  const { push } = useToast()
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const [selectedTicketId, setSelectedTicketId] = useState('')

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['attestations', 'tickets'],
    queryFn: () => ticketsApi.list({ category: 'attestation', per_page: 50, simple: 1 }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<Ticket>(data?.data as Ticket[] | { data: Ticket[] } | undefined), [data])

  const generateMutation = useMutation({
    mutationFn: (ticketId: number) => attestationsApi.generate(ticketId, {}),
    onSuccess: () => {
      push('Attestation generee')
      void queryClient.invalidateQueries({ queryKey: ['attestations', 'tickets'] })
    },
    onError: () => push('Generation echouee', 'error'),
  })

  const issueMutation = useMutation({
    mutationFn: (ticketId: number) => attestationsApi.issue(ticketId),
    onSuccess: () => {
      push('Attestation delivree')
      void queryClient.invalidateQueries({ queryKey: ['attestations', 'tickets'] })
    },
    onError: () => push('Emission echouee', 'error'),
  })

  const uploadMutation = useMutation({
    mutationFn: ({ ticketId, file }: { ticketId: number; file: File }) => attestationsApi.upload(ticketId, file),
    onSuccess: () => {
      push('Attestation televersee')
      void queryClient.invalidateQueries({ queryKey: ['attestations', 'tickets'] })
    },
    onError: () => push('Upload echoue', 'error'),
  })

  const handleDownload = async (ticketId: number) => {
    try {
      const attestation = await attestationsApi.byTicket(ticketId)
      const attestationId = (attestation.data as any)?.id
      if (!attestationId) {
        push('Attestation non disponible', 'error')
        return
      }
      const signed = await attestationsApi.download(attestationId)
      window.open(signed.data.url, '_blank', 'noopener,noreferrer')
    } catch {
      push('Telechargement echoue', 'error')
    }
  }

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h2 className="section-title">{t('attestations.title')}</h2>
        <p className="section-subtitle">{t('attestations.subtitle')}</p>
      </header>

      <div className="surface-card grid gap-3 p-4 grid-cols-1 md:grid-cols-2">
        <select
          value={selectedTicketId}
          onChange={(event) => setSelectedTicketId(event.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
        >
          <option value="">{t('attestations.selectTicket')}</option>
          {rows.map((ticket) => (
            <option key={ticket.id} value={String(ticket.id)}>
              {ticket.code} - {ticket.subject}
            </option>
          ))}
        </select>
        <Dropzone
          accept=".pdf"
          label={t('attestations.dropLabel')}
          hint={selectedTicketId ? t('attestations.dropHint') : t('attestations.dropHintEmpty')}
          disabled={!selectedTicketId || uploadMutation.isPending}
          onFile={(file) => {
            if (!selectedTicketId) {
              push(t('attestations.dropHintEmpty'), 'error')
              return
            }
            uploadMutation.mutate({ ticketId: Number(selectedTicketId), file })
          }}
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={6} />
      ) : rows.length === 0 ? (
        <EmptyState title={t('attestations.emptyTitle')} subtitle={t('attestations.emptySubtitle')} />
      ) : (
        <div className="space-y-2">
          <DataTable<Ticket>
            rows={rows}
            isFetching={isFetching}
            columns={[
              { key: 'code', header: t('common.code') },
              { key: 'subject', header: t('common.subject') },
              { key: 'status', header: t('tickets.status') },
              {
                key: 'actions',
                header: t('common.actions'),
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => generateMutation.mutate(row.id)}>
                      {t('attestations.generate')}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const input = document.createElement('input')
                        input.type = 'file'
                        input.accept = '.pdf'
                        input.onchange = () => {
                          const file = input.files?.[0]
                          if (file) {
                            uploadMutation.mutate({ ticketId: row.id, file })
                          }
                        }
                        input.click()
                      }}
                    >
                      {t('attestations.upload')}
                    </Button>
                    <Button size="sm" onClick={() => issueMutation.mutate(row.id)}>
                      {t('attestations.issue')}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => void handleDownload(row.id)}>
                      {t('attestations.download')}
                    </Button>
                  </div>
                ),
              },
            ]}
            storageKey="attestations-table"
          />
        </div>
      )}
    </div>
  )
}
