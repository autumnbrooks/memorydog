import { useCallback, useEffect, useState } from "react"

import { getDashboardStats } from "~lib/local-storage"
import type { DashboardStats } from "~types"

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    const data = await getDashboardStats()
    setStats(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    const listener = () => refresh()
    chrome.storage.onChanged.addListener(listener)
    return () => chrome.storage.onChanged.removeListener(listener)
  }, [refresh])

  return { stats, loading, refresh }
}
