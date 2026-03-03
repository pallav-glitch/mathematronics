/**
 * EquationParser — Smart math equation parser using math.js
 * Detects equation type: standard, parametric, polar, implicit, 3D
 */

import * as math from 'mathjs'

// Equation type constants
export const EQ_TYPES = {
  STANDARD: 'standard',     // y = f(x)
  PARAMETRIC: 'parametric', // x(t), y(t)
  POLAR: 'polar',           // r = f(θ)
  IMPLICIT: 'implicit',     // F(x,y) = 0
  THREED: '3d',             // z = f(x,y)
}

// Preset equations for quick access
export const PRESETS = [
  { label: 'Sine Wave',     expr: 'sin(x)',             type: EQ_TYPES.STANDARD },
  { label: 'Parabola',      expr: 'x^2',                type: EQ_TYPES.STANDARD },
  { label: 'Spiral',        expr: 'r = theta',          type: EQ_TYPES.POLAR },
  { label: 'Lissajous',     expr: 'x=sin(3t), y=sin(2t)', type: EQ_TYPES.PARAMETRIC },
  { label: 'Rose',          expr: 'r = cos(3*theta)',   type: EQ_TYPES.POLAR },
  { label: 'Butterfly',     expr: 'x=sin(t)*(e^cos(t)-2*cos(4t)), y=cos(t)*(e^cos(t)-2*cos(4t))', type: EQ_TYPES.PARAMETRIC },
  { label: 'Damped Sine',   expr: 'sin(x) * e^(-x/5)', type: EQ_TYPES.STANDARD },
  { label: 'Ellipse',       expr: 'x=2*cos(t), y=sin(t)', type: EQ_TYPES.PARAMETRIC },
  { label: 'Saddle',        expr: 'x^2 - y^2',         type: EQ_TYPES.THREED },
  { label: 'Wave 3D',       expr: 'sin(sqrt(x^2+y^2))', type: EQ_TYPES.THREED },
  { label: 'Cycloid',       expr: 'x=t-sin(t), y=1-cos(t)', type: EQ_TYPES.PARAMETRIC },
  { label: 'Cardioid',      expr: 'r = 1 - cos(theta)', type: EQ_TYPES.POLAR },
  { label: 'Tan',           expr: 'tan(x)',             type: EQ_TYPES.STANDARD },
  { label: 'Log',           expr: 'log(x)',             type: EQ_TYPES.STANDARD },
  { label: 'Sinh',          expr: 'sinh(x)',            type: EQ_TYPES.STANDARD },
]

/**
 * Detect what kind of equation the user typed
 */
export function detectEquationType(raw) {
  const s = raw.trim().toLowerCase()

  // Parametric: "x=..., y=..."  or  "x(t)=..., y(t)=..."
  if (/x\s*(\(t\))?\s*=.+[,;]\s*y\s*(\(t\))?\s*=/.test(s)) return EQ_TYPES.PARAMETRIC

  // Polar: "r = ..." or starts with "r="
  if (/^r\s*=/.test(s)) return EQ_TYPES.POLAR

  // 3D: contains both x and y variables in a plain expression, or z=f(x,y)
  if (/^z\s*=/.test(s)) return EQ_TYPES.THREED
  if (/\bx\b/.test(s) && /\by\b/.test(s) && !/^y\s*=/.test(s)) return EQ_TYPES.THREED

  // Implicit: contains both x and y but written as equation
  if (/\bx\b/.test(s) && /\by\b/.test(s)) return EQ_TYPES.IMPLICIT

  // Default: standard y = f(x)
  return EQ_TYPES.STANDARD
}

/**
 * Parse a standard equation string into a callable function
 * Strips leading "y=" if present
 */
export function parseStandard(raw) {
  let expr = raw.trim()
  expr = expr.replace(/^y\s*=\s*/i, '')
  const compiled = math.compile(expr)
  return (x) => {
    try {
      const val = compiled.evaluate({ x })
      return typeof val === 'number' && isFinite(val) ? val : null
    } catch { return null }
  }
}

/**
 * Parse a polar equation: r = f(θ)
 */
export function parsePolar(raw) {
  let expr = raw.trim()
  expr = expr.replace(/^r\s*=\s*/i, '')
  const compiled = math.compile(expr)
  return (theta) => {
    try {
      const val = compiled.evaluate({ theta, t: theta })
      return typeof val === 'number' && isFinite(val) ? val : null
    } catch { return null }
  }
}

/**
 * Parse parametric equations: "x=expr1, y=expr2"
 * Returns { xFn(t), yFn(t) }
 */
export function parseParametric(raw) {
  const parts = raw.split(/[,;]/)
  if (parts.length < 2) throw new Error('Parametric needs x=..., y=...')

  const xPart = parts[0].replace(/^x\s*(\(t\))?\s*=\s*/i, '').trim()
  const yPart = parts[1].replace(/^y\s*(\(t\))?\s*=\s*/i, '').trim()

  const xComp = math.compile(xPart)
  const yComp = math.compile(yPart)

  return {
    xFn: (t) => { try { const v = xComp.evaluate({ t }); return isFinite(v) ? v : null } catch { return null } },
    yFn: (t) => { try { const v = yComp.evaluate({ t }); return isFinite(v) ? v : null } catch { return null } },
  }
}

/**
 * Parse 3D: z = f(x, y)
 */
export function parse3D(raw) {
  let expr = raw.trim()
  expr = expr.replace(/^z\s*=\s*/i, '')
  const compiled = math.compile(expr)
  return (x, y) => {
    try {
      const val = compiled.evaluate({ x, y })
      return typeof val === 'number' && isFinite(val) ? val : null
    } catch { return null }
  }
}

/**
 * Validate any equation expression safely
 */
export function validateEquation(raw) {
  if (!raw || raw.trim().length === 0) return { valid: false, error: 'Empty equation' }
  const type = detectEquationType(raw)
  try {
    switch (type) {
      case EQ_TYPES.STANDARD: parseStandard(raw); break
      case EQ_TYPES.POLAR:    parsePolar(raw);    break
      case EQ_TYPES.PARAMETRIC: parseParametric(raw); break
      case EQ_TYPES.THREED:  parse3D(raw);        break
    }
    return { valid: true, type }
  } catch (e) {
    return { valid: false, error: e.message, type }
  }
}

/**
 * Compute derivative numerically
 */
export function numericalDerivative(fn, x, h = 1e-5) {
  const f1 = fn(x + h)
  const f0 = fn(x - h)
  if (f1 === null || f0 === null) return null
  return (f1 - f0) / (2 * h)
}

/**
 * Compute integral using Simpson's rule
 */
export function simpsonIntegral(fn, a, b, n = 1000) {
  if (n % 2 !== 0) n++
  const h = (b - a) / n
  let sum = fn(a) + fn(b)
  for (let i = 1; i < n; i++) {
    const x = a + i * h
    const y = fn(x)
    if (y === null) continue
    sum += (i % 2 === 0 ? 2 : 4) * y
  }
  return (h / 3) * sum
}

export default { detectEquationType, parseStandard, parsePolar, parseParametric, parse3D, validateEquation }
