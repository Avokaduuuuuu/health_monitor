import { api, isUnsupportedEndpoint } from '@/api/client'
import { normalizeAuthResult, normalizeMonitor, normalizeResults } from '@/api/normalize'
import type { AuthResult, AuthUser, Monitor, MonitorFormValues, MonitorResults } from '@/types'

async function tryFirst<T>(attempts: Array<() => Promise<T>>): Promise<T> {
  let lastError: unknown
  for (const attempt of attempts) {
    try {
      return await attempt()
    } catch (error) {
      lastError = error
      if (!isUnsupportedEndpoint(error)) throw error
    }
  }
  throw lastError
}

export const endpoints = {
  /** Current backend: POST /v1/users/login. SRS fallback: POST /v1/auth/login. */
  async login(email: string, password: string): Promise<AuthResult> {
    const payload = { email, password }
    const data = await tryFirst([
      async () => (await api.post('/users/login', payload)).data,
      async () => (await api.post('/auth/login', payload)).data,
    ])
    return normalizeAuthResult(data, email)
  },

  /** Current backend: POST /v1/users/register. SRS fallback: POST /v1/auth/register. */
  async register(email: string, password: string): Promise<void> {
    const payload = { email, password }
    await tryFirst([
      async () => api.post('/users/register', payload),
      async () => api.post('/auth/register', payload),
    ])
  },

  async getMe(): Promise<AuthUser | null> {
    try {
      const data = (await api.get('/users/me')).data
      return { email: data?.email ?? '', id: data?.id }
    } catch (error) {
      if (isUnsupportedEndpoint(error)) return null
      throw error
    }
  },

  /**
   * Current backend uses camelCase `intervalSec`/`timeoutSec`; the SRS uses snake_case.
   * The backend's Create handler currently returns an empty 200 body.
   */
  async createMonitor(values: MonitorFormValues): Promise<{ id?: number }> {
    const camelPayload = {
      name: values.name,
      url: values.url,
      method: values.method,
      intervalSec: values.intervalSeconds,
      timeoutSec: values.timeoutSeconds,
      isActive: values.isActive,
    }
    const snakePayload = {
      name: values.name,
      url: values.url,
      method: values.method,
      interval_seconds: values.intervalSeconds,
      timeout_seconds: values.timeoutSeconds,
      is_active: values.isActive,
    }
    const data = await tryFirst([
      async () => (await api.post('/monitors/', camelPayload)).data,
      async () => (await api.post('/monitors', snakePayload)).data,
    ])
    if (data && typeof data === 'object' && 'id' in data) {
      return { id: Number(data.id) }
    }
    return {}
  },

  /** Returns null when the backend does not expose GET /v1/monitors yet. */
  async getMonitors(): Promise<Monitor[] | null> {
    try {
      const data = (await api.get('/monitors/')).data
      if (Array.isArray(data)) return data.map(normalizeMonitor)
      if (Array.isArray(data?.monitors)) return data.monitors.map(normalizeMonitor)
      return []
    } catch (error) {
      if (isUnsupportedEndpoint(error)) return null
      throw error
    }
  },

  /**
   * The current Go backend has no monitor list endpoint, but GET /v1/monitors/:id/results
   * enforces ownership and returns 200 for the authenticated user's monitors.
   * Probing IDs lets us discover existing monitors for visual testing.
   */
  async probeMonitorIds(maxId = 40): Promise<number[]> {
    const concurrency = 8
    const found: number[] = []
    for (let start = 1; start <= maxId; start += concurrency) {
      const batch = Array.from(
        { length: Math.min(concurrency, maxId - start + 1) },
        (_, idx) => start + idx,
      )
      const checks = await Promise.all(
        batch.map(async (id) => {
          try {
            await api.get(`/monitors/${id}/results`, { params: { limit: 1 } })
            return id
          } catch {
            return null
          }
        }),
      )
      found.push(...checks.filter((id): id is number => id !== null))
    }
    return found.sort((a, b) => a - b)
  },

  async getResults(monitorId: number, limit: number): Promise<MonitorResults> {
    const data = (await api.get(`/monitors/${monitorId}/results`, { params: { limit } })).data
    return normalizeResults(data, monitorId)
  },

  /** Returns true if the backend handled the update; false if the endpoint is not implemented. */
  async updateMonitor(monitor: Monitor, values: MonitorFormValues): Promise<boolean> {
    const camelPayload = {
      name: values.name,
      url: values.url,
      method: values.method,
      intervalSec: values.intervalSeconds,
      timeoutSec: values.timeoutSeconds,
      isActive: values.isActive,
    }
    const snakePayload = {
      name: values.name,
      url: values.url,
      method: values.method,
      interval_seconds: values.intervalSeconds,
      timeout_seconds: values.timeoutSeconds,
      is_active: values.isActive,
    }
    try {
      await api.put(`/monitors/${monitor.id}`, camelPayload)
      return true
    } catch (error) {
      if (!isUnsupportedEndpoint(error)) throw error
    }
    try {
      await api.put(`/monitors/${monitor.id}/`, snakePayload)
      return true
    } catch (error) {
      if (isUnsupportedEndpoint(error)) return false
      throw error
    }
  },

  /** Returns true if the backend handled the delete; false if the endpoint is not implemented. */
  async deleteMonitor(monitorId: number): Promise<boolean> {
    try {
      await api.delete(`/monitors/${monitorId}`)
      return true
    } catch (error) {
      if (isUnsupportedEndpoint(error)) return false
      throw error
    }
  },
}
