import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'

export function BackToTop() {
  const { t } = useI18n()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label={t('a11y.backToTop')}
      className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white/95 text-[var(--color-navy-950)] shadow-elevated backdrop-blur-md transition hover:border-primary/30 hover:bg-primary/[0.06] dark:bg-slate-900/95 dark:text-sky-100 dark:hover:border-sky-500/40 md:bottom-8 md:right-8"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <ArrowUp className="h-5 w-5" strokeWidth={2} aria-hidden />
    </button>
  )
}
