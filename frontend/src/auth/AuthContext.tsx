import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client'
import type { AuthResponse, User } from '../types'

const TOKEN_KEY = 'inventory_access_token'

interface RegisterInput {
  username: string
  email: string
  password: string
}

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (identity: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const storedToken = localStorage.getItem(TOKEN_KEY)
  const [token, setToken] = useState<string | null>(storedToken)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(storedToken))

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const applyAuth = useCallback((auth: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, auth.access_token)
    setToken(auth.access_token)
    setUser(auth.user)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      setUser(await apiRequest<User>('/users/me', { token }))
    } catch {
      clearSession()
    }
  }, [clearSession, token])

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest<User>('/users/me', { token })
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        if (active) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [clearSession, token])

  const login = useCallback(async (identity: string, password: string) => {
    const auth = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: identity, password }),
    })
    applyAuth(auth)
  }, [applyAuth])

  const register = useCallback(async (input: RegisterInput) => {
    const auth = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    applyAuth(auth)
  }, [applyAuth])

  const logout = useCallback(async () => {
    try {
      if (token) await apiRequest('/auth/logout', { method: 'POST', token })
    } finally {
      clearSession()
    }
  }, [clearSession, token])

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, refreshUser }),
    [user, token, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
