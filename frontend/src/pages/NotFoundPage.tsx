import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'
import { brand } from '../config/brand'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-surface)] p-4">
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-600">
        <img src={brand.logoPath} alt="CMC Logo" className="h-16 w-16 object-contain" />
      </div>
      <div className="text-center">
        <h1 className="text-7xl font-black text-primary">404</h1>
        <p className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">{t('notfound.title')}</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Page non trouvée</p>
        <div className="mt-8 flex gap-4 justify-center">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition">
            <Home className="h-4 w-4" />
            Retour à l'accueil
          </Link>
          <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 transition">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>
        </div>
      </div>
    </div>
  )
}
