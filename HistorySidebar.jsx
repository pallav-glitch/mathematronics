/**
 * HistorySidebar — Equation history list
 */
import useGraphStore from '../store/useGraphStore'

function HistorySidebar({ onClose }) {
  const { history, equation, setEquation, removeFromHistory, clearHistory } = useGraphStore()

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <span className="text-sm font-semibold">History</span>
        <div className="flex gap-1">
          {history.length > 0 && (
            <button className="btn-icon" onClick={clearHistory} title="Clear all">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3,6 5,6 21,6"/><path d="M19,6 L18,20a2,2 0 0,1-2,2H8a2,2 0 0,1-2-2L5,6m3,0V4a1,1 0 0,1,1-1h4a1,1 0 0,1,1,1v2"/>
              </svg>
            </button>
          )}
          <button className="btn-icon" onClick={onClose}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll p-2">
        {history.length === 0 ? (
          <div className="text-center text-sm text-slate-500 mt-8">
            <div className="text-3xl mb-2">📊</div>
            <div>No history yet.</div>
            <div className="text-xs mt-1">Enter an equation to get started.</div>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {history.map((eq, i) => (
              <div
                key={i}
                className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                  eq === equation
                    ? 'bg-brand-600/20 border border-brand-500/30'
                    : 'hover:bg-white/5 border border-transparent'
                }`}
                onClick={() => setEquation(eq)}
              >
                <span className="font-mono text-sm text-slate-200 truncate flex-1">{eq}</span>
                <button
                  className="opacity-0 group-hover:opacity-100 btn-icon w-6 h-6 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); removeFromHistory(eq) }}
                  title="Remove"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default HistorySidebar
