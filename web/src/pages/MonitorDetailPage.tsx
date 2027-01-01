import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Activity,
  ArrowLeft,
  BarChart3,
  ChevronRight,
  ExternalLink,
  Gauge,
  ListChecks,
  Pause,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { CheckLogsTable } from '@/components/monitors/CheckLogsTable'
import { DeleteMonitorModal } from '@/components/monitors/DeleteMonitorModal'
import { LatencyChart } from '@/components/monitors/LatencyChart'
import { MonitorFormModal } from '@/components/monitors/MonitorFormModal'
import { UptimeStrip } from '@/components/monitors/UptimeStrip'
import { MethodBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { RefreshControls } from '@/components/ui/RefreshControls'
import { EmptyState, ErrorState, Skeleton, StatCardSkeleton } from '@/components/ui/States'
import { getApiErrorMessage } from '@/api/client'
import { withResults } from '@/api/normalize'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useMonitorResults } from '@/hooks/useMonitorResults'
import { useDeleteMonitor, useMonitors, useUpdateMonitor } from '@/hooks/useMonitors'
import { formatDateTime, formatInterval, formatLatency, formatRelativeTime, formatUptime } from '@/lib/format'
import type { Monitor, MonitorFormValues } from '@/types'

const LIMIT_OPTIONS = [20, 50, 100, 200]

function DetailStatCard({
  label,
  value,
  sublabel,
  icon,
  accent,
}: {
  label: string
  value: React.ReactNode
  sublabel: string
  icon: React.ReactNode
  accent?: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          {icon}
        </span>
      </div>
      <div className={`mt-3 text-2xl font-bold tracking-tight ${accent ?? 'text-slate-900'}`}>
        {value}
      </div>
      <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
    </div>
  )
}

