import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { endpoints } from '@/api/endpoints'
import { authEvents, clearToken, getStoredUser, getToken, setStoredUser, setToken } from '@/lib/storage'
import type { AuthUser } from '@/types'

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [token, setAuthToken] = useState<string | null>(() => getToken())
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())

  const logout = useCallback(() => {
    clearToken()
    setAuthToken(null)
    setUser(null)
    queryClient.clear()
    navigate('/login', { replace: true })
  }, [navigate, queryClient])

  useEffect(() => {
    const onUnauthorized = () => {
      if (!getToken()) return
      clearToken()
      setAuthToken(null)
      setUser(null)
      queryClient.clear()
      toast.error('Session expired or unauthorized. Please log in again.')
      navigate('/login', { replace: true })
    }
    window.addEventListener(authEvents.unauthorized, onUnauthorized)
    return () => window.removeEventListener(authEvents.unauthorized, onUnauthorized)
  }, [navigate, queryClient])

  // Fill in user details when a token is restored from storage.
  useEffect(() => {
    if (!token || user?.email) return
    endpoints.getMe().then((me) => {
      if (me) {
        const resolved = { email: me.email || user?.email || '', id: me.id ?? user?.id }
        setStoredUser(resolved)
        setUser(resolved)
      }
    }).catch(() => {
      // 401 is handled by the axios interceptor; ignore transient errors.
    })
  }, [token, user])

  const login = useCallback(async (email: string, password: string) => {
    const result = await endpoints.login(email, password)
    if (!result.accessToken) {
      throw new Error('The server did not return an access token.')
    }
    setToken(result.accessToken)
    setStoredUser(result.user)
    setAuthToken(result.accessToken)
    setUser(result.user)
    queryClient.clear()
  }, [queryClient])

  const register = useCallback(async (email: string, password: string) => {
    await endpoints.register(email, password)
    await login(email, password)
  }, [login])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
