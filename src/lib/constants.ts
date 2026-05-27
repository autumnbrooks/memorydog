import type { DogStage } from "~types"

export const APP_NAME = "Memory Dog"
export const STORAGE_KEYS = {
  settings: "memory-dog-settings",
  localUserId: "memory-dog-user-id",
  memories: "memory-dog-memories",
  flashcards: "memory-dog-flashcards",
  dogProgress: "memory-dog-dog-progress",
  lastQuizAt: "memory-dog-last-quiz"
} as const

export const DOG_SIZE_PX = {
  small: 56,
  medium: 72,
  large: 96
} as const

export const EVOLUTION_THRESHOLDS: Record<
  DogStage,
  { streak: number; reviews: number; memories: number }
> = {
  puppy: { streak: 0, reviews: 0, memories: 0 },
  smart: { streak: 3, reviews: 25, memories: 5 },
  wizard: { streak: 7, reviews: 100, memories: 20 },
  cyber: { streak: 14, reviews: 300, memories: 50 }
}

export const STAGE_ORDER: DogStage[] = ["puppy", "smart", "wizard", "cyber"]

export const ENCOURAGEMENT_MESSAGES = [
  "You're on fire! Keep those neurons happy.",
  "Your future self is cheering right now.",
  "Small reviews, big brain energy.",
  "The dog believes in you. And dogs are never wrong.",
  "One more card and you're basically a genius."
]
