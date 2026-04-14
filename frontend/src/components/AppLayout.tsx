import { Link, NavLink } from 'react-router-dom'
import { useMemo } from 'react'
import {
  Bell,
  FileText,
  Home,
  LogOut,
  Menu,
  Moon,
  Sun,
  Ticket,
  Users,
  ClipboardList,
  GraduationCap,
  FileCheck,
  BadgeCheck,
  UploadCloud,
  Building2,
  CalendarDays,
  Wrench,
  Image,
  Newspaper,
  FileEdit,
  BookOpen,
  Settings,
  LayoutGrid,
  TrendingUp,
  Mail,
  Search,
} from 'lucide-react'
import { BrandHeader } from './BrandHeader'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useEffect, useState, useCallback } from 'react'
import { brand } from '../config/brand'
import { features } from '../config/features'
import { Button } from './ui/Button'
import { useI18n } from '../contexts/I18nContext'
import { usePrefetchCoreData } from '../hooks/usePrefetchCoreData'
import { useRoutePrefetchData } from '../hooks/useRoutePrefetchData'
import { runIdle } from '../utils/runIdle'
import { SkipToContent } from './SkipToContent'
import { CommandPalette } from './CommandPalette'

type NavItem = { to: string; key: string; icon: typeof Home; show: boolean }

