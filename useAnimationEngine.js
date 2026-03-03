/**
 * useAnimationEngine — React hook wrapping AnimationEngine lifecycle
 */
import { useRef, useEffect, useCallback } from 'react'
import { AnimationEngine, FPSMonitor } from '../core/AnimationEngine'

export function useAnimationEngine({ duration, speed, loop, onFrame, onComplete, autoPlay = true }) {
  const engineRef = useRef(null)
  const fpsRef    = useRef(new FPSMonitor())

  const createEngine = useCallback(() => {
    if (engineRef.current) engineRef.current.destroy()
    engineRef.current = new AnimationEngine({
      duration,
      speed,
      loop,
      onFrame: (eased, raw) => {
        fpsRef.current.tick(performance.now())
        onFrame && onFrame(eased, raw, fpsRef.current.fps)
      },
      onComplete,
    })
    if (autoPlay) engineRef.current.play()
  }, [duration, speed, loop])

  useEffect(() => {
    createEngine()
    return () => engineRef.current?.destroy()
  }, [createEngine])

  const play   = useCallback(() => engineRef.current?.play(), [])
  const pause  = useCallback(() => engineRef.current?.pause(), [])
  const reset  = useCallback(() => { engineRef.current?.reset(); if (autoPlay) engineRef.current?.play() }, [autoPlay])
  const replay = useCallback(() => { engineRef.current?.reset(); engineRef.current?.play() }, [])
  const seek   = useCallback((p) => engineRef.current?.setProgress(p), [])

  return { play, pause, reset, replay, seek, engineRef, fpsRef }
}

export default useAnimationEngine
