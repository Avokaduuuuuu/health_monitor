import { useQuery } from '@tanstack/react-query'
import { endpoints } from '@/api/endpoints'
import { resultsKey } from '@/hooks/useMonitors'

export function useMonitorResults(
  monitorId: number,
  limit: number,
  autoRefreshSeconds: number,
) {
  return useQuery({
    queryKey: [...resultsKey(monitorId), limit],
    queryFn: () => endpoints.getResults(monitorId, limit),
    enabled: Number.isFinite(monitorId) && monitorId > 0,
    staleTime: 2_000,
    refetchInterval: autoRefreshSeconds ? autoRefreshSeconds * 1000 : false,
  })
}
