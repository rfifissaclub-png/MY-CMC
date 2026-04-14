import { motion } from 'framer-motion'

const fieldBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-all placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900/85 dark:text-slate-100 min-h-[100px] resize-y dark:placeholder:text-slate-500'

export function Textarea({
  label,
  error,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
          {label}
        </label>
      )}
      <motion.div whileFocus={{ scale: 1.005 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
        <textarea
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
