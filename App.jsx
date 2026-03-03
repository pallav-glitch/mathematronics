/**
 * App.jsx — Root layout with sidebar, canvas, panels
 */
import { useState, useEffect, useCallback } from 'react'
import { Toaster } from 'react-hot-toast'
import useGraphStore from './store/useGraphStore'
import Topbar from './components/Topbar'
import EquationInput from './components/EquationInput'
import ControlPanel from './components/ControlPanel'
import GraphCanvas from './components/GraphCanvas'
import HistorySidebar from './components/HistorySidebar'
import AIPanel from './components/AIPanel'
import { exportPNG, buildShareURL, copyToClipboard } from './utils/exportUtils'
import toast from 'react-hot-toast'

function App() {
  const { darkMode, toggleDark, showGrid, setShowGrid } = useGraphStore()
  const [fps, setFps] = useState(60)
  const [rightPanel, setRightPanel] = useState(null) // null | 'history' | 'ai'

  // Apply dark mode class on mount
  useEffect(() => {
    document.documentElement.classList.toggle('light', !darkMode)
  }, [darkMode])

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return
      const key = e.key

      if (key === 'd' || key === 'D') toggleDark()
      if (key === 'g' || key === 'G') setShowGrid(!showGrid)
      if (key === '+' || key === '=') {
        const r = window.__mathRenderer
        if (r) r.zoom = Math.min(500, r.zoom * 1.2)
      }
      if (key === '-') {
        const r = window.__mathRenderer
        if (r) r.zoom = Math.max(10, r.zoom * 0.8)
      }
      if (key === '0') {
        const r = window.__mathRenderer
        if (r) { r.zoom = 40; r.panX = 0; r.panY = 0 }
      }
      if ((e.ctrlKey || e.metaKey) && key === 's') {
        e.preventDefault()
        const canvas = window.__mathCanvas
        if (canvas) { exportPNG(canvas); toast.success('PNG exported!') }
      }
      if ((e.ctrlKey || e.metaKey) && key === 'l') {
        e.preventDefault()
        const url = buildShareURL(useGraphStore.getState().equation)
        copyToClipboard(url).then(() => toast.success('Link copied!'))
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [darkMode, showGrid, toggleDark, setShowGrid])

  const togglePanel = (panel) => setRightPanel(p => p === panel ? null : panel)

  return (
    <div className={`flex flex-col h-screen ${darkMode ? '' : 'light'}`}>
      <Topbar fps={fps} />

      <div className="flex flex-1 overflow-hidden relative">
        {/* ── LEFT SIDEBAR ── */}
        <aside className={`flex flex-col border-r border-white/5 flex-shrink-0 transition-all duration-300
          ${darkMode ? 'bg-[#0c1220]' : 'bg-white border-slate-200'}
          w-72 lg:w-80`}>

          {/* Equation Input */}
          <div className="p-3 border-b border-white/5">
            <EquationInput />
          </div>

          {/* Controls */}
          <div className="flex-1 overflow-hidden">
            <ControlPanel />
          </div>

          {/* Panel toggles at bottom */}
          <div className="flex items-center gap-1 p-3 border-t border-white/5">
            <button
              className={`flex-1 btn-ghost justify-center text-xs gap-1.5 ${rightPanel === 'history' ? 'text-brand-400 bg-brand-500/10' : ''}`}
              onClick={() => togglePanel('history')}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/>
              </svg>
              History
            </button>
            <button
              className={`flex-1 btn-ghost justify-center text-xs gap-1.5 ${rightPanel === 'ai' ? 'text-brand-400 bg-brand-500/10' : ''}`}
              onClick={() => togglePanel('ai')}
            >
              <span>✨</span>
              AI Explain
            </button>
          </div>
        </aside>

        {/* ── CANVAS AREA ── */}
        <main className="flex-1 relative overflow-hidden">
          <GraphCanvas onFpsUpdate={setFps} />

          {/* Canvas overlays */}
          <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
            <div className="glass rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-400">
              Scroll to zoom · Drag to pan · Dbl-click to reset
            </div>
          </div>
        </main>

        {/* ── RIGHT PANEL ── */}
        {rightPanel && (
          <aside className={`flex flex-col border-l border-white/5 flex-shrink-0 w-72
            ${darkMode ? 'bg-[#0c1220]' : 'bg-white border-slate-200'}`}>
            {rightPanel === 'history' && (
              <HistorySidebar onClose={() => setRightPanel(null)} />
            )}
            {rightPanel === 'ai' && (
              <AIPanel onClose={() => setRightPanel(null)} />
            )}
          </aside>
        )}
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#111827',
            color: '#f1f5f9',
            border: '1px solid #1e293b',
            fontFamily: 'Sora, sans-serif',
            fontSize: '13px',
          }
        }}
      />
    </div>
  )
}

export default App
