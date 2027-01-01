import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { endpoints } from '@/api/endpoints'
import { withResults } from '@/api/normalize'
import {
  monitorFromRecord,
  patchLocalMonitor,
  removeLocalMonitor,
  upsertLocalMonitor,
} from '@/lib/monitorStore'
import { getLocalMonitors } from '@/lib/storage'
import type { Monitor, MonitorFormValues } from '@/types'

export const monitorsKey = ['monitors'] as const
export const resultsKey = (id: number) => ['results', id] as const

export interface MonitorsData {
  monitors: Monitor[]
  apiListAvailable: boolean
}

async function fetchMonitors(): Promise<MonitorsData> {
  const apiList = await endpoints.getMonitors()
  const localRecords = getLocalMonitors().map(monitorFromRecord)

  let base: Monitor[]

  if (apiList !== null) {
    const byId = new Map(apiList.map((m) => [m.id, m]))
    for (const local of localRecords) {
      if (!byId.has(local.id)) byId.set(local.id, { ...local, localOnly: true })
    }
    base = [...byId.values()].sort((a, b) => a.id - b.id)
  } else {
    // Backend has no GET /v1/monitors yet: discover owned monitors via the results endpoint.
    const probedIds = await endpoints.probeMonitorIds(40)
    const byId = new Map(localRecords.map((m) => [m.id, m]))
    for (const id of probedIds) {
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          name: `Monitor #${id}`,
          url: '',
          method: 'GET',
          intervalSeconds: 60,
          timeoutSeconds: 10,
          isActive: true,
          status: 'PENDING',
        })
      }
    }
    base = [...byId.values()].sort((a, b) => a.id - b.id)
  }

  const enriched = await Promise.all(
    base.map(async (monitor) => {
      try {
        const results = await endpoints.getResults(monitor.id, 50)
        return withResults(monitor, results)
      } catch {
        return withResults(monitor, null)
      }
    }),
  )

  return { monitors: enriched, apiListAvailable: apiList !== null }
}

export function useMonitors(autoRefreshSeconds: number) {
  return useQuery<MonitorsData>({
    queryKey: monitorsKey,
    queryFn: fetchMonitors,
    staleTime: 2_000,
    refetchInterval: autoRefreshSeconds ? autoRefreshSeconds * 1000 : false,
    refetchIntervalInBackground: false,
  })
}

export function useCreateMonitor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: MonitorFormValues) => endpoints.createMonitor(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: monitorsKey }),
  })
}

export function useUpdateMonitor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      monitor,
      values,
    }: {
      monitor: Monitor
      values: MonitorFormValues
    }) => {
      const persistedByBackend = await endpoints.updateMonitor(monitor, values)
      // Keep configuration in the local registry so edits survive reloads when PUT is absent.
      patchLocalMonitor(monitor.id, values)
      return { persistedByBackend }
    },
    onSuccess: (_, { monitor }) => {
      queryClient.invalidateQueries({ queryKey: monitorsKey })
      queryClient.invalidateQueries({ queryKey: resultsKey(monitor.id) })
    },
  })
}

export function useDeleteMonitor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (monitor: Monitor) => {
      const persistedByBackend = await endpoints.deleteMonitor(monitor.id)
      removeLocalMonitor(monitor.id)
      return { persistedByBackend }
    },
    onSuccess: (_, monitor) => {
      queryClient.invalidateQueries({ queryKey: monitorsKey })
      queryClient.removeQueries({ queryKey: resultsKey(monitor.id) })
    },
  })
}

export function useTrackMonitor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (monitor: Monitor) => {
      upsertLocalMonitor(monitor)
      return monitor
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: monitorsKey }),
  })
}
