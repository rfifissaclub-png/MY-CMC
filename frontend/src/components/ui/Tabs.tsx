import React, { useState } from 'react'

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-2 dark:border-slate-700/80">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`relative rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
              active === i
                ? 'bg-primary/10 text-primary-dark shadow-sm ring-1 ring-primary/25 dark:bg-slate-800 dark:text-sky-200 dark:ring-sky-500/30'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div key={active} className="mt-4">
        {tabs[active]?.content}
      </div>
    </div>
  )
}

export default Tabs
