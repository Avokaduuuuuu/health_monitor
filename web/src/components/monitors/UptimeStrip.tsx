import { formatDateTime } from '@/lib/format'
import type { CheckResult } from '@/types'

export function UptimeStrip({ results }: { results: CheckResult[] }) {
  const recent = [...results].reverse().slice(-60)
  const upCount = recent.filter((r) => r.isUp).length
  const downCount = recent.length - upCount

  if (!recent.length) return null

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            {upCount} UP
          </span>
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
            {downCount} DOWN
          </span>
        </div>
        <span className="text-slate-400">Last {recent.length} checks (oldest → newest)</span>
      </div>
      <div className="flex h-8 w-full gap-[2px] overflow-hidden rounded-lg bg-slate-100 p-1">
        {recent.map((result, index) => (
          <div
            key={result.id ?? `${result.checkedAt}-${index}`}
            title={`${formatDateTime(result.checkedAt)} · ${result.isUp ? 'UP' : 'DOWN'}${
              result.statusCode ? ` (${result.statusCode})` : ''
            } · ${result.responseTimeMs} ms${result.errorMessage ? ` · ${result.errorMessage}` : ''}`}
            className={`min-w-[3px] flex-1 rounded-[2px] transition hover:opacity-75 ${
              result.isUp ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
