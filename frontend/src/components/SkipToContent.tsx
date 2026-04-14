import { useI18n } from '../contexts/I18nContext'

export function SkipToContent() {
  const { t } = useI18n()

  return (
    <a
      href="#main-content"
      className="sr-only left-4 top-4 z-[200] rounded-xl bg-[var(--color-navy-950)] px-4 py-2.5 text-sm font-bold text-white shadow-elevated outline-none ring-2 ring-white/30 focus:not-sr-only focus:fixed focus:inline-block dark:bg-sky-600 dark:ring-sky-200/40"
      onClick={(e) => {
        e.preventDefault()
        const el = document.getElementById('main-content')
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        el?.focus({ preventScroll: true })
      }}
    >
      {t('a11y.skipToContent')}
    </a>
  )
}
