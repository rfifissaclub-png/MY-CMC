import axios from 'axios'
import type {
  Announcement,
  ApiSuccess,
  CampusIncident,
  CampusReservation,
  CampusResource,
  ContentBlock,
  LearningCourse,
  LearningPathItem,
  LearningProfileData,
  ReferencePole,
  ReferenceFiliere,
  ReferenceGroup,
  ReferenceAcademicYear,
  ScheduleSessionRow,
  ExamSessionRow,
  ContactMessageItem,
  SkillAssessmentItem,
  SkillResult,
  DocumentItem,
  MediaAlbum,
  MediaItem,
  ModuleItem,
  PaginatedCollection,
  PublicNewsItem,
  Role,
  Ticket,
  User,
} from '../types/api'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090/api/v1'
const apiOrigin = (() => {
  try {
    // strip trailing /api/v1 if present to reach origin for sanctum csrf
    return (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090').replace(/\/api\/?v?\d*$/i, '')
  } catch {
    return 'http://localhost:8090'
  }
})()
const TOKEN_KEY = 'mycmc_token'

let onUnauthorized: (() => void) | null = null

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    localStorage.removeItem(TOKEN_KEY)
    delete api.defaults.headers.common.Authorization
  }
}

const initialToken = localStorage.getItem(TOKEN_KEY)
if (initialToken) {
  api.defaults.headers.common.Authorization = `Bearer ${initialToken}`
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && onUnauthorized) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

export const authApi = {
  login: async (payload: { email: string; password: string }) => {
    // Ensure Sanctum CSRF cookie is present on the API origin
    await axios.get(`${apiOrigin}/sanctum/csrf-cookie`, { withCredentials: true })
    const { data } = await api.post<ApiSuccess<{ token: string; user: User }>>('/auth/login', payload)
    // Sanctum uses cookies; don't set bearer token here. Return the payload as-is.
    return data
  },
  register: async (payload: {
    name: string
    email: string
    password: string
    password_confirmation: string
    phone?: string
    accept_terms: boolean
  }) => {
    await axios.get(`${apiOrigin}/sanctum/csrf-cookie`, { withCredentials: true })
    const { data } = await api.post<
      ApiSuccess<{ token: string | null; user: User; pending_approval: boolean }>
    >('/auth/register', payload)
    return data
  },
  me: async () => {
    const { data } = await api.get<ApiSuccess<User>>('/auth/me')
    return data
  },
  logout: async () => {
    const { data } = await api.post<ApiSuccess<null>>('/auth/logout')
    return data
  },
  logoutAll: async () => {
    const { data } = await api.post<ApiSuccess<null>>('/auth/logout-all')
    return data
  },
  changePassword: async (payload: { current_password: string; new_password: string }) => {
    const { data } = await api.post<ApiSuccess<{ token: string; user: User }>>('/auth/change-password', payload)
    return data
  },
  forgotPassword: async (payload: { email: string }) => {
    const { data } = await api.post<ApiSuccess<null>>('/auth/forgot-password', payload)
    return data
  },
  resetPasswordWithToken: async (payload: {
    email: string
    token: string
    password: string
    password_confirmation: string
  }) => {
    const { data } = await api.post<ApiSuccess<{ token: string; user: User }>>('/auth/reset-password', payload)
    return data
  },
}

export const usersApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<User[] | PaginatedCollection<User>>>('/users', { params })
    return data
  },
  create: async (payload: { name: string; email: string; phone?: string | null; password: string; status: 'active' | 'inactive'; roles?: string[]; group_id?: number; student?: { matricule?: string }; trainer?: { employee_code?: string } }) => {
    const { data } = await api.post<ApiSuccess<User>>('/users', payload)
    return data
  },
  update: async (id: number, payload: { name: string; email: string; phone?: string | null; password?: string; status: 'active' | 'inactive'; roles?: string[]; group_id?: number; student?: { matricule?: string }; trainer?: { employee_code?: string } }) => {
    const { data } = await api.patch<ApiSuccess<User>>(`/users/${id}`, payload)
    return data
  },
  assignRoles: async (id: number, roles: string[]) => {
    const { data } = await api.post<ApiSuccess<User>>(`/users/${id}/roles`, { roles })
    return data
  },
  deactivate: async (id: number) => {
    const { data } = await api.post<ApiSuccess<User>>(`/users/${id}/deactivate`)
    return data
  },
  reactivate: async (id: number) => {
    const { data } = await api.post<ApiSuccess<User>>(`/users/${id}/reactivate`)
    return data
  },
  resetPassword: async (id: number, temporaryPassword?: string) => {
    const { data } = await api.post<ApiSuccess<{ user: User; temporary_password: string }>>(`/users/${id}/reset-password`, {
      temporary_password: temporaryPassword,
    })
    return data
  },
}

