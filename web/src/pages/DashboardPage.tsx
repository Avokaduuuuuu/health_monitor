import { useState } from 'react'
import { toast } from 'sonner'
import {
  Activity,
  CheckCircle2,
  Clock3,
  Info,
  Link2,
  Plus,
  Server,
  XCircle,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { DeleteMonitorModal } from '@/components/monitors/DeleteMonitorModal'
import { MonitorFormModal } from '@/components/monitors/MonitorFormModal'
import { MonitorTable } from '@/components/monitors/MonitorTable'
import { TrackMonitorModal } from '@/components/monitors/TrackMonitorModal'
import { RefreshControls } from '@/components/ui/RefreshControls'
import { EmptyState, ErrorState, StatCardSkeleton, TableSkeleton } from '@/components/ui/States'
import { getApiErrorMessage } from '@/api/client'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import {
  useCreateMonitor,
  useDeleteMonitor,
  useMonitors,
  useTrackMonitor,
  useUpdateMonitor,
} from '@/hooks/useMonitors'
import { formatUptime } from '@/lib/format'
import type { Monitor, MonitorFormValues } from '@/types'

function StatCard({
  label,
  value,
  sublabel,
  icon,
  tone,
}: {
  label: string
  value: string | number
  sublabel: string
  icon: React.ReactNode
  tone: 'indigo' | 'emerald' | 'rose' | 'amber'
}) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
    </div>
  )
}

export function DashboardPage() {
  const [autoRefresh, setAutoRefresh] = useAutoRefresh()
  const [showCreate, setShowCreate] = useState(false)
  const [editing, setEditing] = useState<Monitor | null>(null)
  const [deleting, setDeleting] = useState<Monitor | null>(null)
  const [showTrack, setShowTrack] = useState(false)
  const [togglePendingId, setTogglePendingId] = useState<number | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } = useMonitors(autoRefresh)
  const createMutation = useCreateMonitor()
  const updateMutation = useUpdateMonitor()
  const deleteMutation = useDeleteMonitor()
  const trackMutation = useTrackMonitor()

  const monitors = data?.monitors ?? []
  const upCount = monitors.filter((m) => m.status === 'UP').length
  const downCount = monitors.filter((m) => m.status === 'DOWN').length
  const otherCount = monitors.length - upCount - downCount
  const monitorsWithUptime = monitors.filter((m) => m.uptimePercent != null)
  const avgUptime = monitorsWithUptime.length
    ? monitorsWithUptime.reduce((sum, m) => sum + (m.uptimePercent ?? 0), 0) /
      monitorsWithUptime.length
    : undefined

  const handleCreate = async (values: MonitorFormValues) => {
    try {
      await createMutation.mutateAsync(values)
      setShowCreate(false)
      toast.success('Monitor created', {
        description: 'Check results will appear once the backend scheduler runs.',
      })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not create monitor'))
      throw err
    }
  }

  const handleEdit = async (values: MonitorFormValues) => {
    if (!editing) return
    try {
      const { persistedByBackend } = await updateMutation.mutateAsync({ monitor: editing, values })
      setEditing(null)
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

  const handleToggle = async (monitor: Monitor) => {
    setTogglePendingId(monitor.id)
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
      setTogglePendingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      const { persistedByBackend } = await deleteMutation.mutateAsync(deleting)
      const name = deleting.name
      setDeleting(null)
      if (persistedByBackend) {
        toast.success(`Deleted ${name}`)
      } else {
        toast.info(`Removed ${name} from this view`, {
          description: 'Backend DELETE /v1/monitors/:id is not implemented yet.',
        })
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete monitor'))
    }
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your API endpoints, their health, and recent check activity."
        actions={
          <>
            <RefreshControls
              autoRefresh={autoRefresh}
              onAutoRefreshChange={setAutoRefresh}
              isFetching={isFetching}
              onRefresh={() => refetch()}
            />
            <button
              type="button"
              onClick={() => setShowTrack(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Track by ID</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Create Monitor
            </button>
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <StatCardSkeleton key={idx} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total monitors"
            value={monitors.length}
            sublabel={`${otherCount} pending or paused`}
            icon={<Server className="h-4 w-4" />}
            tone="indigo"
          />
          <StatCard
            label="Healthy"
            value={upCount}
            sublabel="Returning 2xx responses"
            icon={<CheckCircle2 className="h-4 w-4" />}
            tone="emerald"
          />
          <StatCard
            label="Down"
            value={downCount}
            sublabel="Failed or non-2xx checks"
            icon={<XCircle className="h-4 w-4" />}
            tone="rose"
          />
          <StatCard
            label="Avg. uptime"
            value={formatUptime(avgUptime)}
            sublabel="Across checked monitors"
            icon={<Activity className="h-4 w-4" />}
            tone="amber"
          />
        </div>
      )}

      {data && !data.apiListAvailable && (
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <p>
              <span className="font-semibold">Discovery mode:</span> the Go backend does not expose{' '}
              <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
                GET /v1/monitors
              </code>{' '}
              yet. Monitors created here and existing IDs found via the results endpoint are shown.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="shrink-0 font-semibold text-indigo-700 underline-offset-2 hover:underline"
          >
            Re-scan IDs
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">Monitors</h2>
            {!isLoading && !isError && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {monitors.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            {autoRefresh ? `Auto-refreshing every ${autoRefresh}s` : 'Manual refresh'}
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isError ? (
          <ErrorState message={getApiErrorMessage(error)} onRetry={() => refetch()} />
        ) : monitors.length === 0 ? (
          <EmptyState
            icon={<Server className="h-6 w-6" />}
            title="No monitors yet"
            description="Create your first endpoint to start tracking uptime and response latency."
            action={
              <>
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Create Monitor
                </button>
                <button
                  type="button"
                  onClick={() => setShowTrack(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Link2 className="h-4 w-4" />
                  Track by ID
                </button>
              </>
            }
          />
        ) : (
          <MonitorTable
            monitors={monitors}
            onEdit={setEditing}
            onDelete={setDeleting}
            onToggle={handleToggle}
            togglingId={togglePendingId}
          />
        )}
      </section>

      <MonitorFormModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
      <MonitorFormModal
        open={Boolean(editing)}
        monitor={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleEdit}
      />
      <DeleteMonitorModal
        monitor={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
      <TrackMonitorModal
        open={showTrack}
        onClose={() => setShowTrack(false)}
        onTrack={(monitor) => {
          trackMutation.mutate(monitor)
          toast.success(`Now tracking Monitor #${monitor.id}`)
        }}
      />
    </div>
  )
}
