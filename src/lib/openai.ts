import type { GeneratedMemoryContent } from "~types"

const OPENAI_URL = "https://api.openai.com/v1/chat/completions"
const MODEL = "gpt-4o-mini"

const SYSTEM_PROMPT = `You are a study assistant for Memory Dog, a cozy learning extension.
Given highlighted text from a webpage, produce active recall study material.
Respond ONLY with valid JSON matching this schema:
{
  "summary": "2-3 sentence concise summary",
  "keywords": ["keyword1", "keyword2", ...],
  "questions": [
    { "question": "active recall question", "answer": "concise answer" }
  ]
}
Generate exactly 3 questions. Keep language clear and exam-friendly.`

export class OpenAIError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message)
    this.name = "OpenAIError"
  }
}

export async function generateMemoryContent(
  highlightedText: string,
  apiKey: string,
  context?: { pageTitle?: string; pageUrl?: string }
): Promise<GeneratedMemoryContent> {
  const userContent = [
    context?.pageTitle && `Page: ${context.pageTitle}`,
    context?.pageUrl && `URL: ${context.pageUrl}`,
    `Highlighted text:\n${highlightedText.slice(0, 4000)}`
  ]
    .filter(Boolean)
    .join("\n\n")

  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userContent }
      ]
    })
  })

  if (!res.ok) {
    const err = await res.text()
    throw new OpenAIError(`OpenAI request failed: ${err}`, res.status)
  }

  const data = await res.json()
  const raw = data.choices?.[0]?.message?.content
  if (!raw) throw new OpenAIError("Empty response from OpenAI")

  return parseGeneratedContent(raw)
}

export function parseGeneratedContent(raw: string): GeneratedMemoryContent {
  const parsed = JSON.parse(raw) as GeneratedMemoryContent
  if (!parsed.summary || !Array.isArray(parsed.questions)) {
    throw new OpenAIError("Invalid JSON structure from OpenAI")
  }
  return {
    summary: parsed.summary,
    keywords: parsed.keywords ?? [],
    questions: parsed.questions.slice(0, 3).map((q) => ({
      question: q.question,
      answer: q.answer
    }))
  }
}

/** Fallback when API unavailable — still usable offline */
export function generateFallbackContent(
  highlightedText: string
): GeneratedMemoryContent {
  const snippet = highlightedText.slice(0, 120).trim()
  const words = snippet.split(/\s+/).slice(0, 5)
  return {
    summary: `Key idea: ${snippet}${highlightedText.length > 120 ? "…" : ""}`,
    keywords: words,
    questions: [
      {
        question: `What is the main point of: "${snippet.slice(0, 60)}…"?`,
        answer: snippet
      },
      {
        question: "List the key terms from this highlight.",
        answer: words.join(", ") || snippet
      },
      {
        question: "Explain this concept in your own words.",
        answer: highlightedText.slice(0, 200)
      }
    ]
  }
}