export const announcementsApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<Announcement[] | PaginatedCollection<Announcement>>>('/announcements/targeted', { params })
    return data
  },
  markRead: async (id: number) => {
    const { data } = await api.post<ApiSuccess<null>>(`/announcements/${id}/read`)
    return data
  },
  stats: async (id: number) => {
    const { data } = await api.get<ApiSuccess<{ total_reads: number }>>(`/announcements/${id}/stats`)
    return data
  },
}

export const dashboardApi = {
  admin: async () => {
    const { data } = await api.get<ApiSuccess<Record<string, number>>>('/dashboards/admin')
    return data
  },
  direction: async () => {
    const { data } = await api.get<ApiSuccess<Record<string, number>>>('/dashboards/direction')
    return data
  },
  chefPole: async () => {
    const { data } = await api.get<ApiSuccess<Record<string, number>>>('/dashboards/chef-pole')
    return data
  },
  formateur: async () => {
    const { data } = await api.get<ApiSuccess<Record<string, number>>>('/dashboards/formateur')
    return data
  },
  stagiaire: async () => {
    const { data } = await api.get<ApiSuccess<Record<string, number>>>('/dashboards/stagiaire')
    return data
  },
}

export const rbacApi = {
  roles: async () => {
    const { data } = await api.get<ApiSuccess<Role[]>>('/roles')
    return data
  },
}

