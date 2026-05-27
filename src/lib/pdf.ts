/**
 * PDF text extraction (bonus) — requires PDF.js on allowed pages.
 * MVP stub: detect PDF viewer URLs and surface a hint to highlight after render.
 */
export function isPdfViewerPage(): boolean {
  return (
    /\.pdf($|\?)/i.test(window.location.pathname + window.location.search) ||
    document.contentType === "application/pdf"
  )
}

export function getPdfPageHint(): string | null {
  if (!isPdfViewerPage()) return null
  return "Open the PDF in Chrome’s viewer, then highlight text to save to Dog Memory."
}
