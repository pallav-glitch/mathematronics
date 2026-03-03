/**
 * AIPanel — AI assistant that explains equations and suggests transforms
 * Uses Anthropic Claude API via the built-in endpoint
 */
import { useState } from 'react'
import useGraphStore from '../store/useGraphStore'

async function askClaude(equation, equationType) {
  const prompt = `You are a math assistant inside Mathematronics, a professional math visualization tool.

The user has entered this equation: "${equation}" (detected type: ${equationType})

Please provide a JSON response ONLY (no markdown, no preamble) with these fields:
{
  "what": "1-2 sentence plain-English explanation of what this equation represents mathematically",
  "realWorld": "1-2 real-world applications or examples",
  "behavior": "Brief description of key behaviors (e.g. periodicity, symmetry, asymptotes)",
  "related": ["3 related or transformed equations as strings"],
  "interesting": "One surprising or beautiful property of this equation"
}`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    })
  })

  const data = await response.json()
  const text = data.content?.map(b => b.text || '').join('') || ''
  const clean = text.replace(/```json|```/g, '').trim()
  return JSON.parse(clean)
}

function AIPanel({ onClose }) {
  const { equation, equationType } = useGraphStore()
  const { setEquation } = useGraphStore()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const analyze = async () => {
    if (!equation) return
    setLoading(true)
    setError(null)
    try {
      const res = await askClaude(equation, equationType)
      setResult(res)
    } catch (e) {
      setError('Could not analyze equation. Check API connectivity.')
    }
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-base">✨</span>
          <span className="text-sm font-semibold">AI Explainer</span>
        </div>
        <button className="btn-icon" onClick={onClose}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll p-4 flex flex-col gap-4">
        <div className="panel-section">
          <div className="label-sm mb-1">Current equation</div>
          <div className="font-mono text-sm text-cyan-400 mt-1">{equation || '—'}</div>
        </div>

        <button
          className="btn-primary justify-center"
          onClick={analyze}
          disabled={loading || !equation}
        >
          {loading ? (
            <>
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Analyzing…
            </>
          ) : (
            <>
              <span>✨</span>
              Explain this equation
            </>
          )}
        </button>

        {error && (
          <div className="text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {result && (
          <div className="flex flex-col gap-3">
            {[
              { label: 'What it is', value: result.what, icon: '📐' },
              { label: 'Real-world use', value: result.realWorld, icon: '🌍' },
              { label: 'Key behaviors', value: result.behavior, icon: '📈' },
              { label: 'Interesting fact', value: result.interesting, icon: '✨' },
            ].map(({ label, value, icon }) => value && (
              <div key={label} className="panel-section">
                <div className="label-sm mb-1.5">{icon} {label}</div>
                <p className="text-sm text-slate-300 leading-relaxed">{value}</p>
              </div>
            ))}

            {result.related?.length > 0 && (
              <div className="panel-section">
                <div className="label-sm mb-2">🔀 Related equations</div>
                <div className="flex flex-col gap-1.5">
                  {result.related.map((eq, i) => (
                    <button
                      key={i}
                      onClick={() => setEquation(eq)}
                      className="w-full text-left px-3 py-2 rounded-lg bg-surface-600 hover:bg-brand-600/20 border border-surface-400 hover:border-brand-500/40 font-mono text-sm text-slate-300 hover:text-brand-300 transition-all"
                    >
                      {eq}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!result && !loading && (
          <div className="text-center text-sm text-slate-500 mt-4">
            <div className="text-3xl mb-2">🤖</div>
            <div>Click Explain to get an AI-powered breakdown of your equation.</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AIPanel
