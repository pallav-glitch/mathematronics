/**
 * useCanvasPanZoom — Adds pan (drag) and zoom (wheel/pinch) to a canvas
 * Modifies renderer.zoom, renderer.panX, renderer.panY in place
 */
import { useEffect, useRef } from 'react'

export function useCanvasPanZoom(canvasRef, rendererRef) {
  const dragging = useRef(false)
  const last = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const onMouseDown = (e) => {
      dragging.current = true
      last.current = { x: e.clientX, y: e.clientY }
      canvas.classList.add('panning')
    }
    const onMouseUp = () => {
      dragging.current = false
      canvas.classList.remove('panning')
    }
    const onMouseMove = (e) => {
      if (!dragging.current || !rendererRef.current) return
      const dx = e.clientX - last.current.x
      const dy = e.clientY - last.current.y
      rendererRef.current.panX += dx
      rendererRef.current.panY += dy
      last.current = { x: e.clientX, y: e.clientY }
    }
    const onWheel = (e) => {
      e.preventDefault()
      if (!rendererRef.current) return
      const factor = e.deltaY > 0 ? 0.9 : 1.1
      rendererRef.current.zoom = Math.max(10, Math.min(500, rendererRef.current.zoom * factor))
    }
    const onDblClick = () => {
      if (!rendererRef.current) return
      rendererRef.current.zoom = 40
      rendererRef.current.panX = 0
      rendererRef.current.panY = 0
    }

    canvas.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('wheel', onWheel, { passive: false })
    canvas.addEventListener('dblclick', onDblClick)

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('dblclick', onDblClick)
    }
  }, [canvasRef, rendererRef])
}

export default useCanvasPanZoom
