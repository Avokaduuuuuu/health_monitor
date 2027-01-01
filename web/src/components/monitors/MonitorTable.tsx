import { Link } from 'react-router-dom'
import { ChevronRight, ExternalLink, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { MethodBadge, StatusBadge, StatusCodeBadge } from '@/components/ui/StatusBadge'
import { Spinner } from '@/components/ui/States'
import { formatInterval, formatRelativeTime, formatUptime } from '@/lib/format'
import type { Monitor } from '@/types'

interface MonitorTableProps {
  monitors: Monitor[]
  onEdit: (monitor: Monitor) => void
  onDelete: (monitor: Monitor) => void
  onToggle: (monitor: Monitor) => void
  togglingId?: number | null
}

function ActionButtons({
  monitor,
  onEdit,
  onDelete,
  onToggle,
  togglingId,
}: Omit<MonitorTableProps, 'monitors'> & { monitor: Monitor }) {
  return (
    <div className="flex items-center gap-1" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        onClick={() => onToggle(monitor)}
        disabled={togglingId === monitor.id}
        title={monitor.isActive ? 'Pause monitor' : 'Resume monitor'}
        aria-label={monitor.isActive ? `Pause ${monitor.name}` : `Resume ${monitor.name}`}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
      >
        {togglingId === monitor.id ? (
          <Spinner className="h-4 w-4" />
        ) : monitor.isActive ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </button>
      <button
        type="button"
        onClick={() => onEdit(monitor)}
        title="Edit monitor"
        aria-label={`Edit ${monitor.name}`}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(monitor)}
        title="Delete monitor"
        aria-label={`Delete ${monitor.name}`}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export function MonitorTable({
  monitors,
  onEdit,
  onDelete,
  onToggle,
  togglingId,
}: MonitorTableProps) {
  const shared = { onEdit, onDelete, onToggle, togglingId }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Monitor</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Interval</th>
              <th className="px-4 py-3">Timeout</th>
              <th className="px-4 py-3">Last check</th>
              <th className="px-4 py-3">Uptime</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {monitors.map((monitor) => (
              <tr
                key={monitor.id}
                className="group transition hover:bg-slate-50/80"
              >
                <td className="max-w-[280px] px-5 py-3.5">
                  <Link
                    to={`/monitors/${monitor.id}`}
                    className="flex items-center gap-2 font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    <span className="truncate">{monitor.name}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-xs text-slate-500">
                    {monitor.url ? (
                      <>
                        <span className="truncate">{monitor.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-slate-300" />
                      </>
                    ) : (
                      <span className="italic text-slate-400">URL not available from API</span>
                    )}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={monitor.status} />
                </td>
                <td className="px-4 py-3.5">
                  <MethodBadge method={monitor.method} />
                </td>
                <td className="px-4 py-3.5 font-medium text-slate-600">
                  {formatInterval(monitor.intervalSeconds)}
                </td>
                <td className="px-4 py-3.5 font-medium text-slate-600">
                  {formatInterval(monitor.timeoutSeconds)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-600">{formatRelativeTime(monitor.lastCheckAt)}</span>
                    <StatusCodeBadge code={monitor.lastStatusCode} />
                  </div>
                  {monitor.lastLatencyMs != null && (
                    <p className="mt-0.5 text-[11px] text-slate-400">{monitor.lastLatencyMs} ms</p>
                  )}
                </td>
                <td className="px-4 py-3.5 font-semibold text-slate-700">
                  {formatUptime(monitor.uptimePercent)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end">
                    <ActionButtons monitor={monitor} {...shared} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {monitors.map((monitor) => (
          <div key={monitor.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Link
                  to={`/monitors/${monitor.id}`}
                  className="block truncate font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {monitor.name}
                </Link>
                <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                  {monitor.url || 'URL not available from API'}
                </p>
              </div>
              <StatusBadge status={monitor.status} size="sm" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <MethodBadge method={monitor.method} />
              <span>Every {formatInterval(monitor.intervalSeconds)}</span>
              <span>·</span>
              <span>Uptime {formatUptime(monitor.uptimePercent)}</span>
              <span>·</span>
              <span>{formatRelativeTime(monitor.lastCheckAt)}</span>
              <StatusCodeBadge code={monitor.lastStatusCode} />
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
              <Link
                to={`/monitors/${monitor.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
              >
                View logs <ChevronRight className="h-3.5 w-3.5" />
              </Link>
              <ActionButtons monitor={monitor} {...shared} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
