import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, setAuthToken, setUnauthorizedHandler } from '../lib/api'
import type { User } from '../types/api'

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setSession: (user: User, token?: string | null) => void
  hasRole: (roles: string[]) => boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'mycmc_user'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      localStorage.removeItem(STORAGE_KEY)
      setAuthToken(null)
      window.location.href = '/login'
    })

    void (async () => {
      if (!user) {
        setLoading(false)
        return
      }

      try {
        const me = await authApi.me()
        setUser(me.data)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(me.data))
      } catch {
        setUser(null)
        localStorage.removeItem(STORAGE_KEY)
        setAuthToken(null)
      } finally {
        setLoading(false)
      }
    })()

    return () => setUnauthorizedHandler(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    login: async (email: string, password: string) => {
      const login = await authApi.login({ email, password })
      setAuthToken(login.data.token)
      setUser(login.data.user)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(login.data.user))
    },
    logout: async () => {
      await authApi.logout()
      setUser(null)
      localStorage.removeItem(STORAGE_KEY)
      setAuthToken(null)
    },
    setSession: (nextUser: User, token?: string | null) => {
      if (token !== undefined) {
        setAuthToken(token)
      }
      setUser(nextUser)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    },
    hasRole: (roles: string[]) => {
      if (!user?.roles?.length) return false
      const names = user.roles.map((r) =>
        (typeof r === 'string' ? r : r.name).toLowerCase(),
      )
      return roles.some((role) => names.includes(role.toLowerCase()))
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
