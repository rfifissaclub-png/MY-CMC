import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { adminContactApi } from '../../lib/api'
import { getCollectionMeta, getCollectionRows } from '../../utils/apiCollection'
import { DataTable } from '../../components/DataTable'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Mail } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'
import type { ContactMessageItem } from '../../types/api'

export function AdminContactMessagesPage() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(20)
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [selected, setSelected] = useState<ContactMessageItem | null>(null)

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['admin', 'contact-messages', page, perPage, debounced],
    queryFn: () =>
      adminContactApi.list({
        page,
        per_page: perPage,
        ...(debounced.trim() ? { q: debounced.trim() } : {}),
      }),
    placeholderData: keepPreviousData,
  })

  const rows = useMemo(() => getCollectionRows<ContactMessageItem>(data?.data), [data])
  const meta = getCollectionMeta(data?.data)

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title flex items-center gap-2">
          <Mail className="h-8 w-8 text-primary" />
          {t('admin.contactMessages.title')}
        </h1>
        <p className="section-subtitle">{t('admin.contactMessages.subtitle')}</p>
      </header>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          className="sm:max-w-md"
          placeholder={t('admin.contactMessages.search')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (setDebounced(q), setPage(1))}
        />
        <Button variant="secondary" size="sm" onClick={() => (setDebounced(q), setPage(1))}>
          {t('learning.courses.search')}
        </Button>
      </div>

      <DataTable<ContactMessageItem>
        rows={rows}
        columns={[
          { key: 'created_at', header: t('admin.contactMessages.date'), render: (row) => row.created_at?.slice(0, 19).replace('T', ' ') ?? '—' },
          { key: 'name', header: t('public.contact.formName') },
          { key: 'email', header: t('public.contact.formEmail') },
          {
            key: 'message',
            header: t('public.contact.formMessage'),
            render: (row) => (
              <button type="button" className="line-clamp-2 max-w-xs text-left text-sm text-primary hover:underline" onClick={() => setSelected(row)}>
                {row.message}
              </button>
            ),
          },
        ]}
        page={meta.currentPage}
        totalPages={meta.totalPages}
        totalItems={meta.total}
        perPage={perPage}
        onPageChange={setPage}
        onPerPageChange={(n) => {
          setPerPage(n)
          setPage(1)
        }}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="admin-contact-messages"
        emptyState={<p className="p-6 text-center text-slate-500">{t('admin.contactMessages.empty')}</p>}
      />

      <Modal open={selected != null} onClose={() => setSelected(null)} showCloseButton>
        {selected && (
          <div className="max-w-lg space-y-3 p-1">
            <h3 className="text-lg font-semibold">{selected.name}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <a href={`mailto:${selected.email}`} className="text-primary hover:underline">
                {selected.email}
              </a>
            </p>
            <p className="whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-100">{selected.message}</p>
            {selected.ip && <p className="text-xs text-slate-400">IP: {selected.ip}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
