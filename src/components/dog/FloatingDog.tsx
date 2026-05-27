import { AnimatePresence, motion } from "framer-motion"
import { useCallback, useEffect, useRef, useState } from "react"

import { RecallCard } from "~components/dog/RecallCard"
import { DogSprite } from "~components/dog/DogSprite"
import { SpeechBubble } from "~components/dog/SpeechBubble"
import { ENCOURAGEMENT_MESSAGES } from "~lib/constants"
import { playCorrectSound, playWrongSound } from "~lib/sounds"
import type { DogMood, DogStage, ReviewRating } from "~types"

interface FloatingDogProps {
  stage: DogStage
  dogSize: "small" | "medium" | "large"
  soundEnabled: boolean
  focusMode: boolean
  quizIntervalMinutes: number
  savePulse?: number
}

const SIZE_MAP = { small: 56, medium: 72, large: 96 }

export function FloatingDog({
  stage,
  dogSize,
  soundEnabled,
  focusMode,
  quizIntervalMinutes,
  savePulse = 0
}: FloatingDogProps) {
  const [mood, setMood] = useState<DogMood>("idle")
  const [position, setPosition] = useState(80)
  const [walking, setWalking] = useState(false)
  const [bubbleText, setBubbleText] = useState<string | null>(null)
  const [recall, setRecall] = useState<{
    id: string
    question: string
    answer: string
  } | null>(null)
  const walkDir = useRef(1)
  const size = SIZE_MAP[dogSize]

  const fetchQuiz = useCallback(async () => {
    if (focusMode) return
    const res = await chrome.runtime.sendMessage({ type: "GET_DUE_CARD" })
    if (res?.card) {
      setMood("asking")
      setRecall(res.card)
      setBubbleText(null)
    } else {
      setMood("sleep")
      setTimeout(() => setMood("idle"), 4000)
    }
  }, [focusMode])

  useEffect(() => {
    const interval = setInterval(fetchQuiz, quizIntervalMinutes * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchQuiz, quizIntervalMinutes])

  useEffect(() => {
    const handler = (msg: { type: string }) => {
      if (msg.type === "TRIGGER_QUIZ") fetchQuiz()
    }
    chrome.runtime.onMessage.addListener(handler)
    return () => chrome.runtime.onMessage.removeListener(handler)
  }, [fetchQuiz])

  useEffect(() => {
    if (savePulse === 0) return
    setMood("excited")
    setBubbleText("Saved! I'll quiz you soon 🐾")
    if (soundEnabled) playCorrectSound()
    const t = setTimeout(() => {
      setMood("idle")
      setBubbleText(null)
    }, 3000)
    return () => clearTimeout(t)
  }, [savePulse, soundEnabled])

  useEffect(() => {
    if (walking || recall || focusMode) return

    const walkTimer = setInterval(() => {
      setWalking(true)
      setMood("walk")
      setPosition((p) => {
        const next = p + walkDir.current * 3
        if (next > window.innerWidth - size - 40) walkDir.current = -1
        if (next < 20) walkDir.current = 1
        return next
      })
    }, 80)

    const stopTimer = setTimeout(() => {
      clearInterval(walkTimer)
      setWalking(false)
      setMood("idle")
    }, 4000)

    const idleCycle = setInterval(() => {
      if (!recall) {
        const r = Math.random()
        if (r < 0.15) setMood("sleep")
        else if (r < 0.25) {
          setMood("walk")
          setWalking(true)
          setTimeout(() => {
            setWalking(false)
            setMood("idle")
          }, 3000)
        } else setMood("idle")
      }
    }, 20000)

    return () => {
      clearInterval(walkTimer)
      clearTimeout(stopTimer)
      clearInterval(idleCycle)
    }
  }, [walking, recall, focusMode, size])

  const handleRate = async (rating: ReviewRating) => {
    if (!recall) return
    await chrome.runtime.sendMessage({
      type: "SUBMIT_REVIEW",
      payload: { cardId: recall.id, rating }
    })

    if (soundEnabled) {
      if (rating === "easy") playCorrectSound()
      else if (rating === "hard") playWrongSound()
      else playCorrectSound()
    }

    if (rating === "easy") {
      setMood("happy")
      setBubbleText(
        ENCOURAGEMENT_MESSAGES[
          Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)
        ]
      )
    } else if (rating === "hard") {
      setMood("sad")
      setBubbleText("No worries — we'll try again soon!")
    } else {
      setMood("happy")
      setBubbleText("Nice effort! Keep going.")
    }

    setRecall(null)
    setTimeout(() => {
      setMood("idle")
      setBubbleText(null)
    }, 3500)
  }

  if (focusMode) return null

  return (
    <div
      id="memory-dog-overlay"
      style={{
        position: "fixed",
        bottom: 12,
        left: position,
        zIndex: 2147483646,
        pointerEvents: "auto",
        fontFamily: '"Nunito", system-ui, sans-serif'
      }}>
      <motion.div
        className="relative flex flex-col items-center"
        drag
        dragMomentum={false}
        dragConstraints={{
          left: 0,
          right: window.innerWidth - size,
          top: 0,
          bottom: 0
        }}
        onDragEnd={(_, info) => setPosition((p) => p + info.offset.x)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}>
        <AnimatePresence>
          {recall ? (
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2">
              <RecallCard
                question={recall.question}
                answer={recall.answer}
                onRate={handleRate}
                onClose={() => {
                  setRecall(null)
                  setMood("idle")
                }}
              />
            </div>
          ) : (
            <SpeechBubble visible={Boolean(bubbleText) && !recall}>
              {bubbleText}
            </SpeechBubble>
          )}
        </AnimatePresence>

        <motion.div
          onClick={() => {
            if (!recall) fetchQuiz()
          }}
          style={{ cursor: "pointer" }}
          title="Memory Dog — click for a quiz">
          <DogSprite mood={mood} stage={stage} size={size} />
        </motion.div>
      </motion.div>
    </div>
  )
}
