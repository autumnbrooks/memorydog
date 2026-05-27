export type DogStage = "puppy" | "smart" | "wizard" | "cyber"

export type DogMood =
  | "idle"
  | "walk"
  | "sleep"
  | "excited"
  | "asking"
  | "happy"
  | "sad"

export type ReviewRating = "easy" | "medium" | "hard"

export interface UserSettings {
  quizIntervalMinutes: number
  soundEnabled: boolean
  dogSize: "small" | "medium" | "large"
  theme: "light" | "dark" | "system"
  notificationsEnabled: boolean
  dailyGoal: number
  focusMode: boolean
}

export const DEFAULT_SETTINGS: UserSettings = {
  quizIntervalMinutes: 15,
  soundEnabled: true,
  dogSize: "medium",
  theme: "system",
  notificationsEnabled: true,
  dailyGoal: 10,
  focusMode: false
}

export interface Memory {
  id: string
  user_id: string
  source_url: string
  source_title: string
  highlighted_text: string
  summary: string
  keywords: string[]
  ease_factor: number
  interval_days: number
  repetitions: number
  due_date: string
  created_at: string
  updated_at: string
}

export interface Flashcard {
  id: string
  memory_id: string
  user_id: string
  question: string
  answer: string
  ease_factor: number
  interval_days: number
  repetitions: number
  due_date: string
  last_reviewed_at: string | null
  created_at: string
}

export interface ReviewRecord {
  id: string
  flashcard_id: string
  user_id: string
  rating: ReviewRating
  ease_factor_before: number
  ease_factor_after: number
  interval_before: number
  interval_after: number
  reviewed_at: string
}

export interface DogProgress {
  id: string
  user_id: string
  stage: DogStage
  streak_days: number
  total_reviews: number
  total_memories: number
  xp: number
  last_study_date: string | null
  updated_at: string
}

export interface GeneratedMemoryContent {
  summary: string
  keywords: string[]
  questions: Array<{ question: string; answer: string }>
}

export interface LocalMemoryBundle {
  memory: Memory
  flashcards: Flashcard[]
}

export interface DashboardStats {
  streak: number
  memoriesCount: number
  dueReviews: number
  dogStage: DogStage
  xp: number
  recentTopics: string[]
}
