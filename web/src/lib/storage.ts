import type { AuthUser } from '@/types'
import type { LocalMonitorRecord } from '@/lib/monitorStore'

const TOKEN_KEY = 'health_monitor_token'
const USER_KEY = 'health_monitor_user'
const MONITORS_KEY = 'health_monitor_monitors'
const AUTO_REFRESH_KEY = 'health_monitor_auto_refresh'

export const authEvents = {
  unauthorized: 'health_monitor:unauthorized',
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function setStoredUser(user: AuthUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

/** Monitor registry scoped to the logged-in account (used when GET /v1/monitors is unavailable). */
function registryKey(): string {
  const user = getStoredUser()
  const scope = user?.id != null ? String(user.id) : user?.email ?? 'default'
  return `${MONITORS_KEY}:${scope}`
}

export function getLocalMonitors(): LocalMonitorRecord[] {
  try {
    const raw = localStorage.getItem(registryKey())
    return raw ? (JSON.parse(raw) as LocalMonitorRecord[]) : []
  } catch {
    return []
  }
}

export function saveLocalMonitors(monitors: LocalMonitorRecord[]): void {
  localStorage.setItem(registryKey(), JSON.stringify(monitors))
}

export function getAutoRefresh(): number {
  try {
    const value = Number(localStorage.getItem(AUTO_REFRESH_KEY) ?? '0')
    return [0, 15, 30, 60].includes(value) ? value : 0
  } catch {
    return 0
  }
}

export function setAutoRefresh(seconds: number): void {
  localStorage.setItem(AUTO_REFRESH_KEY, String(seconds))
}
