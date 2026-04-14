import logoFallback from '../assets/cmc-logo-optimized.svg'
import { brand } from '../config/brand'
import { useState } from 'react'

export function BrandHeader({ variant = 'default' }: { variant?: 'default' | 'sidebar' }) {
  const [logoSrc, setLogoSrc] = useState(brand.logoPath || logoFallback)

  if (variant === 'sidebar') {
    return (
      <div className="shrink-0 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-3.5 shadow-lg shadow-black/20 backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-md ring-1 ring-white/20">
            <img
              src={logoSrc}
              alt=""
              className="h-full w-full object-contain"
              onError={() => setLogoSrc(logoFallback)}
            />
          </div>
          <div className="min-w-0 pt-0.5">
            <p className="truncate text-sm font-bold tracking-tight text-white">{brand.shortName}</p>
            <p className="mt-0.5 line-clamp-2 text-[11px] font-medium leading-snug text-slate-300">{brand.organisationName}</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">{brand.productLine}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/80 p-3.5 shadow-md shadow-slate-900/5 ring-1 ring-slate-900/[0.03] dark:border-slate-700/70 dark:from-slate-800/90 dark:to-slate-900/80 dark:ring-white/5">
      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-600/60">
        <img
          src={logoSrc}
          alt="Logo CMC"
          className="h-full w-full object-contain"
          onError={() => setLogoSrc(logoFallback)}
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-primary-dark dark:text-sky-200">{brand.shortName}</p>
        <p className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">{brand.organisationName}</p>
        <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-500">
          {brand.productLine} · {brand.tagline.split(',')[0]}
        </p>
      </div>
    </div>
  )
}
