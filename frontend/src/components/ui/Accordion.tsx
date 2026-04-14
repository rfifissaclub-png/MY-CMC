import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function Accordion({ items }: { items: { title: string; content: React.ReactNode }[] }) {
  const [expanded, setExpanded] = useState<number | null>(null)

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/70">
          <button
            onClick={() => setExpanded(expanded === i ? null : i)}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/80"
          >
            <span className="font-medium text-slate-900 dark:text-white">{item.title}</span>
            <div className={expanded === i ? 'rotate-180 transition-transform duration-200' : 'transition-transform duration-200'}>
              <ChevronDown className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            </div>
          </button>

          {expanded === i && (
            <div className="overflow-hidden border-t border-slate-200/80 dark:border-slate-700/80">
              <div className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{item.content}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default Accordion
