import type { ReviewRating } from "~types"

/** SM-2 inspired lightweight scheduler */
export interface SRState {
  easeFactor: number
  intervalDays: number
  repetitions: number
  dueDate: string
}

const MIN_EASE = 1.3
const DEFAULT_EASE = 2.5

function addDays(date: Date, days: number): string {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d.toISOString().split("T")[0]
}

function ratingToQuality(rating: ReviewRating): number {
  switch (rating) {
    case "easy":
      return 5
    case "medium":
      return 3
    case "hard":
      return 1
  }
}

export function createInitialSRState(): SRState {
  const today = new Date().toISOString().split("T")[0]
  return {
    easeFactor: DEFAULT_EASE,
    intervalDays: 0,
    repetitions: 0,
    dueDate: today
  }
}

export function scheduleReview(
  state: SRState,
  rating: ReviewRating,
  now = new Date()
): SRState {
  const q = ratingToQuality(rating)
  let { easeFactor, intervalDays, repetitions } = state

  if (q < 3) {
    repetitions = 0
    intervalDays = 1
    easeFactor = Math.max(MIN_EASE, easeFactor - 0.2)
  } else {
    if (repetitions === 0) intervalDays = 1
    else if (repetitions === 1) intervalDays = 3
    else intervalDays = Math.round(intervalDays * easeFactor)

    repetitions += 1
    easeFactor = Math.max(
      MIN_EASE,
      easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    )

    if (rating === "easy") {
      intervalDays = Math.round(intervalDays * 1.3)
      easeFactor += 0.05
    }
  }

  return {
    easeFactor: Math.round(easeFactor * 100) / 100,
    intervalDays,
    repetitions,
    dueDate: addDays(now, intervalDays)
  }
}

export function isDue(dueDate: string, now = new Date()): boolean {
  const today = now.toISOString().split("T")[0]
  return dueDate <= today
}
