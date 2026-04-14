export function Card({
  children,
  className = '',
  hoverable = false,
}: {
  children: React.ReactNode
  className?: string
  hoverable?: boolean
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-white to-slate-50/95 p-6 shadow-card ring-1 ring-slate-900/[0.035] transition-all duration-300 dark:from-slate-900/92 dark:to-slate-950/88 dark:ring-white/[0.06] ${
        hoverable ? 'hover:-translate-y-0.5 hover:shadow-elevated' : ''
      } ${className}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-80 dark:via-white/10" />
      {children}
    </div>
  )
}
