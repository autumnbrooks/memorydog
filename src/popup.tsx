import "~style.css"

import { useState } from "react"

import { Dashboard } from "~components/popup/Dashboard"
import { SettingsPanel } from "~components/popup/SettingsPanel"
import { useTheme } from "~hooks/useTheme"
import { useSettings } from "~hooks/useSettings"
import { APP_NAME } from "~lib/constants"

type Tab = "home" | "settings"

function IndexPopup() {
  const [tab, setTab] = useState<Tab>("home")
  const { settings } = useSettings()
  useTheme(settings.theme)

  return (
    <div
      className="memory-dog-popup w-[360px] min-h-[480px] p-4"
      style={{
        background: "linear-gradient(180deg, #FFF8F0 0%, #F5E6D3 50%, #E8C4A0 100%)"
      }}>
      <div className="dark:bg-cozy-night dark:from-cozy-night dark:via-cozy-plum dark:to-cozy-bark rounded-2xl -m-4 p-4 min-h-[480px]">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-extrabold text-cozy-bark dark:text-cozy-cream tracking-tight">
              {APP_NAME}
            </h1>
            <p className="text-xs font-semibold text-cozy-cocoa/80 dark:text-cozy-sand/70">
              Your cozy study companion
            </p>
          </div>
          <span className="text-2xl" role="img" aria-label="dog">
            🐕
          </span>
        </header>

        <nav className="flex gap-2 mb-4">
          {(["home", "settings"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 cozy-btn text-sm capitalize ${
                tab === t
                  ? "bg-cozy-cocoa text-cozy-cream shadow-md"
                  : "bg-white/60 text-cozy-bark dark:bg-cozy-plum/60 dark:text-cozy-cream"
              }`}>
              {t === "home" ? "Dashboard" : "Settings"}
            </button>
          ))}
        </nav>

        {tab === "home" ? <Dashboard /> : <SettingsPanel />}
      </div>
    </div>
  )
}

export default IndexPopup
