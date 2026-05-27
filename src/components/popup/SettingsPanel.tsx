import { useSettings } from "~hooks/useSettings"
import type { UserSettings } from "~types"

export function SettingsPanel() {
  const { settings, loading, update } = useSettings()

  if (loading) return null

  return (
    <div className="space-y-4">
      <SettingRow label="Quiz every (minutes)">
        <input
          type="range"
          min={5}
          max={60}
          step={5}
          value={settings.quizIntervalMinutes}
          onChange={(e) =>
            update({ quizIntervalMinutes: Number(e.target.value) })
          }
          className="w-full accent-cozy-cocoa"
        />
        <span className="text-xs font-bold text-cozy-cocoa">
          {settings.quizIntervalMinutes} min
        </span>
      </SettingRow>

      <SettingRow label="Dog size">
        <select
          value={settings.dogSize}
          onChange={(e) =>
            update({ dogSize: e.target.value as UserSettings["dogSize"] })
          }
          className="rounded-lg border border-cozy-sand px-2 py-1 text-sm font-semibold bg-white dark:bg-cozy-night dark:text-cozy-cream">
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </select>
      </SettingRow>

      <SettingRow label="Theme">
        <select
          value={settings.theme}
          onChange={(e) =>
            update({ theme: e.target.value as UserSettings["theme"] })
          }
          className="rounded-lg border border-cozy-sand px-2 py-1 text-sm font-semibold bg-white dark:bg-cozy-night dark:text-cozy-cream">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </SettingRow>

      <SettingRow label="Daily goal (reviews)">
        <input
          type="number"
          min={1}
          max={50}
          value={settings.dailyGoal}
          onChange={(e) => update({ dailyGoal: Number(e.target.value) })}
          className="w-16 rounded-lg border border-cozy-sand px-2 py-1 text-sm font-semibold"
        />
      </SettingRow>

      <Toggle
        label="Sound effects"
        checked={settings.soundEnabled}
        onChange={(v) => update({ soundEnabled: v })}
      />
      <Toggle
        label="Notifications"
        checked={settings.notificationsEnabled}
        onChange={(v) => update({ notificationsEnabled: v })}
      />
      <Toggle
        label="Focus mode (hide dog)"
        checked={settings.focusMode}
        onChange={(v) => update({ focusMode: v })}
      />
    </div>
  )
}

function SettingRow({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="cozy-card p-3 dark:bg-cozy-plum/90">
      <label className="text-xs font-bold text-cozy-cocoa block mb-2">
        {label}
      </label>
      {children}
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between cozy-card p-3 cursor-pointer dark:bg-cozy-plum/90">
      <span className="text-sm font-semibold text-cozy-bark dark:text-cozy-cream">
        {label}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-cozy-cocoa rounded"
      />
    </label>
  )
}
