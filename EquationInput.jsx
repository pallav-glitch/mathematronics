/**
 * EquationInput — Smart equation input with auto-detect, suggestions, KaTeX preview
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import useGraphStore from '../store/useGraphStore'
import { PRESETS } from '../core/EquationParser'
import { TYPE_LABELS, debounce } from '../utils/mathHelpers'

// Simple KaTeX rendering helper (graceful fallback)
function renderKaTeX(expr) {
  try {
    if (window.katex) {
      return window.katex.renderToString(expr, { throwOnError: false, displayMode: false })
    }
  } catch {}
  return null
}

function EquationInput() {
  const { equation, equationType, equationError, isValid, setEquation } = useGraphStore()
  const [draft, setDraft] = useState(equation)
  const [showPresets, setShowPresets] = useState(false)
  const [katexHtml, setKatexHtml] = useState('')
  const inputRef = useRef(null)

  // Debounced equation update so we don't parse every keystroke
  const debouncedSet = useCallback(debounce((v) => setEquation(v), 300), [])

  useEffect(() => {
    debouncedSet(draft)
    // KaTeX preview (basic)
    const k = renderKaTeX(draft.replace(/\*/g, '\\cdot '))
    if (k) setKatexHtml(k)
  }, [draft])

  useEffect(() => {
    setDraft(equation)
  }, [equation])

  // Focus shortcut 'e'
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'e' && !e.ctrlKey && !e.metaKey && document.activeElement !== inputRef.current) {
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const pickPreset = (p) => {
    setDraft(p.expr)
    setEquation(p.expr)
    setShowPresets(false)
  }

  const typeColor = {
    standard:   'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    parametric: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    polar:      'bg-amber-500/10 text-amber-400 border-amber-500/20',
    implicit:   'bg-green-500/10 text-green-400 border-green-500/20',
    '3d':       'bg-rose-500/10 text-rose-400 border-rose-500/20',
  }

  return (
    <div className="panel-section flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="label-sm">Equation</span>
        <div className="flex items-center gap-2">
          {equationType && (
            <span className={`text-xs px-2 py-0.5 rounded-full border font-mono ${typeColor[equationType] || ''}`}>
              {TYPE_LABELS[equationType] || equationType}
            </span>
          )}
          <button
            className="btn-icon"
            title="Presets"
            onClick={() => setShowPresets(v => !v)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h10"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          className="input-equation pr-10"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="e.g. sin(x) or r=cos(3*theta)"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
        />
        {draft && (
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            onClick={() => { setDraft(''); setEquation('') }}
            title="Clear"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        )}
      </div>

      {/* Error */}
      {!isValid && equationError && (
        <div className="flex items-start gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 flex-shrink-0">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span className="font-mono">{equationError}</span>
        </div>
      )}

      {/* KaTeX preview */}
      {katexHtml && isValid && (
        <div
          className="text-sm text-center px-2 py-1 rounded-lg bg-white/3 border border-white/5 overflow-hidden"
          dangerouslySetInnerHTML={{ __html: katexHtml }}
        />
      )}

      {/* Presets dropdown */}
      {showPresets && (
        <div className="rounded-xl border border-white/10 overflow-hidden shadow-2xl bg-[#111827]">
          <div className="px-3 py-2 text-xs text-slate-500 border-b border-white/5">Quick Presets</div>
          <div className="max-h-48 overflow-y-auto">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 transition-colors text-left group"
                onClick={() => pickPreset(p)}
              >
                <span className="text-sm text-slate-200">{p.label}</span>
                <span className="font-mono text-xs text-slate-500 group-hover:text-cyan-400 transition-colors truncate max-w-[120px]">
                  {p.expr}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hints */}
      <div className="text-xs text-slate-500 space-y-0.5">
        <div>Supports: <span className="text-slate-400 font-mono">sin, cos, tan, log, sqrt, ^, e, pi</span></div>
        <div>Parametric: <span className="text-slate-400 font-mono">x=cos(t), y=sin(t)</span></div>
        <div>Polar: <span className="text-slate-400 font-mono">r=cos(3*theta)</span></div>
        <div>3D: <span className="text-slate-400 font-mono">sin(sqrt(x^2+y^2))</span></div>
      </div>
    </div>
  )
}

export default EquationInput
