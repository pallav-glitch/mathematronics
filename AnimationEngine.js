/**
 * AnimationEngine — Core animation controller
 * Handles play/pause/reset, easing, speed, and frame callbacks
 */

export class AnimationEngine {
  constructor({ duration = 3000, onFrame, onComplete, speed = 1 } = {}) {
    this.duration = duration
    this.onFrame = onFrame || (() => {})
    this.onComplete = onComplete || (() => {})
    this.speed = speed

    this._rafId = null
    this._startTime = null
    this._pausedAt = 0
    this._isPlaying = false
    this._progress = 0
    this._loop = false
  }

  get progress() { return this._progress }
  get isPlaying() { return this._isPlaying }

  /** Easing: ease-in-out cubic */
  static easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  /** Easing: ease-out quintic */
  static easeOut(t) {
    return 1 - Math.pow(1 - t, 5)
  }

  /** Linear */
  static linear(t) { return t }

  _tick = (timestamp) => {
    if (!this._startTime) this._startTime = timestamp - this._pausedAt

    const elapsed = (timestamp - this._startTime) * this.speed
    this._progress = Math.min(elapsed / this.duration, 1)
    const eased = AnimationEngine.easeInOut(this._progress)

    this.onFrame(eased, this._progress)

    if (this._progress < 1 && this._isPlaying) {
      this._rafId = requestAnimationFrame(this._tick)
    } else if (this._progress >= 1) {
      this._isPlaying = false
      this.onComplete()
      if (this._loop) {
        this._startTime = null
        this._progress = 0
        this._isPlaying = true
        this._rafId = requestAnimationFrame(this._tick)
      }
    }
  }

  play() {
    if (this._isPlaying) return
    this._isPlaying = true
    this._rafId = requestAnimationFrame(this._tick)
  }

  pause() {
    if (!this._isPlaying) return
    this._isPlaying = false
    this._pausedAt = this._progress * this.duration / this.speed
    if (this._rafId) cancelAnimationFrame(this._rafId)
    this._startTime = null
  }

  reset() {
    this.pause()
    this._progress = 0
    this._pausedAt = 0
    this._startTime = null
    this.onFrame(0, 0)
  }

  setProgress(p) {
    this._progress = Math.max(0, Math.min(1, p))
    this._pausedAt = this._progress * this.duration / this.speed
    this._startTime = null
    const eased = AnimationEngine.easeInOut(this._progress)
    this.onFrame(eased, this._progress)
  }

  setSpeed(s) { this.speed = s }
  setLoop(l) { this._loop = l }

  destroy() {
    if (this._rafId) cancelAnimationFrame(this._rafId)
  }
}

/**
 * FPS Monitor — measures actual frame rate
 */
export class FPSMonitor {
  constructor() {
    this._frames = []
    this._last = 0
  }

  tick(timestamp) {
    this._frames.push(timestamp)
    // keep only last 60 frames
    if (this._frames.length > 60) this._frames.shift()
    this._last = timestamp
  }

  get fps() {
    if (this._frames.length < 2) return 60
    const span = this._frames[this._frames.length - 1] - this._frames[0]
    return Math.round((this._frames.length - 1) / span * 1000)
  }
}

export default AnimationEngine
