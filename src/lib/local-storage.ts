import { Storage } from "@plasmohq/storage"

import { computeDogStage } from "~lib/dog-evolution"
import { createInitialSRState, scheduleReview } from "~lib/spaced-repetition"
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "~lib/constants"
import type {
  DashboardStats,
  DogProgress,
  Flashcard,
  GeneratedMemoryContent,
  LocalMemoryBundle,
  Memory,
  ReviewRating,
  UserSettings
} from "~types"

const storage = new Storage({ area: "local" })

function uuid(): string {
  return crypto.randomUUID()
}

export async function getOrCreateUserId(): Promise<string> {
  let id = await storage.get<string>(STORAGE_KEYS.localUserId)
  if (!id) {
    id = uuid()
    await storage.set(STORAGE_KEYS.localUserId, id)
  }
  return id
}

export async function getSettings(): Promise<UserSettings> {
  const s = await storage.get<UserSettings>(STORAGE_KEYS.settings)
  return { ...DEFAULT_SETTINGS, ...s }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await storage.set(STORAGE_KEYS.settings, settings)
}

export async function getMemories(): Promise<Memory[]> {
  return (await storage.get<Memory[]>(STORAGE_KEYS.memories)) ?? []
}

export async function getFlashcards(): Promise<Flashcard[]> {
  return (await storage.get<Flashcard[]>(STORAGE_KEYS.flashcards)) ?? []
}

export async function getDogProgress(): Promise<DogProgress> {
  const existing = await storage.get<DogProgress>(STORAGE_KEYS.dogProgress)
  const userId = await getOrCreateUserId()
  if (existing) return existing

  const initial: DogProgress = {
    id: uuid(),
    user_id: userId,
    stage: "puppy",
    streak_days: 0,
    total_reviews: 0,
    total_memories: 0,
    xp: 0,
    last_study_date: null,
    updated_at: new Date().toISOString()
  }
  await storage.set(STORAGE_KEYS.dogProgress, initial)
  return initial
}

export async function saveLocalMemory(
  payload: {
    sourceUrl: string
    sourceTitle: string
    highlightedText: string
    generated: GeneratedMemoryContent
  }
): Promise<LocalMemoryBundle> {
  const userId = await getOrCreateUserId()
  const sr = createInitialSRState()
  const now = new Date().toISOString()

  const memory: Memory = {
    id: uuid(),
    user_id: userId,
    source_url: payload.sourceUrl,
    source_title: payload.sourceTitle,
    highlighted_text: payload.highlightedText,
    summary: payload.generated.summary,
    keywords: payload.generated.keywords,
    ease_factor: sr.easeFactor,
    interval_days: sr.intervalDays,
    repetitions: sr.repetitions,
    due_date: sr.dueDate,
    created_at: now,
    updated_at: now
  }

  const flashcards: Flashcard[] = payload.generated.questions.map((q) => ({
    id: uuid(),
    memory_id: memory.id,
    user_id: userId,
    question: q.question,
    answer: q.answer,
    ease_factor: sr.easeFactor,
    interval_days: sr.intervalDays,
    repetitions: sr.repetitions,
    due_date: sr.dueDate,
    last_reviewed_at: null,
    created_at: now
  }))

  const memories = await getMemories()
  const cards = await getFlashcards()
  await storage.set(STORAGE_KEYS.memories, [...memories, memory])
  await storage.set(STORAGE_KEYS.flashcards, [...cards, ...flashcards])

  const progress = await getDogProgress()
  const updated: DogProgress = {
    ...progress,
    total_memories: progress.total_memories + 1,
    stage: computeDogStage({
      streak_days: progress.streak_days,
      total_reviews: progress.total_reviews,
      total_memories: progress.total_memories + 1
    }),
    updated_at: now
  }
  await storage.set(STORAGE_KEYS.dogProgress, updated)

  return { memory, flashcards }
}

export async function getDueFlashcards(): Promise<Flashcard[]> {
  const today = new Date().toISOString().split("T")[0]
  const cards = await getFlashcards()
  return cards.filter((c) => c.due_date <= today)
}

export async function submitReview(
  cardId: string,
  rating: ReviewRating
): Promise<Flashcard | null> {
  const cards = await getFlashcards()
  const idx = cards.findIndex((c) => c.id === cardId)
  if (idx < 0) return null

  const card = cards[idx]
  const next = scheduleReview(
    {
      easeFactor: card.ease_factor,
      intervalDays: card.interval_days,
      repetitions: card.repetitions,
      dueDate: card.due_date
    },
    rating
  )

  const updated: Flashcard = {
    ...card,
    ease_factor: next.easeFactor,
    interval_days: next.intervalDays,
    repetitions: next.repetitions,
    due_date: next.dueDate,
    last_reviewed_at: new Date().toISOString()
  }

  cards[idx] = updated
  await storage.set(STORAGE_KEYS.flashcards, cards)

  const progress = await getDogProgress()
  const today = new Date().toISOString().split("T")[0]
  let streak = progress.streak_days
  if (progress.last_study_date !== today) {
    const last = progress.last_study_date
    if (!last) streak = 1
    else {
      const diff =
        (new Date(today).getTime() - new Date(last).getTime()) /
        (1000 * 60 * 60 * 24)
      streak = diff === 1 ? progress.streak_days + 1 : 1
    }
  }

  const xpGain = { easy: 15, medium: 10, hard: 5 }[rating]
  const newProgress: DogProgress = {
    ...progress,
    streak_days: streak,
    last_study_date: today,
    total_reviews: progress.total_reviews + 1,
    xp: progress.xp + xpGain,
    stage: computeDogStage({
      streak_days: streak,
      total_reviews: progress.total_reviews + 1,
      total_memories: progress.total_memories
    }),
    updated_at: new Date().toISOString()
  }
  await storage.set(STORAGE_KEYS.dogProgress, newProgress)

  return updated
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const memories = await getMemories()
  const due = await getDueFlashcards()
  const progress = await getDogProgress()

  return {
    streak: progress.streak_days,
    memoriesCount: memories.length,
    dueReviews: due.length,
    dogStage: progress.stage,
    xp: progress.xp,
    recentTopics: memories
      .slice(-5)
      .reverse()
      .map((m) => m.source_title || m.summary.slice(0, 40))
  }
}

export async function getLastQuizAt(): Promise<number | null> {
  return (await storage.get<number>(STORAGE_KEYS.lastQuizAt)) ?? null
}

export async function setLastQuizAt(ts: number): Promise<void> {
  await storage.set(STORAGE_KEYS.lastQuizAt, ts)
}
