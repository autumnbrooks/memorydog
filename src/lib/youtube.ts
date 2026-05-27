/** Extract transcript-like text from YouTube watch pages */
export function isYouTubeWatchPage(): boolean {
  return /youtube\.com\/watch/.test(window.location.href)
}

export function extractYouTubeTranscriptText(): string | null {
  const segments = document.querySelectorAll(
    "ytd-transcript-segment-renderer .segment-text, .ytp-caption-segment"
  )
  if (segments.length === 0) return null

  const lines = Array.from(segments)
    .map((el) => el.textContent?.trim())
    .filter(Boolean)

  return lines.length > 0 ? lines.join(" ") : null
}

export function getSelectionOrTranscript(): string {
  const sel = window.getSelection()?.toString().trim()
  if (sel && sel.length > 10) return sel

  if (isYouTubeWatchPage()) {
    const transcript = extractYouTubeTranscriptText()
    if (transcript) return transcript.slice(0, 2000)
  }

  return sel ?? ""
}
