import { AlertTriangle, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../contexts/I18nContext'
import { brand } from '../config/brand'

export function Error500Page() {
  const { t } = useI18n()

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-surface)] p-4">
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-600">
        <img src={brand.logoPath} alt="CMC Logo" className="h-16 w-16 object-contain" />
      </div>
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="text-5xl font-black text-slate-900 dark:text-white">500</h1>
        <p className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">{t('error500.title')}</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t('error500.subtitle')}</p>
        <div className="mt-8">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition">
            <Home className="h-4 w-4" />
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  )
}
