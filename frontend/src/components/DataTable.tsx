import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { paginate } from '../utils/paginate'
import { EmptyState } from './ui/EmptyState'

type Column<T> = {
  key: keyof T | string
  header: string
  render?: (row: T) => React.ReactNode
  sortable?: boolean
  sortKey?: string
  hideable?: boolean
}

export function DataTable<T extends { id: number | string }>({
  rows,
  columns,
  perPage = 10,
  perPageOptions = [10, 20, 50, 100],
  page,
  totalPages: controlledTotalPages,
  totalItems,
  sortBy,
  sortDir = 'asc',
  onPageChange,
  onPerPageChange,
  onSortChange,
  toolbar,
  isLoading = false,
  isFetching = false,
  emptyState,
  skeletonRows = 6,
  density = 'normal',
  storageKey,
  renderExpanded,
  expandedRowId,
}: {
  rows: T[]
  columns: Column<T>[]
  perPage?: number
  perPageOptions?: number[]
  page?: number
  totalPages?: number
  totalItems?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
  onPageChange?: (page: number) => void
  onPerPageChange?: (perPage: number) => void
  onSortChange?: (sortBy: string, sortDir: 'asc' | 'desc') => void
  toolbar?: React.ReactNode
  isLoading?: boolean
  isFetching?: boolean
  emptyState?: React.ReactNode
  skeletonRows?: number
  density?: 'compact' | 'normal' | 'comfortable'
  storageKey?: string
  renderExpanded?: (row: T) => React.ReactNode
  expandedRowId?: number | string | null
}) {
  const [internalPage, setInternalPage] = useState(1)
  const [pageInput, setPageInput] = useState('')
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [densityPreference, setDensityPreference] = useState<'compact' | 'normal' | 'comfortable'>(density)
  const [showColumnMenu, setShowColumnMenu] = useState(false)
  const columnMenuRef = useRef<HTMLDivElement | null>(null)
  const currentPage = page ?? internalPage
  const totalPages = controlledTotalPages ?? Math.max(1, Math.ceil(rows.length / perPage))
  const setPage = onPageChange ?? setInternalPage

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return
    const storedHidden = window.localStorage.getItem(`${storageKey}:hiddenColumns`)
    if (storedHidden) {
      try {
        const parsed = JSON.parse(storedHidden)
        if (Array.isArray(parsed)) {
          setHiddenColumns(parsed)
        }
      } catch {
        // ignore invalid
      }
    }
    const storedDensity = window.localStorage.getItem(`${storageKey}:density`)
    if (storedDensity === 'compact' || storedDensity === 'normal' || storedDensity === 'comfortable') {
      setDensityPreference(storedDensity)
    }
  }, [storageKey])

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return
    window.localStorage.setItem(`${storageKey}:hiddenColumns`, JSON.stringify(hiddenColumns))
  }, [hiddenColumns, storageKey])

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return
    window.localStorage.setItem(`${storageKey}:density`, densityPreference)
  }, [densityPreference, storageKey])

  useEffect(() => {
    if (!showColumnMenu) return
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (columnMenuRef.current && !columnMenuRef.current.contains(target)) {
        setShowColumnMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showColumnMenu])

  const pageRows = useMemo(
    () => (onPageChange ? rows : paginate(rows, currentPage, perPage)),
    [rows, currentPage, perPage, onPageChange],
  )

  const visibleColumns = useMemo(() => {
    if (!hiddenColumns.length) return columns
    return columns.filter((column) => !hiddenColumns.includes(String(column.key)))
  }, [columns, hiddenColumns])

  const toggleColumn = (key: string) => {
    setHiddenColumns((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]))
  }

  const handleSort = (column: Column<T>) => {
    if (!onSortChange || !column.sortable) return
    const key = column.sortKey ?? String(column.key)
    const nextDir = sortBy === key && sortDir === 'asc' ? 'desc' : 'asc'
    onSortChange(key, nextDir)
  }

  const showPagination = totalPages > 1 || (totalItems ?? rows.length) > perPage

  const showEmpty = !isLoading && pageRows.length === 0

  const densityClasses =
    densityPreference === 'compact'
      ? 'px-3 py-2 md:px-4'
      : densityPreference === 'comfortable'
        ? 'px-4 py-4 md:px-5'
        : 'px-3 py-3 md:px-4'

  return (
    <div className="data-table w-full overflow-x-auto rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/90 shadow-card ring-1 ring-slate-900/[0.03] backdrop-blur-sm dark:border-slate-700/60 dark:from-slate-900/90 dark:to-slate-950/85 dark:ring-white/[0.04]">
      {(toolbar || onPerPageChange || totalItems !== undefined || isFetching) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 px-3 py-3.5 text-xs text-slate-600 dark:border-slate-700/70 md:px-4">
          <div className="flex flex-1 items-center gap-3">
            {toolbar}
            {isFetching && !isLoading && (
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-wide text-slate-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Actualisation
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {storageKey && (
              <div className="relative" ref={columnMenuRef}>
                <button
                  type="button"
                  className="select-control rounded-xl border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                  onClick={() => setShowColumnMenu((value) => !value)}
                  aria-expanded={showColumnMenu}
                  aria-label="Toggle columns"
                >
                  Colonnes
                </button>
                {showColumnMenu && (
                  <div className="absolute right-0 z-10 mt-2 w-52 rounded-xl border border-slate-200/90 bg-white p-2 shadow-elevated ring-1 ring-slate-900/[0.04] dark:border-slate-600 dark:bg-slate-900 dark:ring-white/[0.06]">
                    {columns.map((column) => {
                      if (column.hideable === false) return null
                      const key = String(column.key)
                      const checked = !hiddenColumns.includes(key)
                      return (
                        <label key={key} className="flex items-center gap-2 rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleColumn(key)}
                          />
                          <span className="truncate">{column.header}</span>
                        </label>
                      )
                    })}
                    <div className="mt-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                      <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">Densité</label>
                      <select
                        value={densityPreference}
                        onChange={(event) => setDensityPreference(event.target.value as typeof densityPreference)}
                        className="select-control w-full rounded-xl px-2 py-2 text-xs text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="compact">Compact</option>
                        <option value="normal">Normal</option>
                        <option value="comfortable">Confort</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
            {typeof totalItems === 'number' && (
              <span className="hidden text-xs text-slate-500 md:inline">Total: {totalItems}</span>
            )}
            {onPerPageChange && (
              <select
                value={perPage}
                onChange={(event) => onPerPageChange(Number(event.target.value))}
                aria-label="Rows per page"
                className="select-control rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              >
                {perPageOptions.map((option) => (
                  <option key={option} value={option}>{option}/page</option>
                ))}
              </select>
            )}
          </div>
        </div>
      )}
      <table className="w-full min-w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-gradient-to-r from-primary-light/95 via-white to-primary-light/95 text-slate-900 shadow-[0_6px_12px_-10px_rgba(15,23,42,0.45)] backdrop-blur dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 dark:text-slate-100 dark:shadow-[0_6px_12px_-10px_rgba(0,0,0,0.75)]">
          <tr>
            {visibleColumns.map((column) => (
              <th
                key={column.header}
                scope="col"
                aria-sort={
                  column.sortable && sortBy === (column.sortKey ?? String(column.key))
                    ? sortDir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : column.sortable
                      ? 'none'
                      : undefined
                }
                className={`${densityClasses} font-semibold whitespace-nowrap`}
              >
                <button
                  type="button"
                  className={`inline-flex items-center gap-1 ${column.sortable ? 'hover:text-primary-dark dark:hover:text-sky-300' : ''}`}
                  onClick={() => handleSort(column)}
                  disabled={!column.sortable || !onSortChange}
                  aria-label={column.sortable ? `Sort by ${column.header}` : undefined}
                >
                  {column.header}
                  {column.sortable && (
                    <ArrowUpDown className={`h-3 w-3 ${sortBy === (column.sortKey ?? String(column.key)) ? 'text-primary-dark dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'}`} />
                  )}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading && Array.from({ length: skeletonRows }).map((_, idx) => (
            <tr key={`skeleton-${idx}`} className="border-t border-slate-100/80 dark:border-slate-800/80">
              {visibleColumns.map((column) => (
                <td key={`skeleton-${idx}-${String(column.key)}`} className={densityClasses}>
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200/70 dark:bg-slate-700/60" />
                </td>
              ))}
            </tr>
          ))}
          {showEmpty && (
            <tr className="border-t border-slate-100/80 dark:border-slate-800/80">
              <td colSpan={visibleColumns.length} className="px-3 py-6 md:px-4">
                {emptyState ?? <EmptyState title="Aucune donnee" subtitle="Ajustez vos filtres ou ajoutez un element." />}
              </td>
            </tr>
          )}
          {!isLoading && !showEmpty && pageRows.map((row, idx) => (
            <Fragment key={String(row.id)}>
              <tr
                className={`border-t border-slate-100/80 transition-colors hover:bg-slate-50/80 focus-within:bg-blue-50/60 focus-within:shadow-sm dark:border-slate-800/80 dark:hover:bg-slate-900/70 dark:focus-within:bg-slate-900/80 ${
                  idx % 2 === 1 ? 'bg-slate-50/30 dark:bg-slate-900/40' : ''
                }`}
              >
                {visibleColumns.map((column) => (
                  <td key={`${row.id}-${String(column.key)}`} className={`${densityClasses} text-slate-700 dark:text-slate-200 break-words`}>
                    {column.render ? column.render(row) : String((row as Record<string, unknown>)[String(column.key)] ?? '')}
                  </td>
                ))}
              </tr>
              {renderExpanded && expandedRowId === row.id && (
                <tr className="border-t border-slate-100/80 dark:border-slate-800/80">
                  <td colSpan={visibleColumns.length} className={`${densityClasses} bg-blue-50/40 dark:bg-slate-900/70`}>
                    {renderExpanded(row)}
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>

      {showPagination && (
        <div className="data-table-pagination flex flex-col gap-3 border-t border-slate-100/80 px-3 py-3 text-xs dark:border-slate-800/80 md:flex-row md:items-center md:justify-between md:px-4">
          <span className="text-slate-500">Page {currentPage} / {totalPages}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-primary/10 text-primary-dark transition hover:bg-primary/20 disabled:opacity-40 dark:bg-primary/25 dark:text-sky-200"
              onClick={() => setPage(1)}
              disabled={currentPage === 1}
              aria-label="First page"
            >
              <ChevronsLeft className="h-3 w-3" />
            </button>
            <button
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-primary/10 text-primary-dark transition hover:bg-primary/20 disabled:opacity-40 dark:bg-primary/25 dark:text-sky-200"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <div className="flex items-center gap-1">
              <input
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value)}
                onBlur={() => {
                  if (!pageInput) return
                  const next = Math.min(Math.max(1, Number(pageInput)), totalPages)
                  if (Number.isFinite(next)) setPage(next)
                  setPageInput('')
                }}
                placeholder={String(currentPage)}
                aria-label="Jump to page"
                className="w-14 rounded-lg border border-slate-200/90 bg-white px-2 py-2 text-center text-xs font-medium text-slate-800 shadow-inner dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <span className="text-slate-400">/ {totalPages}</span>
            </div>
            <button
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-primary/10 text-primary-dark transition hover:bg-primary/20 disabled:opacity-40 dark:bg-primary/25 dark:text-sky-200"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-3 w-3" />
            </button>
            <button
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-primary/10 text-primary-dark transition hover:bg-primary/20 disabled:opacity-40 dark:bg-primary/25 dark:text-sky-200"
              onClick={() => setPage(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Last page"
            >
              <ChevronsRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