export function MonitorDetailPage() {
  const { id: idParam } = useParams<{ id: string }>()
  const monitorId = Number(idParam)
  const navigate = useNavigate()
  const [autoRefresh, setAutoRefresh] = useAutoRefresh()
  const [limit, setLimit] = useState<number>(50)
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [togglePending, setTogglePending] = useState(false)

  const { data: monitorsData } = useMonitors(0)
  const resultsQuery = useMonitorResults(monitorId, limit, autoRefresh)
  const updateMutation = useUpdateMonitor()
  const deleteMutation = useDeleteMonitor()

  const rawMonitor = monitorsData?.monitors.find((m) => m.id === monitorId)
  const fallbackMonitor: Monitor = {
    id: monitorId,
    name: `Monitor #${monitorId}`,
    url: '',
    method: 'GET',
    intervalSeconds: 60,
    timeoutSeconds: 10,
    isActive: true,
    status: 'PENDING',
  }
  const results = resultsQuery.data
  const monitor = withResults(rawMonitor ?? fallbackMonitor, results ?? null)

  const handleEdit = async (values: MonitorFormValues) => {
    try {
      const { persistedByBackend } = await updateMutation.mutateAsync({ monitor, values })
      setShowEdit(false)
      if (persistedByBackend) {
        toast.success('Monitor updated')
      } else {
        toast.info('Updated locally', {
          description: 'Backend PUT /v1/monitors/:id is not implemented yet.',
        })
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update monitor'))
      throw err
    }
  }

  const handleToggle = async () => {
    setTogglePending(true)
    try {
      const { persistedByBackend } = await updateMutation.mutateAsync({
        monitor,
        values: {
          name: monitor.name,
          url: monitor.url,
          method: monitor.method,
          intervalSeconds: monitor.intervalSeconds,
          timeoutSeconds: monitor.timeoutSeconds,
          isActive: !monitor.isActive,
        },
      })
      if (persistedByBackend) {
        toast.success(monitor.isActive ? 'Monitor paused' : 'Monitor resumed')
      } else {
        toast.info(monitor.isActive ? 'Paused locally' : 'Resumed locally', {
          description: 'Backend PUT /v1/monitors/:id is not implemented yet.',
        })
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not change monitor state'))
    } finally {
      setTogglePending(false)
    }
  }

  const handleDelete = async () => {
    try {
      const { persistedByBackend } = await deleteMutation.mutateAsync(monitor)
      setShowDelete(false)
      toast.info(
        persistedByBackend ? `Deleted ${monitor.name}` : `Removed ${monitor.name} from this view`,
        {
          description: persistedByBackend
            ? undefined
            : 'Backend DELETE /v1/monitors/:id is not implemented yet.',
        },
      )
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete monitor'))
    }
  }

  if (!Number.isInteger(monitorId) || monitorId <= 0) {
    return (
      <EmptyState
        title="Invalid monitor ID"
        description="The monitor ID in the URL is not a valid number."
        action={
          <Link to="/dashboard" className="text-sm font-semibold text-indigo-600 hover:underline">
            Back to dashboard
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/dashboard" className="inline-flex items-center gap-1 font-medium hover:text-indigo-600">
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <span className="font-medium text-slate-700">{monitor.name}</span>
      </div>

      <PageHeader
        title={monitor.name}
        description={
          monitor.url ? (
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1 font-mono text-xs text-indigo-600 hover:underline"
            >
              <span className="truncate">{monitor.url}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ) : (
            'URL not available from the backend list endpoint — edit to add a local label.'
          )
        }
        actions={
          <>
            <RefreshControls
              autoRefresh={autoRefresh}
              onAutoRefreshChange={setAutoRefresh}
              isFetching={resultsQuery.isFetching}
              onRefresh={() => resultsQuery.refetch()}
            />
            <button
              type="button"
              onClick={handleToggle}
              disabled={togglePending}
              title={monitor.isActive ? 'Pause monitor' : 'Resume monitor'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              {monitor.isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{monitor.isActive ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEdit(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDelete(true)}
              aria-label="Delete monitor"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 shadow-xs transition hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StatusBadge status={monitor.status} size="lg" />
        <MethodBadge method={monitor.method} />
        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-600">
          ID #{monitor.id}
        </span>
        <span className="text-xs text-slate-500">
          Every {formatInterval(monitor.intervalSeconds)} · Timeout{' '}
          {formatInterval(monitor.timeoutSeconds)}
        </span>
      </div>

      {resultsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <StatCardSkeleton key={idx} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <DetailStatCard
            label="Current status"
            value={<StatusBadge status={monitor.status} />}
            sublabel={`Last check ${formatRelativeTime(monitor.lastCheckAt)}`}
            icon={<Activity className="h-4 w-4" />}
          />
          <DetailStatCard
            label="Uptime"
            value={formatUptime(results?.uptimePercent)}
            sublabel="Successful checks in fetched window"
            icon={<Gauge className="h-4 w-4" />}
            accent={
              results?.uptimePercent == null
                ? undefined
                : results.uptimePercent >= 99
                  ? 'text-emerald-600'
                  : results.uptimePercent >= 90
                    ? 'text-amber-600'
                    : 'text-rose-600'
            }
          />
          <DetailStatCard
            label="Avg. latency"
            value={formatLatency(results?.avgLatencyMs)}
            sublabel="Mean response time"
            icon={<BarChart3 className="h-4 w-4" />}
          />
          <DetailStatCard
            label="Total checks"
            value={results?.totalChecks ?? 0}
            sublabel={`Latest ${limit} requested`}
            icon={<ListChecks className="h-4 w-4" />}
          />
        </div>
      )}

      {resultsQuery.isError && !resultsQuery.isLoading && (
        <div className="mt-6">
          <ErrorState
            message={getApiErrorMessage(resultsQuery.error)}
            onRetry={() => resultsQuery.refetch()}
          />
        </div>
      )}

      {resultsQuery.isSuccess && (
        <>
          <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Latency over time</h2>
                <p className="mt-0.5 text-xs text-slate-500">Response time (ms) per check</p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="limit-select" className="text-xs font-medium text-slate-500">
                  Results
                </label>
                <select
                  id="limit-select"
                  value={limit}
                  onChange={(event) => setLimit(Number(event.target.value))}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-xs hover:border-slate-300"
                >
                  {LIMIT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      Last {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="p-5">
              {resultsQuery.isFetching && !results?.results.length ? (
                <Skeleton className="h-[280px] w-full" />
              ) : results?.results.length ? (
                <LatencyChart results={results.results} />
              ) : (
                <EmptyState
                  title="No latency data yet"
                  description="No check results have been recorded for this monitor. Results will show up once the backend scheduler runs its first check."
                />
              )}
            </div>
          </section>

          {results?.results.length ? (
            <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Status history</h2>
                  <p className="mt-0.5 text-xs text-slate-500">Recent UP / DOWN checks</p>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  Latest: {formatDateTime(results.results[0]?.checkedAt)}
                </span>
              </div>
              <UptimeStrip results={results.results} />
            </section>
          ) : null}

          <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Check logs</h2>
                <p className="mt-0.5 text-xs text-slate-500">Detailed results, newest first</p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {results?.results.length ?? 0} entries
              </span>
            </div>
            {resultsQuery.isFetching && !results?.results.length ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-9 w-full" />
                ))}
              </div>
            ) : results?.results.length ? (
              <CheckLogsTable results={results.results} />
            ) : (
              <EmptyState
                title="No check logs yet"
                description="Once the monitoring worker checks this endpoint, status codes, latency, and any error messages will appear here."
                action={
                  <button
                    type="button"
                    onClick={() => resultsQuery.refetch()}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Check again
                  </button>
                }
              />
            )}
          </section>
        </>
      )}

      <MonitorFormModal
        open={showEdit}
        monitor={monitor}
        onClose={() => setShowEdit(false)}
        onSubmit={handleEdit}
      />
      <DeleteMonitorModal
        monitor={showDelete ? monitor : null}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  )
}
