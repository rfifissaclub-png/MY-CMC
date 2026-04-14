import * as Sentry from '@sentry/react'
import { browserTracingIntegration } from '@sentry/browser'

export function initSentry() {
  const enabled = import.meta.env.VITE_SENTRY_ENABLED === 'true'
  const dsn = import.meta.env.VITE_SENTRY_DSN

  if (!enabled || !dsn) return

  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENV || 'local',
    tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    integrations: [browserTracingIntegration()],
  })
}