export const ticketsApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<Ticket[] | PaginatedCollection<Ticket>>>('/tickets', { params })
    return data
  },
  get: async (id: number) => {
    const { data } = await api.get<ApiSuccess<Ticket>>(`/tickets/${id}`)
    return data
  },
  create: async (payload: {
    subject: string
    description: string
    priority: 'low' | 'medium' | 'high'
    category?: string
  }) => {
    const { data } = await api.post<ApiSuccess<Ticket>>('/tickets', payload)
    return data
  },
  transition: async (id: number, status: Ticket['status']) => {
    const { data } = await api.post<ApiSuccess<Ticket>>(`/tickets/${id}/status`, { status })
    return data
  },
  comment: async (id: number, message: string, isInternal = false) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/tickets/${id}/messages`, {
      message,
      is_internal: isInternal,
    })
    return data
  },
}

export const attendanceApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/attendance', { params })
    return data
  },
  submit: async (recordId: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/attendance/${recordId}/submit`)
    return data
  },
  validate: async (recordId: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/attendance/${recordId}/validate`)
    return data
  },
  reject: async (recordId: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/attendance/${recordId}/reject`)
    return data
  },
  submitJustification: async (recordId: number, reason: string) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/attendance/${recordId}/justify`, { reason })
    return data
  },
  submitJustificationWithFile: async (recordId: number, reason: string, file: File) => {
    const form = new FormData()
    form.append('reason', reason)
    form.append('document', file)
    const { data } = await api.post<ApiSuccess<unknown>>(`/attendance/${recordId}/justify`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

export const gradesApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<unknown[] | PaginatedCollection<unknown>>>('/grades', { params })
    return data
  },
  assessments: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<unknown[] | PaginatedCollection<unknown>>>('/assessments', { params })
    return data
  },
  assessmentValidate: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/assessments/${id}/validate`)
    return data
  },
  assessmentPublish: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/assessments/${id}/publish`)
    return data
  },
  gradeValidate: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/grades/${id}/validate`)
    return data
  },
  gradePublish: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/grades/${id}/publish`)
    return data
  },
}

export const documentsApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<DocumentItem[] | PaginatedCollection<DocumentItem>>>('/documents', { params })
    return data
  },
  upload: async (file: File, tags?: string[]) => {
    const formData = new FormData()
    formData.append('file', file)
    if (tags?.length) {
      tags.forEach((tag) => formData.append('tags[]', tag))
    }
    const { data } = await api.post<ApiSuccess<{ url: string; id: number }>>('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  signedUrl: async (id: number) => {
    const { data } = await api.get<ApiSuccess<{ url: string }>>(`/documents/${id}/signed-url`)
    return data
  },
  download: async (id: number) => {
    const signed = await documentsApi.signedUrl(id)
    return signed
  },
}

export const pvApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<unknown[] | PaginatedCollection<unknown>>>('/pvs', { params })
    return data
  },
  signedUrl: async (id: number) => {
    const { data } = await api.get<ApiSuccess<{ url: string }>>(`/pvs/${id}/signed-url`)
    return data
  },
  download: async (id: number) => {
    return pvApi.signedUrl(id)
  },
}

export const attestationsApi = {
  byTicket: async (ticketId: number) => {
    const { data } = await api.get<ApiSuccess<unknown>>(`/tickets/${ticketId}/attestation`)
    return data
  },
  generate: async (ticketId: number, payload?: { template_code?: string; purpose?: string; academic_year?: string }) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/tickets/${ticketId}/attestation/generate`, payload ?? {})
    return data
  },
  upload: async (ticketId: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<ApiSuccess<unknown>>(`/tickets/${ticketId}/attestation/upload`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  issue: async (ticketId: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/tickets/${ticketId}/attestation/issue`)
    return data
  },
  signedUrl: async (id: number) => {
    const { data } = await api.get<ApiSuccess<{ url: string }>>(`/attestations/${id}/signed-url`)
    return data
  },
  download: async (id: number) => {
    return attestationsApi.signedUrl(id)
  },
}

export const academicApi = {
  poles: async () => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/poles')
    return data
  },
  academicYears: async () => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/academic-years')
    return data
  },
  filieres: async (poleId?: number) => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/filieres', {
      params: poleId ? { pole_id: poleId } : {},
    })
    return data
  },
  groupes: async (filiereId?: number) => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/groups', {
      params: filiereId ? { filiere_id: filiereId } : {},
    })
    return data
  },
  modules: async (filiereId?: number) => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/modules', {
      params: filiereId ? { filiere_id: filiereId } : {},
    })
    return data
  },
  affectations: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/teaching-assignments', { params })
    return data
  },
}

export const modulesApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ModuleItem[] | PaginatedCollection<ModuleItem>>>('/modules', { params })
    return data
  },
}

export const scheduleApi = {
  sessions: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ScheduleSessionRow[] | PaginatedCollection<ScheduleSessionRow>>>('/sessions', { params })
    return data
  },
  exams: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ExamSessionRow[] | PaginatedCollection<ExamSessionRow>>>('/exams', { params })
    return data
  },
}

export const reportsApi = {
  dashboard: async (type: 'global' | 'filiere' | 'groupe' | 'pole' | 'year', scopeId?: number, period?: 'monthly' | 'semester') => {
    const { data } = await api.get<ApiSuccess<unknown>>(`/reports/dashboard/${type}`, {
      params: {
        ...(scopeId ? { scope_id: scopeId } : {}),
        ...(period ? { period } : {}),
      },
    })
    return data
  },
  export: async (format: 'pdf' | 'excel', reportType: string, scopeId?: number, period?: 'monthly' | 'semester') => {
    const { data } = await api.post<ApiSuccess<{ url: string }>>('/reports/export', {
      format,
      report_type: reportType,
      scope_id: scopeId,
      period,
    })
    return data
  },
  exportFiliereDetail: async (format: 'pdf' | 'excel', filiereId: number) => {
    const { data } = await api.post<ApiSuccess<{ url: string }>>('/reports/export-filiere', {
      format,
      filiere_id: filiereId,
    })
    return data
  },
}

export const adminApi = {
  importUsers: async (file: File, type: 'student' | 'trainer', mode: 'dry-run' | 'confirm') => {
    const form = new FormData()
    form.append('file', file)
    form.append('type', type)
    form.append('mode', mode)
    const { data } = await api.post<ApiSuccess<any>>('/admin/import/users', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

export const campusApi = {
  resources: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<CampusResource[] | PaginatedCollection<CampusResource>>>('/campus/resources', { params })
    return data
  },
  createResource: async (payload: Record<string, unknown>) => {
    const { data } = await api.post<ApiSuccess<unknown>>('/campus/resources', payload)
    return data
  },
  updateResource: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await api.patch<ApiSuccess<unknown>>(`/campus/resources/${id}`, payload)
    return data
  },
  reservations: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<CampusReservation[] | PaginatedCollection<CampusReservation>>>('/campus/reservations', { params })
    return data
  },
  createReservation: async (payload: Record<string, unknown>) => {
    const { data } = await api.post<ApiSuccess<unknown>>('/campus/reservations', payload)
    return data
  },
  approveReservation: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/reservations/${id}/approve`)
    return data
  },
  rejectReservation: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/reservations/${id}/reject`)
    return data
  },
  cancelReservation: async (id: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/reservations/${id}/cancel`)
    return data
  },
  incidents: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<CampusIncident[] | PaginatedCollection<CampusIncident>>>('/campus/incidents', { params })
    return data
  },
  createIncident: async (payload: Record<string, unknown>) => {
    const { data } = await api.post<ApiSuccess<unknown>>('/campus/incidents', payload)
    return data
  },
  updateIncidentStatus: async (id: number, status: string) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/incidents/${id}/status`, { status })
    return data
  },
  assignIncident: async (id: number, assignedTo: number) => {
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/incidents/${id}/assign`, { assigned_to: assignedTo })
    return data
  },
  uploadIncidentAttachment: async (id: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<ApiSuccess<unknown>>(`/campus/incidents/${id}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  incidentAttachmentSignedUrl: async (id: number) => {
    const { data } = await api.get<ApiSuccess<{ url: string }>>(`/campus/incidents/attachments/${id}/signed-url`)
    return data
  },
}

export const settingsApi = {
  permissionsMatrix: async () => {
    const { data } = await api.get<ApiSuccess<unknown>>('/settings/permissions-matrix')
    return data
  },
  health: async () => {
    const { data } = await api.get<ApiSuccess<{ status: string }>>('/health')
    return data
  },
  ready: async () => {
    const { data } = await api.get<ApiSuccess<{ ready: boolean }>>('/ready')
    return data
  },
}

export const publicApi = {
  media: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<MediaItem[] | PaginatedCollection<MediaItem>>>('/public/media', { params })
    return data
  },
  albums: async () => {
    const { data } = await api.get<ApiSuccess<MediaAlbum[]>>('/public/media/albums')
    return data
  },
  news: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<PublicNewsItem[] | PaginatedCollection<PublicNewsItem>>>('/public/news', { params })
    return data
  },
  newsDetail: async (idOrSlug: string | number) => {
    const { data } = await api.get<ApiSuccess<PublicNewsItem>>(`/public/news/${idOrSlug}`)
    return data
  },
  poles: async () => {
    const { data } = await api.get<ApiSuccess<unknown[]>>('/public/poles')
    return data
  },
  pole: async (identifier: string | number) => {
    const id = encodeURIComponent(String(identifier))
    const { data } = await api.get<ApiSuccess<unknown>>(`/public/poles/${id}`)
    return data
  },
  content: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ContentBlock[]>>('/public/content', { params })
    return data
  },
}

export const mediaApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<MediaItem[] | PaginatedCollection<MediaItem>>>('/media', { params })
    return data
  },
  albums: async () => {
    const { data } = await api.get<ApiSuccess<MediaAlbum[]>>('/media/albums')
    return data
  },
  upload: async (payload: { title: string; file: File; description?: string; is_public?: boolean; tags?: string[]; albums?: string[] }) => {
    const form = new FormData()
    form.append('title', payload.title)
    if (payload.description) form.append('description', payload.description)
    form.append('file', payload.file)
    if (typeof payload.is_public === 'boolean') form.append('is_public', String(payload.is_public))
    payload.tags?.forEach((t) => form.append('tags[]', t))
    payload.albums?.forEach((a) => form.append('albums[]', a))
    const { data } = await api.post<ApiSuccess<MediaItem>>('/media', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
  update: async (id: number, payload: Partial<MediaItem>) => {
    const { data } = await api.patch<ApiSuccess<MediaItem>>(`/media/${id}`, payload)
    return data
  },
  remove: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/media/${id}`)
    return data
  },
}

