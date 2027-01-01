import type { AuthResult, CheckResult, HttpMethod, Monitor, MonitorResults, MonitorStatus } from '@/types'

type Dict = Record<string, unknown>

function asDict(value: unknown): Dict {
  return value && typeof value === 'object' ? (value as Dict) : {}
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : value == null ? fallback : String(value)
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function bool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return value.toLowerCase() === 'true'
  return fallback
}

function isoDate(value: unknown): string | undefined {
  if (value == null || value === '') return undefined
  const date = new Date(str(value))
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

function pick(dict: Dict, ...keys: string[]): unknown {
  for (const key of keys) {
    if (dict[key] != null) return dict[key]
  }
  return undefined
}

export function normalizeAuthResult(raw: unknown, fallbackEmail = ''): AuthResult {
  const dict = asDict(raw)
  return {
    accessToken: str(dict.accessToken ?? dict.access_token ?? dict.token),
    user: {
      id: dict.id != null ? num(dict.id) : undefined,
      email: str(dict.email ?? dict.username, fallbackEmail),
    },
  }
}

export function normalizeCheckResult(raw: unknown): CheckResult {
  const dict = asDict(raw)
  return {
    id: dict.id != null ? num(dict.id) : undefined,
    checkedAt: isoDate(pick(dict, 'checkedAt', 'checked_at')) ?? new Date().toISOString(),
    responseTimeMs: num(pick(dict, 'responseTimeMs', 'response_time_ms', 'latency_ms')),
    statusCode: num(pick(dict, 'statusCode', 'status_code')),
    isUp: bool(pick(dict, 'isUp', 'is_up')),
    errorMessage: str(pick(dict, 'errorMessage', 'error_message')),
  }
}

export function normalizeResults(raw: unknown, monitorId: number): MonitorResults {
  // Some backends return a bare array of check results instead of a summary object.
  if (Array.isArray(raw)) {
    const results = raw.map(normalizeCheckResult)
    return summarizeResults(monitorId, results)
  }
  const dict = asDict(raw)
  const results = Array.isArray(dict.results)
    ? dict.results.map(normalizeCheckResult)
    : Array.isArray(dict.checkResults)
      ? dict.checkResults.map(normalizeCheckResult)
      : []

  const sorted = [...results].sort(
    (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime(),
  )
  const upCount = sorted.filter((r) => r.isUp).length
  const avgLatencyMs = sorted.length
    ? Math.round(sorted.reduce((sum, r) => sum + r.responseTimeMs, 0) / sorted.length)
    : 0

  return {
    monitorId: num(pick(dict, 'monitor_id', 'monitorId'), monitorId),
    totalChecks: num(pick(dict, 'total_checks', 'totalChecks'), sorted.length),
    uptimePercent: sorted.length
      ? num(pick(dict, 'uptime_percent', 'uptimePercent'), (upCount / sorted.length) * 100)
      : 0,
    avgLatencyMs: num(pick(dict, 'avg_latency_ms', 'avgLatencyMs'), avgLatencyMs),
    results: sorted,
  }
}

export function summarizeResults(monitorId: number, results: CheckResult[]): MonitorResults {
  const sorted = [...results].sort(
    (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime(),
  )
  const upCount = sorted.filter((r) => r.isUp).length
  const avgLatencyMs = sorted.length
    ? Math.round(sorted.reduce((sum, r) => sum + r.responseTimeMs, 0) / sorted.length)
    : 0
  return {
    monitorId,
    totalChecks: sorted.length,
    uptimePercent: sorted.length ? (upCount / sorted.length) * 100 : 0,
    avgLatencyMs,
    results: sorted,
  }
}

function normalizeMethod(value: unknown): HttpMethod {
  const method = str(value, 'GET').toUpperCase()
  return method === 'POST' || method === 'HEAD' ? method : 'GET'
}

export function deriveStatus(monitor: Monitor, latest?: CheckResult): MonitorStatus {
  if (!monitor.isActive) return 'PAUSED'
  if (!latest) return 'PENDING'
  return latest.isUp ? 'UP' : 'DOWN'
}

export function normalizeMonitor(raw: unknown): Monitor {
  const dict = asDict(raw)
  const resultsRaw = Array.isArray(dict.checkResults)
    ? dict.checkResults
    : Array.isArray(dict.results)
      ? dict.results
      : []
  const results = resultsRaw.map(normalizeCheckResult)
  const summary = summarizeResults(num(dict.id), results)
  const latest = summary.results[0]

  const monitor: Monitor = {
    id: num(dict.id),
    name: str(dict.name, `Monitor #${dict.id ?? '?'}`),
    url: str(dict.url),
    method: normalizeMethod(dict.method),
    intervalSeconds: num(pick(dict, 'intervalSec', 'interval_seconds'), 60),
    timeoutSeconds: num(pick(dict, 'timeoutSec', 'timeout_seconds'), 10),
    isActive: bool(pick(dict, 'isActive', 'is_active'), true),
    nextCheckAt: isoDate(pick(dict, 'nextCheckAt', 'next_check_at')),
    createdAt: isoDate(pick(dict, 'createdAt', 'created_at')),
    updatedAt: isoDate(pick(dict, 'updatedAt', 'updated_at')),
    status: 'PENDING',
    lastCheckAt: latest?.checkedAt,
    lastStatusCode: latest?.statusCode,
    lastLatencyMs: latest?.responseTimeMs,
    uptimePercent: results.length ? summary.uptimePercent : undefined,
    avgLatencyMs: results.length ? summary.avgLatencyMs : undefined,
    totalChecks: results.length ? summary.totalChecks : undefined,
  }
  monitor.status = deriveStatus(monitor, latest)
  return monitor
}

/** Enriches a monitor with live summary values fetched from GET /monitors/:id/results. */
export function withResults(monitor: Monitor, results: MonitorResults | null): Monitor {
  if (!results) return { ...monitor, status: deriveStatus(monitor) }
  const latest = results.results[0]
  const next: Monitor = {
    ...monitor,
    status: deriveStatus(monitor, latest),
    lastCheckAt: latest?.checkedAt,
    lastStatusCode: latest?.statusCode,
    lastLatencyMs: latest?.responseTimeMs,
    uptimePercent: results.results.length ? results.uptimePercent : undefined,
    avgLatencyMs: results.results.length ? results.avgLatencyMs : undefined,
    totalChecks: results.totalChecks,
  }
  return next
}
