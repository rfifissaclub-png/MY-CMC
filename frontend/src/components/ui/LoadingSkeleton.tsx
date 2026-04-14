import { Loader2 } from 'lucide-react'
import { useI18n } from '../../contexts/I18nContext'

type Props = {
  /** Conservé pour compatibilité avec les appels existants (sans effet visuel). */
  lines?: number
  type?: 'text' | 'avatar' | 'card'
  className?: string
}

/**
 * Indicateur de chargement centré (plus de blocs « squelette »).
 * Le nom historique `LoadingSkeleton` est conservé pour éviter de toucher toutes les pages.
 */
export function LoadingSkeleton({ lines = 4, type = 'text', className = '' }: Props) {
  const { t } = useI18n()
  const compact = lines <= 3 && type === 'text'
  const framed = type === 'card'

  const spinner = (
    <Loader2
      className={`${compact ? 'h-8 w-8' : 'h-10 w-10'} animate-spin text-primary`}
      aria-hidden
    />
  )

  const label = (
    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('common.loading')}</p>
  )

  if (framed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white/70 px-6 py-12 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/70 ${className}`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        {spinner}
        {label}
      </div>
    )
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-10 ${compact ? 'min-h-[120px]' : 'min-h-[200px]'} ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {spinner}
      {label}
    </div>
  )
}
