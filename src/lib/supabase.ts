import { createClient, type SupabaseClient } from "@supabase/supabase-js"

import type {
  DogProgress,
  Flashcard,
  GeneratedMemoryContent,
  Memory,
  ReviewRecord,
  UserSettings
} from "~types"
import { createInitialSRState } from "~lib/spaced-repetition"

const url = process.env.PLASMO_PUBLIC_SUPABASE_URL ?? ""
const anonKey = process.env.PLASMO_PUBLIC_SUPABASE_ANON_KEY ?? ""

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null
  if (!client) client = createClient(url, anonKey)
  return client
}

export function isSupabaseConfigured(): boolean {
  return Boolean(url && anonKey)
}

export async function ensureAnonymousUser(
  supabase: SupabaseClient,
  localUserId: string
): Promise<void> {
  const { data } = await supabase
    .from("users")
    .select("id")
    .eq("id", localUserId)
    .maybeSingle()

  if (!data) {
    await supabase.from("users").insert({
      id: localUserId,
      display_name: "Memory Dog Friend"
    })
    await supabase.from("dog_progress").insert({
      user_id: localUserId,
      stage: "puppy",
      streak_days: 0,
      total_reviews: 0,
      total_memories: 0,
      xp: 0
    })
    await supabase.from("settings").insert({
      user_id: localUserId,
      quiz_interval_minutes: 15,
      sound_enabled: true,
      dog_size: "medium",
      theme: "system",
      notifications_enabled: true,
      daily_goal: 10,
      focus_mode: false
    })
  }
}

export async function saveMemoryToSupabase(
  supabase: SupabaseClient,
  userId: string,
  payload: {
    sourceUrl: string
    sourceTitle: string
    highlightedText: string
    generated: GeneratedMemoryContent
  }
): Promise<{ memory: Memory; flashcards: Flashcard[] }> {
  const sr = createInitialSRState()
  const { data: memory, error: memErr } = await supabase
    .from("memories")
    .insert({
      user_id: userId,
      source_url: payload.sourceUrl,
      source_title: payload.sourceTitle,
      highlighted_text: payload.highlightedText,
      summary: payload.generated.summary,
      keywords: payload.generated.keywords,
      ease_factor: sr.easeFactor,
      interval_days: sr.intervalDays,
      repetitions: sr.repetitions,
      due_date: sr.dueDate
    })
    .select()
    .single()

  if (memErr || !memory) throw memErr ?? new Error("Failed to save memory")

  const cards = payload.generated.questions.map((q) => ({
    memory_id: memory.id,
    user_id: userId,
    question: q.question,
    answer: q.answer,
    ease_factor: sr.easeFactor,
    interval_days: sr.intervalDays,
    repetitions: sr.repetitions,
    due_date: sr.dueDate
  }))

  const { data: flashcards, error: cardErr } = await supabase
    .from("flashcards")
    .insert(cards)
    .select()

  if (cardErr) throw cardErr

  const { data: progress } = await supabase
    .from("dog_progress")
    .select("total_memories")
    .eq("user_id", userId)
    .single()

  if (progress) {
    await supabase
      .from("dog_progress")
      .update({ total_memories: (progress.total_memories ?? 0) + 1 })
      .eq("user_id", userId)
  }

  return { memory: memory as Memory, flashcards: (flashcards ?? []) as Flashcard[] }
}

export async function fetchDueFlashcards(
  supabase: SupabaseClient,
  userId: string
): Promise<Flashcard[]> {
  const today = new Date().toISOString().split("T")[0]
  const { data, error } = await supabase
    .from("flashcards")
    .select("*")
    .eq("user_id", userId)
    .lte("due_date", today)
    .order("due_date", { ascending: true })
    .limit(20)

  if (error) throw error
  return (data ?? []) as Flashcard[]
}

export async function updateFlashcardSR(
  supabase: SupabaseClient,
  card: Flashcard,
  update: {
    ease_factor: number
    interval_days: number
    repetitions: number
    due_date: string
  }
): Promise<void> {
  await supabase
    .from("flashcards")
    .update({
      ...update,
      last_reviewed_at: new Date().toISOString()
    })
    .eq("id", card.id)
}

export async function logReview(
  supabase: SupabaseClient,
  record: Omit<ReviewRecord, "id" | "reviewed_at">
): Promise<void> {
  await supabase.from("reviews").insert({
    ...record,
    reviewed_at: new Date().toISOString()
  })
}

export async function fetchDogProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<DogProgress | null> {
  const { data } = await supabase
    .from("dog_progress")
    .select("*")
    .eq("user_id", userId)
    .single()
  return (data as DogProgress) ?? null
}

export async function fetchSettings(
  supabase: SupabaseClient,
  userId: string
): Promise<UserSettings | null> {
  const { data } = await supabase
    .from("settings")
    .select("*")
    .eq("user_id", userId)
    .single()

  if (!data) return null
  return {
    quizIntervalMinutes: data.quiz_interval_minutes,
    soundEnabled: data.sound_enabled,
    dogSize: data.dog_size,
    theme: data.theme,
    notificationsEnabled: data.notifications_enabled,
    dailyGoal: data.daily_goal,
    focusMode: data.focus_mode
  }
}

export async function updateSettings(
  supabase: SupabaseClient,
  userId: string,
  settings: Partial<UserSettings>
): Promise<void> {
  const row: Record<string, unknown> = {}
  if (settings.quizIntervalMinutes !== undefined)
    row.quiz_interval_minutes = settings.quizIntervalMinutes
  if (settings.soundEnabled !== undefined)
    row.sound_enabled = settings.soundEnabled
  if (settings.dogSize !== undefined) row.dog_size = settings.dogSize
  if (settings.theme !== undefined) row.theme = settings.theme
  if (settings.notificationsEnabled !== undefined)
    row.notifications_enabled = settings.notificationsEnabled
  if (settings.dailyGoal !== undefined) row.daily_goal = settings.dailyGoal
  if (settings.focusMode !== undefined) row.focus_mode = settings.focusMode

  await supabase.from("settings").update(row).eq("user_id", userId)
}
