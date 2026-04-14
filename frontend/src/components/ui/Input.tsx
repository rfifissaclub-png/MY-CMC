import { motion } from 'framer-motion'

const fieldBase =
  'w-full rounded-xl border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--color-navy-950)] shadow-sm transition-all placeholder:font-normal placeholder:text-[var(--color-text-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[var(--color-border-strong)] dark:bg-slate-900/90 dark:text-[var(--color-text)] dark:placeholder:text-[var(--color-text-subtle)] dark:focus-visible:ring-sky-400/45'

export function Input({
  label,
  error,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
          {label}
        </label>
      )}
      <motion.div whileFocus={{ scale: 1.005 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
        <input
          {...props}
          className={`${fieldBase} ${
            error
              ? 'border-red-400 focus-visible:ring-red-400/40 dark:border-red-500'
              : 'border-slate-200/95 hover:border-slate-300/90 dark:border-slate-600 dark:hover:border-slate-500'
          } ${className}`}
        />
      </motion.div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}