function userInitials(name: string | undefined) {
  if (!name?.trim()) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { user, logout, hasRole } = useAuth()
  const staffPlanning = hasRole(['Admin', 'Direction', 'Chef de pole'])
  const isAdmin = hasRole(['Admin'])

  const links: NavItem[] = useMemo(
    () =>
      [
        { to: '/dashboard', key: 'nav.dashboard', icon: Home, show: true },
        { to: '/learning', key: 'nav.learning', icon: BookOpen, show: features.learning },
        { to: '/academic', key: 'nav.academic', icon: LayoutGrid, show: staffPlanning },
        { to: '/announcements', key: 'nav.announcements', icon: Bell, show: true },
        { to: '/tickets', key: 'nav.tickets', icon: Ticket, show: features.tickets },
        { to: '/analytics', key: 'nav.analytics', icon: BadgeCheck, show: staffPlanning && features.analytics },
        { to: '/admin/reports', key: 'nav.reports', icon: TrendingUp, show: staffPlanning && features.analytics },
        { to: '/campus/resources', key: 'nav.campusResources', icon: Building2, show: true },
        { to: '/campus/reservations', key: 'nav.campusReservations', icon: CalendarDays, show: true },
        { to: '/campus/incidents', key: 'nav.campusIncidents', icon: Wrench, show: true },
        { to: '/users', key: 'nav.users', icon: Users, show: staffPlanning },
        { to: '/admin/import', key: 'nav.import', icon: UploadCloud, show: staffPlanning },
        { to: '/admin/media', key: 'nav.media', icon: Image, show: staffPlanning },
        { to: '/admin/news', key: 'nav.news', icon: Newspaper, show: staffPlanning },
        { to: '/admin/content', key: 'nav.content', icon: FileEdit, show: staffPlanning },
        { to: '/admin/learning/courses', key: 'nav.adminLearning', icon: GraduationCap, show: isAdmin && features.learning },
        { to: '/admin/contact-messages', key: 'nav.contactMessages', icon: Mail, show: isAdmin },
        { to: '/admin/settings', key: 'nav.settings', icon: Settings, show: isAdmin },
        { to: '/documents', key: 'nav.documents', icon: FileText, show: true },
        { to: '/attendance', key: 'nav.attendance', icon: ClipboardList, show: true },
        { to: '/grades', key: 'nav.grades', icon: GraduationCap, show: true },
        { to: '/pvs', key: 'nav.pvs', icon: FileCheck, show: true },
        { to: '/attestations', key: 'nav.attestations', icon: BadgeCheck, show: features.attestations },
      ].filter((item) => item.show),
    [staffPlanning, isAdmin, hasRole],
  )
  const { theme, toggle } = useTheme()
  const { t, language, setLanguage } = useI18n()
  const prefetchCoreData = usePrefetchCoreData()
  const prefetchRouteData = useRoutePrefetchData()

  useEffect(() => {
    if (user) {
      runIdle(() => prefetchCoreData())
    }
  }, [user, prefetchCoreData])

  const year = new Date().getFullYear()

  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key !== 'k') return
      const el = e.target as HTMLElement | null
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      setPaletteOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      className={`app-shell min-h-dvh text-[var(--color-text)] dark:text-slate-100 ${language === 'ar' ? 'dir-rtl' : ''}`}
    >
      <SkipToContent />
      <CommandPalette open={paletteOpen} onClose={closePalette} />
      <div className="flex min-h-dvh min-w-0 flex-col md:flex-row app-shell-row">
        {/* Overlay mobile */}
        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm md:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        <aside
          className={`app-sidebar fixed inset-y-0 left-0 z-40 flex max-h-dvh min-h-0 w-[min(100%,19rem)] flex-col overflow-hidden border-r border-white/5 bg-gradient-to-b from-[#0a1528] via-[#0c1e38] to-[#0f2748] p-4 shadow-[4px_0_40px_-8px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-out md:relative md:max-h-dvh md:translate-x-0 md:shadow-none ${
            open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <BrandHeader variant="sidebar" />
          <nav
            className="mt-6 flex min-h-0 flex-1 touch-pan-y flex-col gap-1 overflow-y-auto overscroll-y-contain pb-4 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15"
            aria-label={t('nav.menu')}
          >
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `app-nav-link group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold tracking-tight transition-all duration-200 ${
                    isActive
                      ? 'bg-white/12 text-white shadow-inner shadow-black/20 ring-1 ring-white/10'
                      : 'text-slate-200/95 hover:bg-white/[0.06] hover:text-white'
                  }`
                }
                onClick={() => setOpen(false)}
                onMouseEnter={() => prefetchRouteData(item.to)}
                onFocus={() => prefetchRouteData(item.to)}
                onTouchStart={() => prefetchRouteData(item.to)}
              >
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10 text-slate-100 transition-colors group-hover:bg-white/10 group-hover:ring-white/15">
                  <item.icon className="h-4 w-4 opacity-95" strokeWidth={1.75} />
                </span>
                <span className="truncate">{t(item.key)}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto shrink-0 border-t border-white/10 pt-4 text-[10px] font-medium uppercase tracking-wider text-slate-400">
            {brand.organisationName}
          </div>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-transparent outline-none"
        >
          <header className="app-topbar sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/75 px-4 shadow-sm shadow-slate-900/[0.04] backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/75 md:px-6">
            <div className="app-topbar-left flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Menu"
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
                onClick={() => setOpen((v) => !v)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden min-w-0 items-center gap-3 md:flex">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-700">
                  <img src={brand.logoPath} alt="" className="h-8 w-8 object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">{brand.shortName}</p>
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
                    {brand.organisationName}
                  </p>
                </div>
              </div>
            </div>

            <div className="app-topbar-right flex flex-shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                aria-label={t('palette.open')}
                title={t('palette.open')}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                onClick={openPalette}
              >
                <Search className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                <span className="max-[380px]:hidden">{t('palette.shortcut')}</span>
              </button>
              <button
                type="button"
                aria-label={t('theme.toggle')}
                title={t('theme.toggle')}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                onClick={toggle}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <select
                aria-label={t('lang.label')}
                value={language}
                onChange={(event) => setLanguage(event.target.value as typeof language)}
                className="select-control max-w-[4.5rem] cursor-pointer py-2"
              >
                <option value="fr">FR</option>
                <option value="en">EN</option>
                <option value="ar">AR</option>
              </select>
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 py-1 pl-1 pr-3 dark:border-slate-700 dark:bg-slate-900/60 sm:flex">
                <div
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-sky-600 text-xs font-bold text-white shadow-md shadow-primary/25"
                  aria-hidden
                >
                  {userInitials(user?.name)}
                </div>
                <span className="max-w-[10rem] truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>
              </div>
              <Button variant="danger" size="sm" onClick={() => void logout()} className="shadow-md shadow-red-500/15">
                <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t('nav.logout')}</span>
              </Button>
            </div>
          </header>

          <div className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <div className="mx-auto max-w-[1600px]">
              <div className="app-main-panel p-5 md:p-8 lg:p-10">{children}</div>
            </div>
          </div>

          <footer className="mt-auto border-t border-slate-200/70 bg-white/40 px-4 py-8 backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-950/40 md:px-8">
            <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-6 text-sm md:flex-row">
              <div className="text-center md:text-left">
                <p className="font-bold text-slate-900 dark:text-white">{brand.organisationName}</p>
                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">{t('app.name')}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-700 dark:text-slate-400">
                <Link to="/dashboard" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('nav.dashboard')}
                </Link>
                <Link to="/profile" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('profile.title')}
                </Link>
                <Link to="/legal" className="transition hover:text-primary-dark dark:hover:text-sky-300">
                  {t('legal.link')}
                </Link>
              </div>
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">© {year} {brand.shortName}</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
