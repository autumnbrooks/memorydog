import { AnimatePresence, motion } from "framer-motion"
import type { ReactNode } from "react"

interface SpeechBubbleProps {
  visible: boolean
  children: ReactNode
  position?: "top" | "left"
}

export function SpeechBubble({
  visible,
  children,
  position = "top"
}: SpeechBubbleProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 4 }}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
          className={`absolute z-50 ${
            position === "top"
              ? "bottom-full left-1/2 -translate-x-1/2 mb-2"
              : "right-full top-1/2 -translate-y-1/2 mr-2"
          }`}
          style={{ minWidth: 200, maxWidth: 280 }}>
          <div
            className="rounded-2xl px-4 py-3 text-sm font-semibold text-cozy-bark shadow-float"
            style={{
              background: "linear-gradient(135deg, #FFF8F0 0%, #F5E6D3 100%)",
              border: "2px solid rgba(232, 196, 160, 0.6)"
            }}>
            {children}
          </div>
          <div
            className={`absolute w-3 h-3 rotate-45 ${
              position === "top"
                ? "left-1/2 -translate-x-1/2 -bottom-1.5"
                : "top-1/2 -translate-y-1/2 -right-1"
            }`}
            style={{
              background: "#FFF8F0",
              borderRight: "2px solid rgba(232, 196, 160, 0.4)",
              borderBottom: "2px solid rgba(232, 196, 160, 0.4)"
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
