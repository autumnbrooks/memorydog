import { EVOLUTION_THRESHOLDS, STAGE_ORDER } from "~lib/constants"
import type { DogProgress, DogStage } from "~types"

export function computeDogStage(progress: Pick<
  DogProgress,
  "streak_days" | "total_reviews" | "total_memories"
>): DogStage {
  let stage: DogStage = "puppy"
  for (const s of STAGE_ORDER) {
    const t = EVOLUTION_THRESHOLDS[s]
    if (
      progress.streak_days >= t.streak &&
      progress.total_reviews >= t.reviews &&
      progress.total_memories >= t.memories
    ) {
      stage = s
    }
  }
  return stage
}

export function xpForReview(rating: "easy" | "medium" | "hard"): number {
  return { easy: 15, medium: 10, hard: 5 }[rating]
}

export function applyStreak(
  currentStreak: number,
  lastStudyDate: string | null
): { streak_days: number; last_study_date: string } {
  const today = new Date().toISOString().split("T")[0]
  if (!lastStudyDate) {
    return { streak_days: 1, last_study_date: today }
  }
  if (lastStudyDate === today) {
    return { streak_days: currentStreak, last_study_date: today }
  }

  const last = new Date(lastStudyDate)
  const now = new Date(today)
  const diff = Math.floor(
    (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diff === 1) {
    return { streak_days: currentStreak + 1, last_study_date: today }
  }
  return { streak_days: 1, last_study_date: today }
}
