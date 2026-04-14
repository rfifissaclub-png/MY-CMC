import type React from 'react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { brand } from '../config/brand'
import { Button } from './ui/Button'
import { useI18n } from '../contexts/I18nContext'
import { useTheme } from '../contexts/ThemeContext'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useRoutePrefetchData } from '../hooks/useRoutePrefetchData'
import { runIdle } from '../utils/runIdle'
import { features } from '../config/features'
import { SkipToContent } from './SkipToContent'
import { BackToTop } from './BackToTop'
import { motion, AnimatePresence } from 'framer-motion'

const publicLinks = [
  { to: '/', key: 'public.home' },
  { to: '/about', key: 'public.about' },
  { to: '/poles', key: 'public.poles' },
  { to: '/admissions', key: 'public.admissions' },
  { to: '/programs', key: 'public.programs' },
  { to: '/gallery', key: 'public.gallery' },
  { to: '/news', key: 'public.news' },
  { to: '/faq', key: 'public.faq' },
  { to: '/contact', key: 'public.contact' },
]

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { t, language, setLanguage } = useI18n()
  const { theme, toggle } = useTheme()
  const prefetchRouteData = useRoutePrefetchData()
  const [mobileOpen, setMobileOpen] = useState(false)
  const year = new Date().getFullYear()

  useEffect(() => {
    runIdle(() => prefetchRouteData('/'))
  }, [prefetchRouteData])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <div
      className={`flex min-h-dvh min-w-0 flex-col bg-[var(--color-surface)] text-slate-900 dark:text-slate-100 ${language === 'ar' ? 'dir-rtl' : ''}`}
    >
      <SkipToContent />
      <header className="public-header-bar sticky top-0 z-50 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/25">
        <div className="h-1 w-full bg-gradient-to-r from-[#0a1528] via-primary to-sky-500" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <Link to="/" className="group flex min-w-0 items-center gap-3" onClick={() => setMobileOpen(false)}>
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-md ring-2 ring-slate-200/90 transition group-hover:ring-primary/35 dark:bg-slate-950 dark:ring-slate-500/80 dark:group-hover:ring-sky-500/40">
              <img src={brand.logoPath} alt={`${brand.shortName}`} className="h-9 w-9 object-contain" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">{brand.shortName}</div>
              <div className="truncate text-[11px] font-semibold text-[var(--color-text-muted)]">{brand.organisationName}</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-[13px] font-semibold tracking-tight transition-colors duration-200 ${
                    isActive
                      ? 'bg-[var(--public-nav-active-bg)] text-[var(--public-nav-active-fg)] shadow-sm ring-1 ring-[var(--public-nav-active-ring)]'
                      : 'text-[var(--public-nav-link)] hover:bg-[var(--public-nav-link-hover-bg)] hover:text-[var(--public-nav-link-hover-fg)]'
                  }`
                }
                onMouseEnter={() => prefetchRouteData(item.to)}
                onFocus={() => prefetchRouteData(item.to)}
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label={t('theme.toggle')}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] shadow-sm transition hover:border-[var(--color-border-strong)] hover:bg-slate-50 hover:text-[var(--color-navy-950)] dark:bg-slate-900/90 dark:text-[var(--color-text-secondary)] dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={toggle}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <select
              aria-label={t('lang.label')}
              value={language}
              onChange={(event) => setLanguage(event.target.value as typeof language)}
              className="select-control hidden cursor-pointer sm:block"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
            {features.registration && (
              <Link
                to="/register"
                className="hidden text-sm font-bold text-[var(--public-nav-link)] transition hover:text-[var(--public-nav-link-hover-fg)] sm:block"
              >
                {t('login.createAccount')}
              </Link>
            )}
            <Link to="/login" className="hidden sm:block">
              <Button size="sm">{t('public.access')}</Button>
            </Link>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-navy-950)] shadow-sm transition hover:border-[var(--color-border-strong)] hover:bg-slate-50 lg:hidden dark:bg-slate-900/90 dark:text-[var(--color-text)] dark:hover:bg-slate-800"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.button
                type="button"
                aria-label="Fermer"
                className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
              />
              <motion.nav
                className="fixed inset-x-0 top-[calc(4.5rem+4px)] z-40 mx-4 max-h-[min(75dvh,calc(100dvh-5.5rem))] touch-pan-y overflow-y-auto overscroll-y-contain rounded-2xl border border-[var(--color-border)] bg-white/98 p-3 shadow-elevated backdrop-blur-xl dark:bg-slate-900/98 lg:hidden"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                aria-label={t('public.nav.mobile')}
              >
                <div className="flex flex-col gap-1">
                  {publicLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `rounded-xl px-4 py-3 text-sm font-semibold ${
                          isActive
                            ? 'bg-[var(--public-nav-active-bg)] text-[var(--public-nav-active-fg)] ring-1 ring-[var(--public-nav-active-ring)]'
                            : 'text-[var(--public-nav-link)] hover:bg-[var(--public-nav-link-hover-bg)] hover:text-[var(--public-nav-link-hover-fg)]'
                        }`
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  ))}
                  <select
                    aria-label={t('lang.label')}
                    value={language}
                    onChange={(event) => setLanguage(event.target.value as typeof language)}
                    className="select-control mt-2 w-full"
                  >
                    <option value="fr">FR</option>
                    <option value="en">EN</option>
                    <option value="ar">AR</option>
                  </select>
                  {features.registration && (
                    <Link
                      to="/register"
                      className="mt-2 block rounded-xl px-4 py-3 text-center text-sm font-bold text-[var(--public-nav-link)] hover:bg-[var(--public-nav-link-hover-bg)]"
                      onClick={() => setMobileOpen(false)}
                    >
                      {t('login.createAccount')}
                    </Link>
                  )}
                  <Link to="/login" className="mt-2 block" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">{t('public.access')}</Button>
                  </Link>
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-8 outline-none md:px-8 md:py-12"
      >
        <div className="public-main-panel p-6 md:p-10">{children}</div>
      </main>

      <footer className="border-t border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-slate-100/95 py-14 dark:border-slate-800/80 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-12 md:gap-10 md:px-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={brand.logoPath}
                alt={`${brand.shortName} — ${brand.organisationName}`}
                className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain shadow-md ring-2 ring-slate-200/90 dark:bg-slate-950 dark:ring-slate-500/70"
              />
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{brand.shortName}</span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary-dark dark:text-sky-300">{brand.productLine}</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold leading-relaxed text-[var(--color-text-secondary)]">{brand.organisationName}</p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--color-text-muted)]">{t('public.footer')}</p>
            <p className="mt-3 text-xs leading-relaxed text-[var(--color-text-muted)]">{t('public.footer.networkLine')}</p>
          </div>
          <div className="md:col-span-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{t('public.footer.section.links')}</p>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-[var(--color-text-secondary)]">
              <li>
                <Link to="/legal" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('legal.link')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('public.contact')}
                </Link>
              </li>
              <li>
                <a href={`mailto:${brand.support.email}`} className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {brand.support.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="md:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">{t('public.footer.section.portal')}</p>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-[var(--color-text-secondary)]">
              <li>
                <a href={brand.mywayUrl} target="_blank" rel="noreferrer" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('public.footer.myway')}
                </a>
              </li>
              <li>
                <a href={brand.social.website} target="_blank" rel="noreferrer" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  ofppt.ma
                </a>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('public.access')}
                </Link>
              </li>
            </ul>
            <p className="mt-8 text-xs font-medium text-[var(--color-text-muted)] md:text-right">
              © {year} {brand.shortName} — {brand.organisationName}
            </p>
            <p className="mt-2 text-[11px] leading-snug text-[var(--color-text-subtle)] md:text-right">{brand.tagline}</p>
          </div>
        </div>
      </footer>
      <BackToTop />
    </div>
  )
}
