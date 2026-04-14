import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { adminApi } from '../../lib/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useI18n } from '../../contexts/I18nContext'
import { useToast } from '../../contexts/ToastContext'

export function ImportPage() {
  const { t } = useI18n()
  const { push } = useToast()
  const [type, setType] = useState<'student' | 'trainer'>('student')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<any>(null)

  const previewMutation = useMutation({
    mutationFn: () => {
      if (!file) throw new Error('missing file')
      return adminApi.importUsers(file, type, 'dry-run')
    },
    onSuccess: (res) => {
      setPreview(res.data)
      push(t('import.result'))
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  const confirmMutation = useMutation({
    mutationFn: () => {
      if (!file) throw new Error('missing file')
      return adminApi.importUsers(file, type, 'confirm')
    },
    onSuccess: (res) => {
      setPreview(res.data)
      push(t('import.result'))
    },
    onError: () => push(t('common.failed'), 'error'),
  })

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title">{t('import.title')}</h1>
        <p className="section-subtitle">{t('import.subtitle')}</p>
      </header>

      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{t('import.type')}</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'student' | 'trainer')}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
            >
              <option value="student">{t('import.student')}</option>
              <option value="trainer">{t('import.trainer')}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{t('import.file')}</label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/60 dark:border-slate-700 dark:bg-slate-900/80"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => previewMutation.mutate()}
            disabled={!file}
            loading={previewMutation.isPending}
          >
            {t('import.preview')}
          </Button>
          <Button
            onClick={() => confirmMutation.mutate()}
            disabled={!file}
            loading={confirmMutation.isPending}
          >
            {t('import.confirm')}
          </Button>
        </div>
      </Card>

      {preview && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('import.result')}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3 text-sm">
            <div className="surface-muted p-3">
              {t('import.created')}: <strong>{preview.created ?? preview.summary?.valid ?? 0}</strong>
            </div>
            <div className="surface-muted p-3">
              {t('import.skipped')}: <strong>{preview.skipped ?? preview.summary?.invalid ?? 0}</strong>
            </div>
            <div className="surface-muted p-3">
              {t('import.errors')}: <strong>{preview.errors?.length ?? 0}</strong>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

export default ImportPage
