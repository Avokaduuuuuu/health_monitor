import axios, { AxiosError, type AxiosInstance } from 'axios'
import { authEvents, getToken } from '@/lib/storage'

const base = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export const API_PREFIX = `${base}/v1`

export const api: AxiosInstance = axios.create({
  baseURL: API_PREFIX,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20_000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    // Backend wraps successful payloads in { code, message, data }.
    const body = response.data
    if (body && typeof body === 'object' && 'code' in body && 'data' in body) {
      response.data = body.data
    }
    return response
  },
  (error: AxiosError<ApiErrorBody>) => {
    const url = error.config?.url ?? ''
    const isLoginAttempt = url.includes('/login')

    if (error.response?.status === 401 && !isLoginAttempt) {
      window.dispatchEvent(new CustomEvent(authEvents.unauthorized))
    }
    return Promise.reject(error)
  },
)

interface ApiErrorBody {
  message?: string
  error?: { detail?: string }
}

/** Returns a human-readable message from the Go backend's error envelope. */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data
    const detail = data?.error?.detail
    if (detail) return detail
    if (data?.message) return data.message
    if (error.code === 'ERR_NETWORK') {
      return 'Cannot reach the API server. Check that the Go backend is running.'
    }
    if (error.code === 'ECONNABORTED') return 'Request timed out.'
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

/** Returns true for "endpoint does not exist" / "method not allowed" responses. */
export function isUnsupportedEndpoint(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  const status = error.response?.status
  return status === 404 || status === 405 || status === 501
}
