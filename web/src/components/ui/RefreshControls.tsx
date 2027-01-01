import { RefreshCw } from 'lucide-react'
import { Spinner } from '@/components/ui/States'
import type { AutoRefreshSeconds } from '@/types'

export function RefreshControls({
  autoRefresh,
  onAutoRefreshChange,
  isFetching,
  onRefresh,
}: {
  autoRefresh: AutoRefreshSeconds
  onAutoRefreshChange: (value: AutoRefreshSeconds) => void
  isFetching: boolean
  onRefresh: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <label className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex">
        <span className={`h-1.5 w-1.5 rounded-full ${autoRefresh ? 'bg-emerald-500' : 'bg-slate-300'}`} />
        Auto
      </label>
      <select
        aria-label="Auto-refresh interval"
        value={autoRefresh}
        onChange={(event) => onAutoRefreshChange(Number(event.target.value) as AutoRefreshSeconds)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-slate-300"
      >
        <option value={0}>Off</option>
        <option value={15}>Every 15s</option>
        <option value={30}>Every 30s</option>
        <option value={60}>Every 60s</option>
      </select>
      <button
        type="button"
        onClick={onRefresh}
        disabled={isFetching}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
      >
        {isFetching ? <Spinner className="h-3.5 w-3.5 text-indigo-600" /> : <RefreshCw className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">Refresh</span>
      </button>
    </div>
  )
}