export const newsAdminApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<PublicNewsItem[] | PaginatedCollection<PublicNewsItem>>>('/news', { params })
    return data
  },
  create: async (payload: { title: string; summary?: string; body: string; cover_media_id?: number; is_published?: boolean; published_at?: string }) => {
    const { data } = await api.post<ApiSuccess<PublicNewsItem>>('/news', payload)
    return data
  },
  update: async (id: number, payload: Partial<PublicNewsItem> & { cover_media_id?: number }) => {
    const { data } = await api.patch<ApiSuccess<PublicNewsItem>>(`/news/${id}`, payload)
    return data
  },
  remove: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/news/${id}`)
    return data
  },
}

export const contentBlocksApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ContentBlock[] | PaginatedCollection<ContentBlock>>>('/content-blocks', { params })
    return data
  },
  create: async (payload: {
    key: string
    title?: string | null
    body?: string | null
    data?: Record<string, unknown> | null
    is_public?: boolean
  }) => {
    const { data } = await api.post<ApiSuccess<ContentBlock>>('/content-blocks', payload)
    return data
  },
  update: async (id: number, payload: { title?: string; body?: string; data?: Record<string, unknown>; is_public?: boolean }) => {
    const { data } = await api.patch<ApiSuccess<ContentBlock>>(`/content-blocks/${id}`, payload)
    return data
  },
}

export const learningApi = {
  courses: async (params?: Record<string, string | number | boolean>) => {
    const { data } = await api.get<ApiSuccess<LearningCourse[] | PaginatedCollection<LearningCourse>>>('/learning/courses', { params })
    return data
  },
  course: async (id: number) => {
    const { data } = await api.get<ApiSuccess<LearningCourse>>(`/learning/courses/${id}`)
    return data
  },
  searchCourses: async (q: string, params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<LearningCourse[] | PaginatedCollection<LearningCourse>>>('/learning/search', {
      params: { q, ...params },
    })
    return data
  },
  paths: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<LearningPathItem[] | PaginatedCollection<LearningPathItem>>>('/learning/paths', { params })
    return data
  },
  path: async (id: number) => {
    const { data } = await api.get<ApiSuccess<LearningPathItem>>(`/learning/paths/${id}`)
    return data
  },
  assessments: async (params?: Record<string, string | number | boolean>) => {
    const { data } = await api.get<ApiSuccess<SkillAssessmentItem[] | PaginatedCollection<SkillAssessmentItem>>>('/learning/assessments', {
      params,
    })
    return data
  },
  assessment: async (id: number, includeQuestions = false) => {
    const { data } = await api.get<ApiSuccess<SkillAssessmentItem>>(`/learning/assessments/${id}`, {
      params: includeQuestions ? { include_questions: 1 } : {},
    })
    return data
  },
  submitAssessment: async (id: number, answers: { question_id: number; answer: unknown }[]) => {
    const { data } = await api.post<ApiSuccess<SkillResult>>(`/learning/assessments/${id}/submit`, { answers })
    return data
  },
  profile: async () => {
    const { data } = await api.get<ApiSuccess<LearningProfileData>>('/learning/profile')
    return data
  },
  updateGoal: async (payload: { weekly_minutes?: number; weekly_courses?: number }) => {
    const { data } = await api.patch<ApiSuccess<{ weekly_minutes: number; weekly_courses: number }>>('/learning/profile/goal', payload)
    return data
  },
  updateProgress: async (payload: {
    course_id: number
    module_id?: number | null
    progress_percent: number
    status: 'not_started' | 'in_progress' | 'completed'
  }) => {
    const { data } = await api.post<ApiSuccess<unknown>>('/learning/progress', payload)
    return data
  },
  recommendations: async () => {
    const { data } = await api.get<ApiSuccess<LearningCourse[]>>('/learning/recommendations')
    return data
  },
  assistant: async (question: string) => {
    const { data } = await api.post<ApiSuccess<{ question: string; message: string; suggestions: LearningCourse[] }>>('/learning/assistant', {
      question,
    })
    return data
  },
  createCourse: async (payload: Record<string, unknown>) => {
    const { data } = await api.post<ApiSuccess<LearningCourse>>('/learning/courses', payload)
    return data
  },
  updateCourse: async (id: number, payload: Record<string, unknown>) => {
    const { data } = await api.patch<ApiSuccess<LearningCourse>>(`/learning/courses/${id}`, payload)
    return data
  },
  deleteCourse: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/learning/courses/${id}`)
    return data
  },
}

