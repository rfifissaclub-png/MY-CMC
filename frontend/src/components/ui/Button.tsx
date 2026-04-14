import clsx from 'clsx'
import type React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'warning'
type Size = 'sm' | 'md' | 'lg'

type ButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  children?: React.ReactNode
  variant?: Variant
  size?: Size
  startIcon?: React.ReactNode
  loading?: boolean
}

export function Button({
  children,
  startIcon,
  loading = false,
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-out active:scale-[0.98] hover:-translate-y-px disabled:hover:translate-y-0 dark:focus-visible:ring-offset-slate-950'

  const sizes: Record<Size, string> = {
    sm: 'px-3 py-2 text-xs min-h-[2.25rem]',
    md: 'px-4 py-2.5 text-sm min-h-[2.625rem]',
    lg: 'px-5 py-3 text-base min-h-[3rem]',
  }

  const variants: Record<Variant, string> = {
    primary:
      'bg-gradient-to-r from-primary via-primary to-sky-600 text-white shadow-lg shadow-primary/28 ring-1 ring-white/15 hover:brightness-[1.03] hover:shadow-xl hover:shadow-primary/35 focus-visible:ring-primary dark:ring-sky-400/25 dark:hover:brightness-110 dark:focus-visible:ring-sky-400',
    secondary:
      'border border-[var(--color-border)] bg-white text-[var(--color-navy-950)] shadow-sm hover:border-[var(--color-border-strong)] hover:bg-slate-50 hover:shadow-md dark:border-[var(--color-border-strong)] dark:bg-slate-800/95 dark:text-[var(--color-text)] dark:hover:border-sky-500/35 dark:hover:bg-slate-700/95 dark:hover:text-white focus-visible:ring-primary/40 dark:focus-visible:ring-sky-400',
    danger:
      'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/20 hover:shadow-xl focus-visible:ring-red-500',
    warning:
      'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-xl focus-visible:ring-amber-500',
    ghost:
      'bg-transparent text-[var(--color-text-secondary)] hover:bg-slate-100/95 hover:text-[var(--color-navy-950)] dark:text-[var(--color-text-secondary)] dark:hover:bg-slate-800/85 dark:hover:text-white focus-visible:ring-primary/35 dark:focus-visible:ring-sky-400',
  }

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      className={clsx(base, sizes[size], variants[variant], className, (disabled || loading) && 'cursor-not-allowed opacity-55 hover:translate-y-0')}
      {...rest}
    >
      {loading ? <Spinner size="sm" className="text-current" /> : startIcon}
      {children}
    </motion.button>
  )
}
