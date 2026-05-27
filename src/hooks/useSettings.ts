import { useCallback, useEffect, useState } from "react"

import { getSettings, saveSettings } from "~lib/local-storage"
import type { UserSettings } from "~types"
import { DEFAULT_SETTINGS } from "~types"

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSettings().then((s) => {
      setSettings(s)
      setLoading(false)
    })
  }, [])

  const update = useCallback(async (patch: Partial<UserSettings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    await saveSettings(next)
    chrome.runtime.sendMessage({ type: "SETTINGS_UPDATED", settings: next })
  }, [settings])

  return { settings, loading, update }
}
