import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"

interface SaveMemoryButtonProps {
  x: number
  y: number
  visible: boolean
  onSave: () => Promise<void>
  onDismiss: () => void
}

export function SaveMemoryButton({
  x,
  y,
  visible,
  onSave,
  onDismiss
}: SaveMemoryButtonProps) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleClick = async () => {
    setSaving(true)
    try {
      await onSave()
      setSaved(true)
      setTimeout(onDismiss, 1200)
    } catch {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          onClick={handleClick}
          disabled={saving || saved}
          style={{
            position: "fixed",
            left: x,
            top: y,
            zIndex: 2147483647,
            transform: "translate(-50%, -100%)",
            marginTop: -8,
            fontFamily: '"Nunito", system-ui, sans-serif'
          }}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-float"
          onMouseDown={(e) => e.preventDefault()}>
          <span
            style={{
              background: "linear-gradient(135deg, #8B5E3C, #5C3D2E)",
              color: "#FFF8F0",
              padding: "6px 12px",
              borderRadius: 999,
              border: "2px solid #E8C4A0",
              boxShadow: "0 4px 16px rgba(92,61,46,0.25)"
            }}>
            {saved ? "Saved! 🐾" : saving ? "Saving…" : "Save to Dog Memory"}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
