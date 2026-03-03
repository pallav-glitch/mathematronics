/**
 * GraphCanvas — Main canvas component that ties AnimationEngine + GraphRenderer
 */
import { useEffect, useRef, useCallback } from 'react'
import useGraphStore from '../store/useGraphStore'
import { GraphRenderer } from '../core/GraphRenderer'
import { Renderer3D } from '../core/Renderer3D'
import { AnimationEngine, FPSMonitor } from '../core/AnimationEngine'
import { useCanvasPanZoom } from '../hooks/useCanvasPanZoom'
import { EQ_TYPES } from '../core/EquationParser'
import { readEquationFromURL } from '../utils/exportUtils'

function GraphCanvas({ onFpsUpdate }) {
  const canvasRef   = useRef(null)
  const rendererRef = useRef(null)
  const renderer3DRef = useRef(null)
  const engineRef   = useRef(null)
  const fpsRef      = useRef(new FPSMonitor())
  const progressRef = useRef(0)

  const {
    equation, equationType, isValid,
    isPlaying, speed, duration, loop,
    showGrid, showAxes, showLabels, darkMode, particleTrails, glowEffect,
    vizMode,
    setPlaying,
    addToHistory,
  } = useGraphStore()

  useCanvasPanZoom(canvasRef, rendererRef)

  // Sync renderer options
  const syncOptions = useCallback(() => {
    if (!rendererRef.current) return
    const r = rendererRef.current
    r.options.showGrid = showGrid
    r.options.showAxes = showAxes
    r.options.showLabels = showLabels
    r.options.particleTrails = particleTrails
    r.options.mode = vizMode
    r.setDarkMode(darkMode)
  }, [showGrid, showAxes, showLabels, darkMode, particleTrails, vizMode])

  // Initialize / resize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * (window.devicePixelRatio || 1)
      canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1)
      canvas.style.width  = canvas.offsetWidth  + 'px'
      canvas.style.height = canvas.offsetHeight + 'px'
      if (rendererRef.current) {
        rendererRef.current.clear()
        rendererRef.current.drawBackground()
        rendererRef.current.drawGrid()
        rendererRef.current.drawAxes()
      }
    }

    rendererRef.current  = new GraphRenderer(canvas)
    renderer3DRef.current = new Renderer3D(canvas, { darkMode })
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // Read equation from URL on first load
  useEffect(() => {
    const fromURL = readEquationFromURL()
    if (fromURL) {
      useGraphStore.getState().setEquation(fromURL)
    }
  }, [])

  // Sync darkMode to 3D renderer
  useEffect(() => {
    if (renderer3DRef.current) renderer3DRef.current.darkMode = darkMode
  }, [darkMode])

  // Main animation loop — rebuild when equation/options change
  useEffect(() => {
    if (!canvasRef.current || !rendererRef.current) return
    syncOptions()

    if (engineRef.current) {
      engineRef.current.destroy()
      engineRef.current = null
    }

    if (!isValid || !equation) return

    const is3D = equationType === EQ_TYPES.THREED
    addToHistory(equation)

    engineRef.current = new AnimationEngine({
      duration,
      speed,
      loop,
      onFrame: (eased, raw, _fps) => {
        progressRef.current = raw
        fpsRef.current.tick(performance.now())
        onFpsUpdate && onFpsUpdate(fpsRef.current.fps)

        if (is3D) {
          renderer3DRef.current.render(equation, eased)
        } else {
          syncOptions()
          rendererRef.current.render(equation, equationType, raw, eased)
        }
      },
      onComplete: () => setPlaying(false),
    })

    if (isPlaying) engineRef.current.play()

    return () => engineRef.current?.destroy()
  }, [equation, equationType, isValid, duration, speed, loop, vizMode, particleTrails, showGrid, showAxes, showLabels, darkMode])

  // React to play/pause toggle without rebuilding engine
  useEffect(() => {
    if (!engineRef.current) return
    if (isPlaying) engineRef.current.play()
    else engineRef.current.pause()
  }, [isPlaying])

  // Expose canvas for export
  useEffect(() => {
    window.__mathCanvas = canvasRef.current
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="graph-canvas w-full h-full block"
      style={{ touchAction: 'none' }}
    />
  )
}

export default GraphCanvas
