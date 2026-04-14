import type { features } from './features'

export type AppSearchRoute = {
  path: string
  labelKey: string
  feature?: keyof typeof features
  /** Si défini, au moins un de ces rôles est requis (insensible à la casse côté UI). */
  roles?: string[]
}

/**
 * Pages accessibles depuis la palette de navigation (recherche rapide).
 * Les entrées avec `roles` sont masquées si l’utilisateur n’a aucun de ces rôles.
 */
export const APP_SEARCH_ROUTES: AppSearchRoute[] = [
  { path: '/dashboard', labelKey: 'nav.dashboard' },
  { path: '/profile', labelKey: 'profile.title' },
  { path: '/announcements', labelKey: 'nav.announcements' },
  { path: '/documents', labelKey: 'nav.documents' },
  { path: '/attendance', labelKey: 'nav.attendance' },
  { path: '/grades', labelKey: 'nav.grades' },
  { path: '/pvs', labelKey: 'nav.pvs' },
  { path: '/campus/resources', labelKey: 'nav.campusResources' },
  { path: '/campus/reservations', labelKey: 'nav.campusReservations' },
  { path: '/campus/incidents', labelKey: 'nav.campusIncidents' },
  { path: '/tickets', labelKey: 'nav.tickets', feature: 'tickets' },
  { path: '/learning', labelKey: 'nav.learning', feature: 'learning' },
  { path: '/learning/courses', labelKey: 'learning.nav.courses', feature: 'learning' },
  { path: '/learning/paths', labelKey: 'learning.nav.paths', feature: 'learning' },
  { path: '/learning/assessments', labelKey: 'learning.nav.assessments', feature: 'learning' },
  { path: '/learning/profile', labelKey: 'learning.nav.profile', feature: 'learning' },
  { path: '/learning/assistant', labelKey: 'learning.nav.assistant', feature: 'learning' },
  { path: '/users', labelKey: 'nav.users', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/academic', labelKey: 'nav.academic', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/academic/poles', labelKey: 'academic.poles.title', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/academic/filieres', labelKey: 'academic.filieres.title', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/academic/groupes', labelKey: 'academic.groupes.title', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/academic/schedule', labelKey: 'academic.schedule.title', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/import', labelKey: 'nav.import', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/media', labelKey: 'nav.media', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/news', labelKey: 'nav.news', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/content', labelKey: 'nav.content', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/analytics', labelKey: 'nav.analytics', feature: 'analytics', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/reports', labelKey: 'nav.reports', feature: 'analytics', roles: ['Admin', 'Direction', 'Chef de pole'] },
  { path: '/admin/settings', labelKey: 'nav.settings', roles: ['Admin'] },
  { path: '/admin/learning/courses', labelKey: 'nav.adminLearning', feature: 'learning', roles: ['Admin'] },
  { path: '/admin/contact-messages', labelKey: 'nav.contactMessages', roles: ['Admin'] },
  { path: '/attestations', labelKey: 'nav.attestations', feature: 'attestations' },
]
