import type { ReactNode } from 'react'

export type PublicRoute = { path: string; element: ReactNode }

// Extension point for future public routes.
export const publicRoutes: PublicRoute[] = []
