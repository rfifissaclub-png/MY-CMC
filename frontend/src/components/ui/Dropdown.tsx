import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function Dropdown({
  trigger,
  items,
  align = 'left',
}: {
  trigger: React.ReactNode
  items: { label: string; onClick: () => void; isDanger?: boolean }[]
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-200 hover:bg-slate-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
      >
        {trigger}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className={`absolute top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200/80 bg-white/95 shadow-xl shadow-slate-900/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 ${align === 'right' ? 'right-0' : 'left-0'}`}
          >
            <div className="py-1">
              {items.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    item.onClick()
                    setOpen(false)
                  }}
                  className={`block w-full px-4 py-2 text-left text-sm transition-colors ${
                    item.isDanger
                      ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                      : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Dropdown
