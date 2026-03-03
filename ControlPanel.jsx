/**
 * ControlPanel — Left sidebar: playback controls, visualization modes, options
 */
import useGraphStore from '../store/useGraphStore'
import { useEffect, useCallback } from 'react'

const SPEEDS = [0.25, 0.5, 1, 2, 4]
const VIZ_MODES = [
  { id: 'trace',      label: 'Trace',       icon: '〜', desc: 'Animated drawing' },
  { id: 'area',       label: 'Area',        icon: '▦',  desc: 'Area under curve' },
  { id: 'derivative', label: 'Derivative',  icon: "f'", desc: 'Tangent animation' },
  { id: 'integral',   label: 'Integral',    icon: '∫',  desc: 'Integral accumulation' },
]

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center justify-between cursor-pointer gap-3">
      <span className="text-sm text-slate-300">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-surface-400'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
      </button>
    </label>
  )
}

function PlaybackControls() {
  const { isPlaying, speed, loop, setPlaying, setSpeed, setLoop } = useGraphStore()

  const replay = useCallback(() => {
    // Reset and replay by toggling off/on
    setPlaying(false)
    setTimeout(() => setPlaying(true), 50)
  }, [setPlaying])

  useEffect(() => {
    const handler = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return
      if (e.key === ' ') { e.preventDefault(); setPlaying(!isPlaying) }
      if (e.key === 'r' || e.key === 'R') replay()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isPlaying, setPlaying, replay])

  return (
    <div className="panel-section flex flex-col gap-3">
      <span className="label-sm">Playback</span>

      {/* Play/Pause/Replay */}
      <div className="flex items-center gap-2">
        <button
          className="btn-primary flex-1"
          onClick={() => setPlaying(!isPlaying)}
          title="Space"
        >
          {isPlaying ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              Pause
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
              Play
            </>
          )}
        </button>
        <button className="btn-icon w-9 h-9" onClick={replay} title="Replay (R)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
        </button>
      </div>

      {/* Speed */}
      <div className="flex flex-col gap-1.5">
        <span className="label-sm">Speed</span>
        <div className="flex items-center gap-1.5">
          {SPEEDS.map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`flex-1 py-1 text-xs font-mono rounded-lg border transition-all ${
                speed === s
                  ? 'bg-brand-600 border-brand-500 text-white'
                  : 'bg-surface-600 border-surface-400 text-slate-400 hover:text-slate-200 hover:border-slate-500'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <Toggle checked={loop} onChange={setLoop} label="Loop animation" />
    </div>
  )
}

function VizModeSelector() {
  const { vizMode, equationType, setVizMode } = useGraphStore()
  const is3D = equationType === '3d'

  return (
    <div className="panel-section flex flex-col gap-3">
      <span className="label-sm">Visualization Mode</span>
      <div className="grid grid-cols-2 gap-1.5">
        {VIZ_MODES.map(m => (
          <button
            key={m.id}
            onClick={() => setVizMode(m.id)}
            disabled={is3D}
            className={`flex flex-col items-start gap-0.5 p-2.5 rounded-lg border text-left transition-all ${
              vizMode === m.id
                ? 'bg-brand-600/20 border-brand-500/50 text-brand-300'
                : 'bg-surface-600 border-surface-400 text-slate-400 hover:border-slate-500 hover:text-slate-200'
            } ${is3D ? 'opacity-40 cursor-not-allowed' : ''}`}
          >
            <span className="font-mono text-base leading-none">{m.icon}</span>
            <span className="text-xs font-medium">{m.label}</span>
            <span className="text-[10px] opacity-70">{m.desc}</span>
          </button>
        ))}
      </div>
      {is3D && <p className="text-xs text-slate-500">3D surface — drag to rotate, scroll to zoom</p>}
    </div>
  )
}

function DisplayOptions() {
  const {
    showGrid, showAxes, showLabels, particleTrails, glowEffect,
    setShowGrid, setShowAxes, setShowLabels, setParticleTrails, setGlowEffect,
  } = useGraphStore()

  return (
    <div className="panel-section flex flex-col gap-2.5">
      <span className="label-sm">Display</span>
      <Toggle checked={showGrid}       onChange={setShowGrid}       label="Grid" />
      <Toggle checked={showAxes}       onChange={setShowAxes}       label="Axes" />
      <Toggle checked={showLabels}     onChange={setShowLabels}     label="Labels" />
      <Toggle checked={particleTrails} onChange={setParticleTrails} label="Particle trails" />
    </div>
  )
}

function ControlPanel() {
  return (
    <div className="flex flex-col gap-3 overflow-y-auto h-full py-3 px-3 sidebar-scroll">
      <PlaybackControls />
      <VizModeSelector />
      <DisplayOptions />
    </div>
  )
}

export default ControlPanel
