/**
 * exportUtils — Export canvas as PNG, and encode equation into shareable URL
 */

/** Download canvas as PNG */
export function exportPNG(canvas, filename = 'mathematronics.png') {
  const url = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
}

/** Encode equation to shareable URL (base64 + encodeURI) */
export function buildShareURL(equation) {
  const encoded = btoa(unescape(encodeURIComponent(equation)))
  const url = new URL(window.location.href)
  url.searchParams.set('eq', encoded)
  return url.toString()
}

/** Read equation from URL if present */
export function readEquationFromURL() {
  const params = new URLSearchParams(window.location.search)
  const encoded = params.get('eq')
  if (!encoded) return null
  try {
    return decodeURIComponent(escape(atob(encoded)))
  } catch { return null }
}

/** Copy text to clipboard */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    return true
  }
}

export default { exportPNG, buildShareURL, readEquationFromURL, copyToClipboard }
