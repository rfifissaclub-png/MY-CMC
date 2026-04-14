import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Modal } from './ui/Modal'
import { Input } from './ui/Input'
import { useI18n } from '../contexts/I18nContext'
import { useAuth } from '../contexts/AuthContext'
import { features } from '../config/features'
import { APP_SEARCH_ROUTES } from '../config/appSearchRoutes'

type Props = {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: Props) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)

  const visible = useMemo(() => {
    return APP_SEARCH_ROUTES.filter((r) => {
      if (r.feature && !features[r.feature]) return false
      if (r.roles?.length && !hasRole(r.roles)) return false
      return true
    })
  }, [hasRole])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return visible
    return visible.filter((r) => {
      const label = t(r.labelKey).toLowerCase()
      return label.includes(s) || r.path.toLowerCase().includes(s)
    })
  }, [visible, q, t])

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
    }
  }, [open])

  useEffect(() => {
    setActive((i) => Math.min(i, Math.max(0, filtered.length - 1)))
  }, [filtered.length])

  const go = useCallback(
    (path: string) => {
      navigate(path)
      onClose()
    },
    [navigate, onClose],
  )

  useEffect(() => {
    if (!open) return
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
      }
      if (e.key === 'Enter' && filtered[active]) {
        e.preventDefault()
        go(filtered[active].path)
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [open, filtered, active, go])

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <Modal
      open={open}
      onClose={onClose}
      className="max-h-[min(85dvh,36rem)] max-w-lg !flex min-h-0 !flex-col !overflow-hidden p-0"
      showCloseButton={false}
      titleId="command-palette-title"
    >
      <h2 id="command-palette-title" className="sr-only">
        {t('palette.title')}
      </h2>
      <div className="shrink-0 border-b border-[var(--color-border)] p-3 dark:border-slate-700">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" aria-hidden />
          <Input
            autoFocus
            className="!pl-10"
            placeholder={t('palette.placeholder')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label={t('palette.placeholder')}
          />
        </div>
        <p className="mt-2 px-1 text-[11px] font-medium text-[var(--color-text-muted)]">{t('palette.hint')}</p>
      </div>
      <ul
        ref={listRef}
        className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain p-2 [&::-webkit-overflow-scrolling:touch]"
        role="listbox"
      >
        {filtered.length === 0 ? (
          <li className="px-3 py-8 text-center text-sm text-[var(--color-text-muted)]">{t('palette.empty')}</li>
        ) : (
          filtered.map((r, idx) => (
            <li key={r.path} role="option" aria-selected={idx === active}>
              <button
                type="button"
                data-idx={idx}
                className={`flex w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                  idx === active
                    ? 'bg-primary/12 text-primary-dark dark:bg-sky-500/15 dark:text-sky-100'
                    : 'text-[var(--color-text-secondary)] hover:bg-slate-100/90 dark:hover:bg-slate-800/80'
                }`}
                onClick={() => go(r.path)}
                onMouseEnter={() => setActive(idx)}
              >
                <span className="min-w-0 flex-1 truncate">{t(r.labelKey)}</span>
                <span className="ml-2 shrink-0 font-mono text-[10px] font-medium text-[var(--color-text-subtle)] opacity-80">
                  {r.path}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </Modal>
  )
}
