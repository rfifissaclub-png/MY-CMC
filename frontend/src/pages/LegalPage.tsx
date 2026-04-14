import { Card } from '../components/ui/Card'
import { useI18n } from '../contexts/I18nContext'

export function LegalPage() {
  const { t } = useI18n()
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="section-title">{t('legal.title')}</h1>
        <p className="section-subtitle">{t('legal.subtitle')}</p>
      </header>
      <div className="grid gap-4">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('legal.privacy')}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t('legal.privacyHint')}</p>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('legal.retention')}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t('legal.retentionHint')}</p>
        </Card>
      </div>
    </div>
  )
}

export default LegalPage
