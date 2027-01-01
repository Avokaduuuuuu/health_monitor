export type HttpMethod = 'GET' | 'POST' | 'HEAD'

export type MonitorStatus = 'UP' | 'DOWN' | 'PENDING' | 'PAUSED'

export type AutoRefreshSeconds = 0 | 15 | 30 | 60

export interface AuthUser {
  id?: number
  email: string
}

export interface AuthResult {
  accessToken: string
  user: AuthUser
}

export interface Monitor {
  id: number
  name: string
  url: string
  method: HttpMethod
  intervalSeconds: number
  timeoutSeconds: number
  isActive: boolean
  nextCheckAt?: string
  createdAt?: string
  updatedAt?: string
  /** Derived from the latest check results returned by the backend. */
  status: MonitorStatus
  lastCheckAt?: string
  lastStatusCode?: number
  lastLatencyMs?: number
  uptimePercent?: number
  avgLatencyMs?: number
  totalChecks?: number
  /** True when the record only lives in this browser because backend CRUD is unavailable. */
  localOnly?: boolean
}

export interface CheckResult {
  id?: number
  checkedAt: string
  responseTimeMs: number
  statusCode: number
  isUp: boolean
  errorMessage: string
}

export interface MonitorResults {
  monitorId: number
  totalChecks: number
  uptimePercent: number
  avgLatencyMs: number
  /** Newest first (as returned by the backend). */
  results: CheckResult[]
}

export interface MonitorFormValues {
  name: string
  url: string
  method: HttpMethod
  intervalSeconds: number
  timeoutSeconds: number
  isActive: boolean
}
