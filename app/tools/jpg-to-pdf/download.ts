// app/tools/jpg-to-pdf/download.ts

// ── Single download ────────────────────────────────────────────────────────
// The anchor is attached to the DOM (Firefox needs that) and the blob URL is
// revoked late — revoking right after click() cancels the download in several
// browsers, which is what broke multi-file output.
export function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.rel = "noopener"
  link.style.display = "none"
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// ── Several downloads, spaced out ──────────────────────────────────────────
export async function downloadSequentially(
  files: { blob: Blob; fileName: string }[],
  gapMs = 450
): Promise<void> {
  for (let i = 0; i < files.length; i++) {
    triggerDownload(files[i].blob, files[i].fileName)
    if (i < files.length - 1) await new Promise((resolve) => setTimeout(resolve, gapMs))
  }
}
