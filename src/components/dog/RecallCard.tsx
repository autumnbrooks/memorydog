import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"

import type { ReviewRating } from "~types"

interface RecallCardProps {
  question: string
  answer: string
  onRate: (rating: ReviewRating) => void
  onClose: () => void
}

export function RecallCard({
  question,
  answer,
  onRate,
  onClose
}: RecallCardProps) {
  const [revealed, setRevealed] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10 }}
      className="rounded-2xl p-4 shadow-float"
      style={{
        background: "linear-gradient(160deg, #FFF8F0, #F5E6D3)",
        border: "2px solid rgba(139, 94, 60, 0.2)",
        minWidth: 260,
        maxWidth: 320
      }}>
      <p className="text-xs font-bold uppercase tracking-wide text-cozy-cocoa mb-1">
        Active Recall
      </p>
      <p className="text-sm font-bold text-cozy-bark leading-snug mb-3">
        {question}
      </p>

      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.button
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full cozy-btn-primary text-sm py-2"
            onClick={() => setRevealed(true)}>
            Reveal answer
          </motion.button>
        ) : (
          <motion.div key="answer" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm text-cozy-bark/90 bg-white/60 rounded-xl p-3 mb-3 border border-cozy-sand">
              {answer}
            </p>
            <p className="text-xs text-cozy-cocoa mb-2 font-semibold">
              How well did you know it?
            </p>
            <div className="flex gap-2">
              {(
                [
                  ["easy", "Easy", "rating-easy"],
                  ["medium", "Medium", "rating-medium"],
                  ["hard", "Hard", "rating-hard"]
                ] as const
              ).map(([id, label, cls]) => (
                <button
                  key={id}
                  className={`flex-1 cozy-btn text-xs py-2 font-bold ${cls}`}
                  onClick={() => onRate(id)}>
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="mt-2 w-full text-xs text-cozy-cocoa/70 hover:text-cozy-bark font-semibold"
        onClick={onClose}>
        Ask me later
      </button>
    </motion.div>
  )
}
