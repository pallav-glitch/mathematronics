/**
 * Topbar — App header with logo, toolbar actions, theme toggle
 */
import { useState } from 'react'
import useGraphStore from '../store/useGraphStore'
import { exportPNG, buildShareURL, copyToClipboard } from '../utils/exportUtils'
import toast from 'react-hot-toast'

function Topbar({ fps }) {
  const { darkMode, toggleDark, equation } = useGraphStore()
  const [showShortcuts, setShowShortcuts] = useState(false)

  const handleExportPNG = () => {
    const canvas = window.__mathCanvas
    if (!canvas) return toast.error('Canvas not ready')
    exportPNG(canvas, `mathematronics-${Date.now()}.png`)
    toast.success('PNG exported!')
  }

  const handleShare = async () => {
    const url = buildShareURL(equation)
    await copyToClipboard(url)
    toast.success('Link copied to clipboard!')
  }

  return (
    <header className="flex items-center justify-between h-13 px-4 border-b border-white/5 glass flex-shrink-0 z-20 relative">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #22d3ee)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
          ∑
        </div>
        <div>
          <span className="font-bold text-sm tracking-tight">
            <span className="text-gradient">Mathem</span>tronics
          </span>
          <div className="text-[10px] text-slate-500 font-mono leading-none">Math Visual Animator</div>
        </div>
      </div>

      {/* FPS indicator */}
      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-600 border border-surface-400">
        <span className={`w-1.5 h-1.5 rounded-full ${fps >= 55 ? 'bg-green-400' : fps >= 30 ? 'bg-amber-400' : 'bg-rose-400'}`} />
        <span className="font-mono text-[10px] text-slate-400">{fps} fps</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button className="btn-ghost hidden sm:flex" onClick={handleExportPNG} title="Export PNG (Ctrl+S)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>

        <button className="btn-ghost hidden sm:flex" onClick={handleShare} title="Share URL (Ctrl+L)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
          Share
        </button>

        {/* Shortcuts help */}
        <button className="btn-icon" onClick={() => setShowShortcuts(v => !v)} title="Keyboard shortcuts">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </button>

        {/* Dark mode */}
        <button className="btn-icon" onClick={toggleDark} title="Toggle theme (D)">
          {darkMode ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
      </div>

      {/* Shortcuts modal */}
      {showShortcuts && (
        <div className="absolute top-14 right-4 z-50 glass rounded-xl border border-white/10 p-4 w-64 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Shortcuts</span>
            <button className="btn-icon" onClick={() => setShowShortcuts(false)}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          {[
            ['Space', 'Play / Pause'],
            ['R', 'Replay'],
            ['D', 'Dark mode'],
            ['G', 'Toggle grid'],
            ['E', 'Focus input'],
            ['+/-', 'Zoom in/out'],
            ['0', 'Reset view'],
            ['Ctrl+S', 'Export PNG'],
            ['Ctrl+L', 'Share URL'],
            ['Dbl-click', 'Reset pan/zoom'],
          ].map(([key, action]) => (
            <div key={key} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0">
              <span className="text-xs text-slate-400">{action}</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-surface-600 border border-surface-400 rounded text-slate-300">{key}</kbd>
            </div>
          ))}
        </div>
      )}
    </header>
  )
}

export default Topbar
