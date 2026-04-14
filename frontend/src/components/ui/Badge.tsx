import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Badge({
  children,
  variant = 'default',
  className,
  animate = false,
}: {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
  animate?: boolean
}) {
  const variants: Record<string, string> = {
    default:
      'bg-slate-100 text-slate-900 ring-1 ring-slate-200/95 dark:bg-slate-800 dark:text-slate-50 dark:ring-slate-600/80',
    success:
      'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-200 dark:ring-emerald-800/50',
    warning:
      'bg-amber-50 text-amber-900 ring-1 ring-amber-200/80 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800/50',
    danger:
      'bg-red-50 text-red-800 ring-1 ring-red-200/80 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-800/50',
    info: 'bg-primary-light text-primary-dark ring-1 ring-primary/22 dark:bg-sky-950/55 dark:text-sky-100 dark:ring-sky-500/45',
  }

  return (
    <motion.span
      className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${variants[variant]} ${className ?? ''}`}
      initial={animate ? { scale: 0, opacity: 0 } : undefined}
      animate={animate ? { scale: 1, opacity: 1 } : undefined}
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      {children}
    </motion.span>
  )
}
