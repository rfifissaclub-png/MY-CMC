import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { AppLayout } from './components/AppLayout'
import { PublicLayout } from './components/PublicLayout'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { RoleGuard } from './routes/RoleGuard'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { NotFoundPage } from './pages/NotFoundPage'
import PageTransition from './components/PageTransition'
import { LoadingSkeleton } from './components/ui/LoadingSkeleton'
import { Error500Page } from './pages/Error500Page'
import { publicRoutes } from './router/publicRoutes'
import { features } from './config/features'

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const AnnouncementsPage = lazy(() => import('./pages/AnnouncementsPage').then((m) => ({ default: m.AnnouncementsPage })))
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })))
const TicketsPage = lazy(() => import('./pages/TicketsPage').then((m) => ({ default: m.TicketsPage })))
const DocumentsPage = lazy(() => import('./pages/DocumentsPage').then((m) => ({ default: m.DocumentsPage })))
const AttendancePage = lazy(() => import('./pages/AttendancePage').then((m) => ({ default: m.AttendancePage })))
const GradesPage = lazy(() => import('./pages/GradesPage').then((m) => ({ default: m.GradesPage })))
const PvPage = lazy(() => import('./pages/PvPage').then((m) => ({ default: m.PvPage })))
const AttestationsPage = lazy(() => import('./pages/AttestationsPage').then((m) => ({ default: m.AttestationsPage })))
const AnnouncementDetailPage = lazy(() => import('./pages/AnnouncementDetailPage').then((m) => ({ default: m.AnnouncementDetailPage })))
const TicketDetailPage = lazy(() => import('./pages/TicketDetailPage').then((m) => ({ default: m.TicketDetailPage })))
const ImportPage = lazy(() => import('./pages/admin/ImportPage').then((m) => ({ default: m.ImportPage })))
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })))
const MediaLibraryPage = lazy(() => import('./pages/admin/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage })))
const PublicNewsPage = lazy(() => import('./pages/admin/PublicNewsPage').then((m) => ({ default: m.PublicNewsPage })))
const PublicContentPage = lazy(() => import('./pages/admin/PublicContentPage').then((m) => ({ default: m.PublicContentPage })))
const CampusResourcesPage = lazy(() => import('./pages/campus/ResourcesPage').then((m) => ({ default: m.ResourcesPage })))
const CampusReservationsPage = lazy(() => import('./pages/campus/ReservationsPage').then((m) => ({ default: m.ReservationsPage })))
const CampusIncidentsPage = lazy(() => import('./pages/campus/IncidentsPage').then((m) => ({ default: m.IncidentsPage })))
const PublicHomePage = lazy(() => import('./pages/public/HomePage').then((m) => ({ default: m.HomePage })))
const ProgramsPage = lazy(() => import('./pages/public/ProgramsPage').then((m) => ({ default: m.ProgramsPage })))
const NewsPage = lazy(() => import('./pages/public/NewsPage').then((m) => ({ default: m.NewsPage })))
const NewsDetailPage = lazy(() => import('./pages/public/NewsDetailPage').then((m) => ({ default: m.NewsDetailPage })))
const FaqPage = lazy(() => import('./pages/public/FaqPage').then((m) => ({ default: m.FaqPage })))
const ContactPage = lazy(() => import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage })))
const AboutPage = lazy(() => import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage })))
const AdmissionsPage = lazy(() => import('./pages/public/AdmissionsPage').then((m) => ({ default: m.AdmissionsPage })))
const GalleryPage = lazy(() => import('./pages/public/GalleryPage').then((m) => ({ default: m.GalleryPage })))
const PolesPublicPage = lazy(() => import('./pages/public/PolesPage').then((m) => ({ default: m.PolesPage })))
const PoleCatalogDetailPage = lazy(() =>
  import('./pages/public/PoleCatalogDetailPage').then((m) => ({ default: m.PoleCatalogDetailPage })),
)
const PoleRefDetailPage = lazy(() =>
  import('./pages/public/PoleRefDetailPage').then((m) => ({ default: m.PoleRefDetailPage })),
)
const LearningHubPage = lazy(() => import('./pages/learning/LearningHubPage').then((m) => ({ default: m.LearningHubPage })))
const LearningCoursesPage = lazy(() => import('./pages/learning/LearningCoursesPage').then((m) => ({ default: m.LearningCoursesPage })))
const LearningCourseDetailPage = lazy(() => import('./pages/learning/LearningCourseDetailPage').then((m) => ({ default: m.LearningCourseDetailPage })))
const LearningPathsPage = lazy(() => import('./pages/learning/LearningPathsPage').then((m) => ({ default: m.LearningPathsPage })))
const LearningPathDetailPage = lazy(() => import('./pages/learning/LearningPathDetailPage').then((m) => ({ default: m.LearningPathDetailPage })))
const LearningAssessmentsPage = lazy(() => import('./pages/learning/LearningAssessmentsPage').then((m) => ({ default: m.LearningAssessmentsPage })))
const LearningAssessmentTakePage = lazy(() => import('./pages/learning/LearningAssessmentTakePage').then((m) => ({ default: m.LearningAssessmentTakePage })))
const LearningProfilePage = lazy(() => import('./pages/learning/LearningProfilePage').then((m) => ({ default: m.LearningProfilePage })))
const LearningAssistantPage = lazy(() => import('./pages/learning/LearningAssistantPage').then((m) => ({ default: m.LearningAssistantPage })))
const AdminSettingsPage = lazy(() => import('./pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const AcademicHubPage = lazy(() => import('./pages/academic/AcademicHubPage').then((m) => ({ default: m.AcademicHubPage })))
const AcademicPolesPage = lazy(() => import('./pages/academic/PolesPage').then((m) => ({ default: m.PolesPage })))
const AcademicFilieresPage = lazy(() => import('./pages/academic/FilieresPage').then((m) => ({ default: m.FilieresPage })))
const AcademicGroupesPage = lazy(() => import('./pages/academic/GroupesPage').then((m) => ({ default: m.GroupesPage })))
const AcademicSchedulePage = lazy(() => import('./pages/academic/SchedulePage').then((m) => ({ default: m.SchedulePage })))
const AdminLearningCoursesPage = lazy(() => import('./pages/admin/AdminLearningCoursesPage').then((m) => ({ default: m.AdminLearningCoursesPage })))
const AdminContactMessagesPage = lazy(() => import('./pages/admin/AdminContactMessagesPage').then((m) => ({ default: m.AdminContactMessagesPage })))

function Shell() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

function PublicShell() {
  return (
    <PublicLayout>
      <Outlet />
    </PublicLayout>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        <Suspense fallback={<PageTransition><LoadingSkeleton lines={6} type="card" /></PageTransition>}>
          <Routes>
            <Route element={<PublicShell />}>
              <Route path="/" element={<PageTransition><PublicHomePage /></PageTransition>} />
              <Route path="/programs" element={<PageTransition><ProgramsPage /></PageTransition>} />
              <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
              <Route path="/poles/ref/:identifier" element={<PageTransition><PoleRefDetailPage /></PageTransition>} />
              <Route path="/poles/:slug" element={<PageTransition><PoleCatalogDetailPage /></PageTransition>} />
              <Route path="/poles" element={<PageTransition><PolesPublicPage /></PageTransition>} />
              <Route path="/admissions" element={<PageTransition><AdmissionsPage /></PageTransition>} />
              <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
              <Route path="/news" element={<PageTransition><NewsPage /></PageTransition>} />
              <Route path="/news/:slug" element={<PageTransition><NewsDetailPage /></PageTransition>} />
              <Route path="/faq" element={<PageTransition><FaqPage /></PageTransition>} />
              <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
              <Route path="/legal" element={<PageTransition><LegalPage /></PageTransition>} />
              {publicRoutes.map((route) => (
                <Route key={route.path} path={route.path} element={<PageTransition>{route.element}</PageTransition>} />
              ))}
            </Route>
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
            <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
            <Route path="/reset-password" element={<PageTransition><ResetPasswordPage /></PageTransition>} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Shell />}>
                {/* Dashboard & Profile */}
                <Route path="/dashboard" element={<PageTransition><DashboardPage /></PageTransition>} />
                <Route path="/profile" element={<PageTransition><ProfilePage /></PageTransition>} />

                {/* Announcements & Tickets */}
                <Route path="/announcements" element={<PageTransition><AnnouncementsPage /></PageTransition>} />
                <Route path="/announcements/:id" element={<PageTransition><AnnouncementDetailPage /></PageTransition>} />
                {features.tickets && (
                  <>
                    <Route path="/tickets" element={<PageTransition><TicketsPage /></PageTransition>} />
                    <Route path="/tickets/:id" element={<PageTransition><TicketDetailPage /></PageTransition>} />
                  </>
                )}
                <Route path="/documents" element={<PageTransition><DocumentsPage /></PageTransition>} />
                <Route path="/attendance" element={<PageTransition><AttendancePage /></PageTransition>} />
                <Route path="/grades" element={<PageTransition><GradesPage /></PageTransition>} />
                <Route path="/pvs" element={<PageTransition><PvPage /></PageTransition>} />
                {features.attestations && (
                  <Route path="/attestations" element={<PageTransition><AttestationsPage /></PageTransition>} />
                )}
                <Route path="/campus/resources" element={<PageTransition><CampusResourcesPage /></PageTransition>} />
                <Route path="/campus/reservations" element={<PageTransition><CampusReservationsPage /></PageTransition>} />
                <Route path="/campus/incidents" element={<PageTransition><CampusIncidentsPage /></PageTransition>} />

                {features.learning && (
                  <>
                    <Route path="/learning" element={<PageTransition><LearningHubPage /></PageTransition>} />
                    <Route path="/learning/courses" element={<PageTransition><LearningCoursesPage /></PageTransition>} />
                    <Route path="/learning/courses/:id" element={<PageTransition><LearningCourseDetailPage /></PageTransition>} />
                    <Route path="/learning/paths" element={<PageTransition><LearningPathsPage /></PageTransition>} />
                    <Route path="/learning/paths/:id" element={<PageTransition><LearningPathDetailPage /></PageTransition>} />
                    <Route path="/learning/assessments" element={<PageTransition><LearningAssessmentsPage /></PageTransition>} />
                    <Route path="/learning/assessments/:id" element={<PageTransition><LearningAssessmentTakePage /></PageTransition>} />
                    <Route path="/learning/profile" element={<PageTransition><LearningProfilePage /></PageTransition>} />
                    <Route path="/learning/assistant" element={<PageTransition><LearningAssistantPage /></PageTransition>} />
                  </>
                )}

                {/* Admin Routes */}
                <Route element={<RoleGuard allow={['Admin', 'Direction', 'Chef de pole']} />}>
                  <Route path="/users" element={<PageTransition><UsersPage /></PageTransition>} />
                  <Route path="/admin/import" element={<PageTransition><ImportPage /></PageTransition>} />
                  {features.analytics && (
                    <Route path="/analytics" element={<PageTransition><AnalyticsPage /></PageTransition>} />
                  )}
                  <Route path="/admin/media" element={<PageTransition><MediaLibraryPage /></PageTransition>} />
                  <Route path="/admin/news" element={<PageTransition><PublicNewsPage /></PageTransition>} />
                  <Route path="/admin/content" element={<PageTransition><PublicContentPage /></PageTransition>} />
                  <Route path="/academic" element={<PageTransition><AcademicHubPage /></PageTransition>} />
                  <Route path="/academic/poles" element={<PageTransition><AcademicPolesPage /></PageTransition>} />
                  <Route path="/academic/filieres" element={<PageTransition><AcademicFilieresPage /></PageTransition>} />
                  <Route path="/academic/groupes" element={<PageTransition><AcademicGroupesPage /></PageTransition>} />
                  <Route path="/academic/schedule" element={<PageTransition><AcademicSchedulePage /></PageTransition>} />
                  {features.analytics && (
                    <Route path="/admin/reports" element={<PageTransition><ReportsPage /></PageTransition>} />
                  )}
                </Route>

                <Route element={<RoleGuard allow={['Admin']} />}>
                  <Route path="/admin/settings" element={<PageTransition><AdminSettingsPage /></PageTransition>} />
                  {features.learning && (
                    <Route path="/admin/learning/courses" element={<PageTransition><AdminLearningCoursesPage /></PageTransition>} />
                  )}
                  <Route path="/admin/contact-messages" element={<PageTransition><AdminContactMessagesPage /></PageTransition>} />
                </Route>

                {/* System Pages */}
                <Route path="/403" element={<PageTransition><ForbiddenPage /></PageTransition>} />
                <Route path="/500" element={<PageTransition><Error500Page /></PageTransition>} />
              </Route>
            </Route>

            <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </ErrorBoundary>
  )
}
