import type { ReactNode } from 'react'

/**
 * En-tête de page homogène (kicker optionnel, titre, sous-titre, actions).
 * À utiliser progressivement sur les écrans métier pour une hiérarchie premium.
 */
export function PageHeader({
  kicker,
  title,
  subtitle,
  actions,
  className = '',
}: {
  kicker?: string
  title: string
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={`page-header flex flex-col gap-4 border-b border-slate-200/80 pb-8 dark:border-slate-700/60 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="min-w-0 space-y-2">
        {kicker && <p className="section-kicker">{kicker}</p>}
        <h1 className="section-title">{title}</h1>
        {subtitle && <div className="section-subtitle max-w-2xl space-y-1">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
