import { useState } from 'react'
import { getAutoRefresh, setAutoRefresh } from '@/lib/storage'
import type { AutoRefreshSeconds } from '@/types'

export function useAutoRefresh() {
  const [seconds, setSeconds] = useState<AutoRefreshSeconds>(
    () => getAutoRefresh() as AutoRefreshSeconds,
  )
  const update = (value: AutoRefreshSeconds) => {
    setSeconds(value)
    setAutoRefresh(value)
  }
  return [seconds, update] as const
}
