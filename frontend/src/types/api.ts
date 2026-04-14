export type Role = {
  id: number
  name: string
}

export type User = {
  id: number
  name: string
  email: string
  phone?: string | null
  status?: string
  is_active?: boolean
  must_reset_password?: boolean
  deactivated_at?: string | null
  created_at?: string
  roles?: Role[] | string[]
  permissions?: string[]
}

export type ApiSuccess<T> = {
  status: 'success'
  message: string
  data: T
}

export type PaginatedCollection<T> = {
  data: T[]
  current_page?: number
  last_page?: number
  per_page?: number
  total?: number
}

export type ApiError = {
  status: 'error'
  message: string
  errors: Record<string, string[]> | null
}

export type Announcement = {
  id: number
  title: string
  body: string
  status: string
  publish_at?: string
  created_at?: string
}

export type Ticket = {
  id: number
  code: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'waiting_user' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high'
  sla_due_at?: string
}

export type DocumentItem = {
  id: number
  title: string
  visibility: string
  mime_type?: string
  created_at?: string
}

export type ModuleItem = {
  id: number
  code?: string
  name?: string
}

export type MediaItem = {
  id: number
  title: string
  description?: string | null
  original_url?: string | null
  optimized_url?: string | null
  is_public?: boolean
  published_at?: string | null
  tags?: string[]
  albums?: string[]
}

export type MediaAlbum = {
  id: number
  name: string
  slug?: string
  description?: string | null
  is_public?: boolean
  media_count?: number | null
}

export type PublicNewsItem = {
  id: number
  title: string
  summary?: string | null
  body?: string | null
  is_published?: boolean
  published_at?: string | null
  cover?: MediaItem | null
}

export type ContentBlock = {
  id: number
  key: string
  title?: string | null
  body?: string | null
  data?: Record<string, any> | null
  is_public?: boolean
}

export type CampusResource = {
  id: number
  type: string
  code?: string | null
  name: string
  location?: string | null
  capacity?: number | null
  is_active?: boolean
}

export type CampusReservation = {
  id: number
  resource_id: number
  resource?: { id: number; name: string; type: string }
  starts_at: string
  ends_at: string
  status: string
  purpose?: string | null
}

export type CampusIncident = {
  id: number
  subject: string
  status: string
  priority: string
  sla_due_at?: string | null
  resource_id?: number | null
  created_at?: string
}

export type CourseModule = {
  id: number
  course_id: number
  title: string
  content_type: string
  content_url?: string | null
  duration_minutes: number
  position: number
  is_required: boolean
  metadata?: Record<string, unknown> | null
}

export type LearningCourse = {
  id: number
  title: string
  summary?: string | null
  description?: string | null
  type: string
  level: string
  duration_minutes: number
  language: string
  rating_avg?: number
  rating_count?: number
  is_active: boolean
  is_published: boolean
  published_at?: string | null
  tags?: string[]
  modules?: CourseModule[]
  cover?: MediaItem | null
}

export type LearningPathItem = {
  id: number
  title: string
  summary?: string | null
  description?: string | null
  level: string
  duration_minutes: number
  is_active: boolean
  is_published: boolean
  published_at?: string | null
  courses?: LearningCourse[]
}

export type SkillQuestion = {
  id: number
  assessment_id: number
  domain: string
  type: string
  question: string
  options?: string[] | null
  weight: number
  position: number
}

export type SkillAssessmentItem = {
  id: number
  title: string
  description?: string | null
  level: string
  is_active: boolean
  questions?: SkillQuestion[]
  created_at?: string
}

export type SkillResult = {
  id: number
  assessment_id: number
  user_id: number
  score: number
  max_score: number
  result?: {
    percentage?: number
    radar?: Record<string, number>
  } | null
  created_at?: string
}

export type ReferencePole = {
  id: number
  code: string
  name: string
  description?: string | null
}

export type ReferenceFiliere = {
  id: number
  pole_id: number
  code: string
  name: string
  level?: string | null
  description?: string | null
}

export type ReferenceGroup = {
  id: number
  filiere_id: number
  academic_year_id: number
  code: string
  name: string
  capacity?: number | null
  description?: string | null
}

export type ReferenceAcademicYear = {
  id: number
  label: string
  start_date?: string
  end_date?: string
  is_active?: boolean
}

export type ScheduleSessionRow = {
  id: number
  group_id: number
  module_id: number
  trainer_id?: number | null
  room_id?: number | null
  starts_at: string
  ends_at: string
  session_type?: string
  status?: string
}

export type ExamSessionRow = {
  id: number
  group_id: number
  module_id: number
  trainer_id?: number | null
  room_id?: number | null
  exam_type?: string
  starts_at: string
  ends_at: string
  coefficient?: number | null
}

export type ContactMessageItem = {
  id: number
  name: string
  email: string
  message: string
  ip?: string | null
  created_at?: string
}

export type LearningProfileData = {
  summary: {
    completed_courses: number
    in_progress_courses: number
    total_courses: number
  }
  resume: {
    course: LearningCourse
    progress_percent: number
    status: string
    last_accessed_at?: string | null
  } | null
  goal: { weekly_minutes: number; weekly_courses: number }
  badges: { id: number; name: string; description?: string | null; icon_path?: string | null }[]
  certifications: { id: number; name: string; description?: string | null; issuer?: string | null }[]
  latest_assessment: SkillResult | null
}
