import { Card } from '../components/ui/Card'
import { Link } from 'react-router-dom'
import { Home, Lock } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import { brand } from '../config/brand'

export function ForbiddenPage() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-surface)] p-4">
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-600">
        <img src={brand.logoPath} alt="CMC Logo" className="h-16 w-16 object-contain" />
      </div>
      <Card className="max-w-lg border-l-4 border-l-danger">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300">
            <Lock className="h-7 w-7" />
          </div>
          <p className="text-5xl font-black text-danger">403</p>
          <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">{t('forbidden.title')}</h1>
          <p className="mt-2 text-sm text-slate-500">{t('forbidden.subtitle')}</p>
          <div className="mt-6">
            <Link to="/" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition">
              <Home className="h-4 w-4" />
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ForbiddenPage
