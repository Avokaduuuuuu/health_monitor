import { getLocalMonitors, saveLocalMonitors } from '@/lib/storage'
import type { Monitor, MonitorFormValues } from '@/types'

/** Configuration fields persisted in the browser when backend monitor CRUD endpoints are absent. */
export type LocalMonitorRecord = Pick<
  Monitor,
  'id' | 'name' | 'url' | 'method' | 'intervalSeconds' | 'timeoutSeconds' | 'isActive'
> & { localOnly?: boolean }

export function recordFromMonitor(monitor: Monitor): LocalMonitorRecord {
  return {
    id: monitor.id,
    name: monitor.name,
    url: monitor.url,
    method: monitor.method,
    intervalSeconds: monitor.intervalSeconds,
    timeoutSeconds: monitor.timeoutSeconds,
    isActive: monitor.isActive,
    localOnly: monitor.localOnly,
  }
}

export function monitorFromRecord(record: LocalMonitorRecord): Monitor {
  return {
    ...record,
    status: record.isActive ? 'PENDING' : 'PAUSED',
  }
}

export function upsertLocalMonitor(monitor: Monitor): void {
  const records = getLocalMonitors().filter((r) => r.id !== monitor.id)
  records.push(recordFromMonitor(monitor))
  saveLocalMonitors(records)
}

export function patchLocalMonitor(id: number, values: Partial<MonitorFormValues>): void {
  const records = getLocalMonitors().map((r) => (r.id === id ? { ...r, ...values } : r))
  saveLocalMonitors(records)
}

export function removeLocalMonitor(id: number): void {
  saveLocalMonitors(getLocalMonitors().filter((r) => r.id !== id))
}
