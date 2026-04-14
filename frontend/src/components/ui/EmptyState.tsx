import { motion } from 'framer-motion'
import { Inbox } from 'lucide-react'

export function EmptyState({
  title,
  subtitle,
  action,
  icon,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <motion.div
      className="rounded-2xl border border-dashed border-slate-300/90 bg-gradient-to-b from-slate-50/95 to-white/80 p-10 text-center shadow-inner shadow-slate-900/[0.03] dark:border-slate-600/70 dark:from-slate-900/60 dark:to-slate-950/50"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-sky-500/10 text-primary-dark ring-1 ring-primary/20 dark:from-primary/25 dark:to-sky-900/40 dark:text-sky-300 dark:ring-sky-500/25">
        {icon ?? <Inbox className="h-7 w-7 opacity-90" strokeWidth={1.75} />}
      </div>
      <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">{title}</h3>
      {subtitle && <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">{subtitle}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </motion.div>
  )
}