export const referenceApi = {
  poles: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ReferencePole[] | PaginatedCollection<ReferencePole>>>('/poles', { params })
    return data
  },
  poleCreate: async (payload: { code: string; name: string; description?: string | null }) => {
    const { data } = await api.post<ApiSuccess<ReferencePole>>('/poles', payload)
    return data
  },
  poleUpdate: async (id: number, payload: { code: string; name: string; description?: string | null }) => {
    const { data } = await api.patch<ApiSuccess<ReferencePole>>(`/poles/${id}`, payload)
    return data
  },
  poleDelete: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/poles/${id}`)
    return data
  },
  filieres: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ReferenceFiliere[] | PaginatedCollection<ReferenceFiliere>>>('/filieres', { params })
    return data
  },
  filiereCreate: async (payload: {
    pole_id: number
    code: string
    name: string
    level?: string | null
    description?: string | null
  }) => {
    const { data } = await api.post<ApiSuccess<ReferenceFiliere>>('/filieres', payload)
    return data
  },
  filiereUpdate: async (
    id: number,
    payload: {
      pole_id: number
      code: string
      name: string
      level?: string | null
      description?: string | null
    },
  ) => {
    const { data } = await api.patch<ApiSuccess<ReferenceFiliere>>(`/filieres/${id}`, payload)
    return data
  },
  filiereDelete: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/filieres/${id}`)
    return data
  },
  groups: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ReferenceGroup[] | PaginatedCollection<ReferenceGroup>>>('/groups', { params })
    return data
  },
  groupCreate: async (payload: {
    filiere_id: number
    academic_year_id: number
    code: string
    name: string
    capacity?: number | null
    description?: string | null
  }) => {
    const { data } = await api.post<ApiSuccess<ReferenceGroup>>('/groups', payload)
    return data
  },
  groupUpdate: async (
    id: number,
    payload: {
      filiere_id: number
      academic_year_id: number
      code: string
      name: string
      capacity?: number | null
      description?: string | null
    },
  ) => {
    const { data } = await api.patch<ApiSuccess<ReferenceGroup>>(`/groups/${id}`, payload)
    return data
  },
  groupDelete: async (id: number) => {
    const { data } = await api.delete<ApiSuccess<null>>(`/groups/${id}`)
    return data
  },
  academicYears: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ReferenceAcademicYear[] | PaginatedCollection<ReferenceAcademicYear>>>('/academic-years', {
      params,
    })
    return data
  },
}

export const adminContactApi = {
  list: async (params?: Record<string, string | number>) => {
    const { data } = await api.get<ApiSuccess<ContactMessageItem[] | PaginatedCollection<ContactMessageItem>>>('/admin/contact-messages', {
      params,
    })
    return data
  },
}

export const publicContactApi = {
  submit: async (payload: { name: string; email: string; message: string }) => {
    const { data } = await api.post<ApiSuccess<null>>('/public/contact', payload)
    return data
  },
}
