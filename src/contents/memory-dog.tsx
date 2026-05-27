import cssText from "data-text:~style.css"
import type { PlasmoCSConfig } from "plasmo"
import { useCallback, useEffect, useState } from "react"

import { FloatingDog } from "~components/dog/FloatingDog"
import { SaveMemoryButton } from "~components/highlight/SaveMemoryButton"
import { getSettings } from "~lib/local-storage"
import { playSaveSound } from "~lib/sounds"
import { getSelectionOrTranscript } from "~lib/youtube"
import type { DogStage, UserSettings } from "~types"
import { DEFAULT_SETTINGS } from "~types"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: false,
  run_at: "document_idle"
}

export const getStyle = () => {
  const style = document.createElement("style")
  style.textContent = cssText
  return style
}

function MemoryDogOverlay() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS)
  const [dogStage, setDogStage] = useState<DogStage>("puppy")
  const [btn, setBtn] = useState<{ x: number; y: number; text: string } | null>(
    null
  )

  useEffect(() => {
    getSettings().then(setSettings)
    chrome.storage.onChanged.addListener((changes) => {
      if (changes["memory-dog-settings"]) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...changes["memory-dog-settings"].newValue
        })
      }
      if (changes["memory-dog-dog-progress"]) {
        const p = changes["memory-dog-dog-progress"].newValue
        if (p?.stage) setDogStage(p.stage)
      }
    })

    chrome.runtime.sendMessage({ type: "GET_STATS" }).catch(() => {})
    import("~lib/local-storage").then(({ getDogProgress }) =>
      getDogProgress().then((p) => setDogStage(p.stage))
    )
  }, [])

  const onMouseUp = useCallback(() => {
    const text = getSelectionOrTranscript()
    if (!text || text.length < 8) {
      setBtn(null)
      return
    }

    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return

    const range = sel.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) return

    setBtn({
      x: rect.left + rect.width / 2,
      y: rect.top,
      text
    })
  }, [])

  useEffect(() => {
    document.addEventListener("mouseup", onMouseUp)
    return () => document.removeEventListener("mouseup", onMouseUp)
  }, [onMouseUp])

  useEffect(() => {
    const handler = (msg: { type: string; text?: string }) => {
      if (msg.type === "SAVE_SELECTION" && msg.text) {
        saveHighlight(msg.text)
      }
    }
    chrome.runtime.onMessage.addListener(handler)
    return () => chrome.runtime.onMessage.removeListener(handler)
  }, [])

  const [savePulse, setSavePulse] = useState(0)

  const saveHighlight = async (text: string) => {
    const res = await chrome.runtime.sendMessage({
      type: "SAVE_MEMORY",
      payload: {
        highlightedText: text,
        sourceUrl: window.location.href,
        sourceTitle: document.title
      }
    })

    if (res?.success) {
      if (settings.soundEnabled) playSaveSound()
      setSavePulse((n) => n + 1)
      import("~lib/local-storage").then(({ getDogProgress }) =>
        getDogProgress().then((p) => setDogStage(p.stage))
      )
    }
    setBtn(null)
    window.getSelection()?.removeAllRanges()
  }

  return (
    <>
      <FloatingDog
        stage={dogStage}
        dogSize={settings.dogSize}
        soundEnabled={settings.soundEnabled}
        focusMode={settings.focusMode}
        quizIntervalMinutes={settings.quizIntervalMinutes}
        savePulse={savePulse}
      />
      <SaveMemoryButton
        visible={Boolean(btn)}
        x={btn?.x ?? 0}
        y={btn?.y ?? 0}
        onSave={() => saveHighlight(btn?.text ?? "")}
        onDismiss={() => setBtn(null)}
      />
    </>
  )
}

export default MemoryDogOverlay
