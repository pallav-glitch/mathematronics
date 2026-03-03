/**
 * mathHelpers — Misc math utilities
 */

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

export const lerp = (a, b, t) => a + (b - a) * t

export const mapRange = (v, a1, b1, a2, b2) => a2 + ((v - a1) / (b1 - a1)) * (b2 - a2)

export const debounce = (fn, delay) => {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay) }
}

export const throttle = (fn, limit) => {
  let last = 0
  return (...args) => { const now = Date.now(); if (now - last >= limit) { last = now; fn(...args) } }
}

/** Format a number nicely: 3.14159 → "3.142" */
export const fmt = (n, decimals = 3) => {
  if (typeof n !== 'number' || !isFinite(n)) return '—'
  return n.toFixed(decimals)
}

/** Pretty equation type labels */
export const TYPE_LABELS = {
  standard:   'y = f(x)',
  parametric: 'Parametric',
  polar:      'Polar r = f(θ)',
  implicit:   'Implicit',
  '3d':       '3D Surface',
}

/** Keyboard shortcut map */
export const SHORTCUTS = [
  { keys: ['Space'],      action: 'Play / Pause' },
  { keys: ['R'],          action: 'Replay animation' },
  { keys: ['D'],          action: 'Toggle dark mode' },
  { keys: ['G'],          action: 'Toggle grid' },
  { keys: ['E'],          action: 'Focus equation input' },
  { keys: ['+', '='],     action: 'Zoom in' },
  { keys: ['-'],          action: 'Zoom out' },
  { keys: ['0'],          action: 'Reset zoom/pan' },
  { keys: ['Ctrl+S'],     action: 'Export PNG' },
  { keys: ['Ctrl+L'],     action: 'Share URL' },
]

export default { clamp, lerp, mapRange, debounce, throttle, fmt, TYPE_LABELS, SHORTCUTS }
