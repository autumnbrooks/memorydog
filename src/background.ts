import {
  generateFallbackContent,
  generateMemoryContent
} from "~lib/openai"
import {
  getDueFlashcards,
  getOrCreateUserId,
  getSettings,
  saveLocalMemory,
  setLastQuizAt,
  submitReview
} from "~lib/local-storage"
import {
  ensureAnonymousUser,
  fetchDueFlashcards,
  getSupabase,
  isSupabaseConfigured,
  saveMemoryToSupabase
} from "~lib/supabase"
import type {
  GetDueCardResponse,
  SaveMemoryPayload,
  SaveMemoryResponse,
  SubmitReviewPayload
} from "~background/messages"

const QUIZ_ALARM = "memory-dog-quiz"

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-to-dog-memory",
    title: "Save to Dog Memory 🐕",
    contexts: ["selection"]
  })

  setupQuizAlarm()
})

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "save-to-dog-memory" || !info.selectionText || !tab?.id)
    return

  chrome.tabs.sendMessage(tab.id, {
    type: "SAVE_SELECTION",
    text: info.selectionText
  })
})

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== QUIZ_ALARM) return
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
  const tab = tabs[0]
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: "TRIGGER_QUIZ" }).catch(() => {})
  }
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse).catch((e) => {
    sendResponse({ success: false, error: String(e) })
  })
  return true
})

async function handleMessage(
  message: { type: string; payload?: unknown }
): Promise<unknown> {
  switch (message.type) {
    case "SAVE_MEMORY":
      return saveMemory(message.payload as SaveMemoryPayload)
    case "GET_DUE_CARD":
      return getDueCard()
    case "SUBMIT_REVIEW":
      return handleReview(message.payload as SubmitReviewPayload)
    case "SETTINGS_UPDATED":
      await setupQuizAlarm()
      return { ok: true }
    case "GET_STATS": {
      const { getDashboardStats } = await import("~lib/local-storage")
      return getDashboardStats()
    }
    default:
      return { ok: false }
  }
}

async function saveMemory(
  payload: SaveMemoryPayload
): Promise<SaveMemoryResponse> {
  const apiKey = process.env.PLASMO_PUBLIC_OPENAI_API_KEY ?? ""
  let generated

  try {
    if (apiKey) {
      generated = await generateMemoryContent(
        payload.highlightedText,
        apiKey,
        { pageTitle: payload.sourceTitle, pageUrl: payload.sourceUrl }
      )
    } else {
      generated = generateFallbackContent(payload.highlightedText)
    }
  } catch {
    generated = generateFallbackContent(payload.highlightedText)
  }

  const supabase = getSupabase()
  if (isSupabaseConfigured() && supabase) {
    const userId = await getOrCreateUserId()
    await ensureAnonymousUser(supabase, userId)
    const result = await saveMemoryToSupabase(supabase, userId, {
      sourceUrl: payload.sourceUrl,
      sourceTitle: payload.sourceTitle,
      highlightedText: payload.highlightedText,
      generated
    })
    return { success: true, memoryId: result.memory.id }
  }

  const bundle = await saveLocalMemory({
    sourceUrl: payload.sourceUrl,
    sourceTitle: payload.sourceTitle,
    highlightedText: payload.highlightedText,
    generated
  })

  return { success: true, memoryId: bundle.memory.id }
}

async function getDueCard(): Promise<GetDueCardResponse> {
  const supabase = getSupabase()
  const userId = await getOrCreateUserId()

  let cards
  if (isSupabaseConfigured() && supabase) {
    cards = await fetchDueFlashcards(supabase, userId)
  } else {
    cards = await getDueFlashcards()
  }

  const card = cards[0]
  if (!card) return { card: null }

  await setLastQuizAt(Date.now())
  return {
    card: {
      id: card.id,
      question: card.question,
      answer: card.answer
    }
  }
}

async function handleReview(payload: SubmitReviewPayload) {
  const updated = await submitReview(payload.cardId, payload.rating)
  return { success: Boolean(updated), card: updated }
}

async function setupQuizAlarm() {
  const settings = await getSettings()
  chrome.alarms.clear(QUIZ_ALARM)
  chrome.alarms.create(QUIZ_ALARM, {
    periodInMinutes: Math.max(1, settings.quizIntervalMinutes)
  })
}
