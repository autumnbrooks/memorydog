export type MessageType =
  | "SAVE_MEMORY"
  | "GET_DUE_CARD"
  | "SUBMIT_REVIEW"
  | "GET_STATS"
  | "SETTINGS_UPDATED"
  | "TRIGGER_QUIZ"
  | "DOG_MOOD"

export interface SaveMemoryPayload {
  highlightedText: string
  sourceUrl: string
  sourceTitle: string
}

export interface SaveMemoryResponse {
  success: boolean
  error?: string
  memoryId?: string
}

export interface GetDueCardResponse {
  card: {
    id: string
    question: string
    answer: string
  } | null
}

export interface SubmitReviewPayload {
  cardId: string
  rating: "easy" | "medium" | "hard"
}
