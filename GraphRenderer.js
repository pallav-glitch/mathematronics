/**
 * GraphRenderer — Canvas 2D renderer for all equation types
 * Handles: standard, parametric, polar, implicit, with glow effects
 */
import {
  parseStandard, parsePolar, parseParametric, parse3D,
  numericalDerivative, simpsonIntegral, EQ_TYPES
} from './EquationParser'

const COLORS = {
  graph:      '#22d3ee',
  graphGlow:  'rgba(34,211,238,0.3)',
  grid:       'rgba(255,255,255,0.05)',
  gridStrong: 'rgba(255,255,255,0.1)',
  axis:       'rgba(255,255,255,0.2)',
  axisLabel:  '#64748b',
  area:       'rgba(34,211,238,0.12)',
  areaStroke: 'rgba(34,211,238,0.5)',
  tangent:    '#f59e0b',
  tangentGlow:'rgba(245,158,11,0.3)',
  integral:   'rgba(99,102,241,0.2)',
  particle:   '#22d3ee',
  derivative: '#10b981',
}

const LIGHT_COLORS = {
  graph:      '#4f46e5',
  graphGlow:  'rgba(79,70,229,0.2)',
  grid:       'rgba(0,0,0,0.05)',
  gridStrong: 'rgba(0,0,0,0.1)',
  axis:       'rgba(0,0,0,0.2)',
  axisLabel:  '#94a3b8',
  area:       'rgba(79,70,229,0.08)',
  areaStroke: 'rgba(79,70,229,0.4)',
  tangent:    '#f59e0b',
  tangentGlow:'rgba(245,158,11,0.2)',
  integral:   'rgba(99,102,241,0.15)',
  particle:   '#4f46e5',
  derivative: '#10b981',
}

export class GraphRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.options = {
      showGrid: true,
      showAxes: true,
      showLabels: true,
      darkMode: true,
      mode: 'trace',       // trace | area | derivative | integral
      particleTrails: false,
      ...options
    }
    this.zoom = 40        // pixels per unit
    this.panX = 0
    this.panY = 0
    this.particles = []
    this._colors = this.options.darkMode ? COLORS : LIGHT_COLORS
  }

  get W() { return this.canvas.width }
  get H() { return this.canvas.height }
  get cx() { return this.W / 2 + this.panX }
  get cy() { return this.H / 2 + this.panY }
  get C() { return this._colors }

  setDarkMode(dark) {
    this.options.darkMode = dark
    this._colors = dark ? COLORS : LIGHT_COLORS
  }

  // World → canvas
  toCanvas(wx, wy) {
    return { x: this.cx + wx * this.zoom, y: this.cy - wy * this.zoom }
  }

  // Canvas → world
  toWorld(cx, cy) {
    return { x: (cx - this.cx) / this.zoom, y: -(cy - this.cy) / this.zoom }
  }

  clear() {
    this.ctx.clearRect(0, 0, this.W, this.H)
  }

  drawBackground() {
    const bg = this.options.darkMode ? '#090d1a' : '#f8fafc'
    this.ctx.fillStyle = bg
    this.ctx.fillRect(0, 0, this.W, this.H)
  }

  drawGrid() {
    if (!this.options.showGrid) return
    const ctx = this.ctx
    const step = this.zoom
    const ox = this.cx % step
    const oy = this.cy % step

    ctx.lineWidth = 0.5
    for (let x = ox; x < this.W; x += step) {
      const isMain = Math.abs(Math.round((x - this.cx) / step)) % 5 === 0
      ctx.strokeStyle = isMain ? this.C.gridStrong : this.C.grid
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.H); ctx.stroke()
    }
    for (let y = oy; y < this.H; y += step) {
      const isMain = Math.abs(Math.round((y - this.cy) / step)) % 5 === 0
      ctx.strokeStyle = isMain ? this.C.gridStrong : this.C.grid
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.W, y); ctx.stroke()
    }
  }

  drawAxes() {
    if (!this.options.showAxes) return
    const ctx = this.ctx
    ctx.strokeStyle = this.C.axis
    ctx.lineWidth = 1.5

    // X axis
    ctx.beginPath(); ctx.moveTo(0, this.cy); ctx.lineTo(this.W, this.cy); ctx.stroke()
    // Y axis
    ctx.beginPath(); ctx.moveTo(this.cx, 0); ctx.lineTo(this.cx, this.H); ctx.stroke()

    // Arrows
    ctx.fillStyle = this.C.axis
    // X arrow
    ctx.beginPath()
    ctx.moveTo(this.W - 2, this.cy)
    ctx.lineTo(this.W - 10, this.cy - 5)
    ctx.lineTo(this.W - 10, this.cy + 5)
    ctx.fill()
    // Y arrow
    ctx.beginPath()
    ctx.moveTo(this.cx, 2)
    ctx.lineTo(this.cx - 5, 12)
    ctx.lineTo(this.cx + 5, 12)
    ctx.fill()

    if (!this.options.showLabels) return
    ctx.fillStyle = this.C.axisLabel
    ctx.font = '10px JetBrains Mono, monospace'
    ctx.textAlign = 'center'

    // X labels
    const step = this.zoom
    for (let x = Math.ceil(-this.cx / step); x <= Math.ceil((this.W - this.cx) / step); x++) {
      if (x === 0) continue
      const cx = this.cx + x * step
      if (cx < 10 || cx > this.W - 10) continue
      ctx.fillText(x, cx, this.cy + 14)
      ctx.beginPath()
      ctx.strokeStyle = this.C.axis
      ctx.lineWidth = 1
      ctx.moveTo(cx, this.cy - 3); ctx.lineTo(cx, this.cy + 3); ctx.stroke()
    }
    // Y labels
    ctx.textAlign = 'right'
    for (let y = Math.ceil(-this.cy / step); y <= Math.ceil((this.H - this.cy) / step); y++) {
      if (y === 0) continue
      const cy = this.cy + y * step
      if (cy < 10 || cy > this.H - 10) continue
      ctx.fillText(-y, this.cx - 6, cy + 3)
    }

    // Axis letters
    ctx.fillStyle = '#6366f1'
    ctx.font = 'bold 12px Sora, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('x', this.W - 18, this.cy - 8)
    ctx.textAlign = 'center'
    ctx.fillText('y', this.cx + 10, 16)
  }

  /** Draw standard y=f(x) with animated trace up to progress [0..1] */
  drawStandard(equationStr, progress, options = {}) {
    const fn = parseStandard(equationStr)
    const ctx = this.ctx

    const worldLeft  = -this.cx / this.zoom
    const worldRight = (this.W - this.cx) / this.zoom
    const range = worldRight - worldLeft
    const drawTo = worldLeft + range * progress

    const mode = this.options.mode

    // Area fill (area mode)
    if (mode === 'area') {
      ctx.beginPath()
      let started = false
      const step = 1 / this.zoom
      for (let wx = worldLeft; wx <= drawTo; wx += step) {
        const wy = fn(wx)
        if (wy === null) continue
        const p = this.toCanvas(wx, wy)
        if (!started) { ctx.moveTo(p.x, p.y); started = true } else ctx.lineTo(p.x, p.y)
      }
      ctx.lineTo(this.toCanvas(drawTo, 0).x, this.cy)
      ctx.lineTo(this.toCanvas(worldLeft, 0).x, this.cy)
      ctx.closePath()
      ctx.fillStyle = this.C.area
      ctx.fill()
    }

    // Main curve
    ctx.save()
    ctx.shadowColor = this.C.graphGlow
    ctx.shadowBlur = 12
    ctx.strokeStyle = this.C.graph
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()

    let started = false
    let prevWY = null
    const step = 1.5 / this.zoom

    for (let wx = worldLeft; wx <= drawTo; wx += step) {
      const wy = fn(wx)
      if (wy === null) { started = false; ctx.beginPath(); continue }

      // Clamp large jumps (discontinuities like tan)
      if (prevWY !== null && Math.abs(wy - prevWY) > 20) {
        started = false
      }
      prevWY = wy

      const p = this.toCanvas(wx, wy)
      if (p.y < -500 || p.y > this.H + 500) { started = false; continue }

      if (!started) { ctx.moveTo(p.x, p.y); started = true } else ctx.lineTo(p.x, p.y)
    }
    ctx.stroke()
    ctx.restore()

    // Particle trail at leading edge
    if (this.options.particleTrails && progress < 1 && progress > 0) {
      const wx = drawTo
      const wy = fn(wx)
      if (wy !== null) {
        const p = this.toCanvas(wx, wy)
        this._emitParticle(p.x, p.y)
      }
    }

    // Derivative tangent mode
    if (mode === 'derivative' && progress > 0) {
      const wx = worldLeft + range * progress
      const wy = fn(wx)
      const slope = numericalDerivative(fn, wx)
      if (wy !== null && slope !== null) {
        const p = this.toCanvas(wx, wy)
        this._drawTangent(p, slope, wx)
        this._drawPoint(p.x, p.y, this.C.tangent)
      }
    }
  }

  /** Draw tangent line at a point with given slope */
  _drawTangent(p, slope, wx) {
    const ctx = this.ctx
    const len = 120
    const angle = Math.atan(slope)
    ctx.save()
    ctx.shadowColor = this.C.tangentGlow
    ctx.shadowBlur = 10
    ctx.strokeStyle = this.C.tangent
    ctx.lineWidth = 1.5
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(p.x - Math.cos(angle) * len, p.y + Math.sin(angle) * len)
    ctx.lineTo(p.x + Math.cos(angle) * len, p.y - Math.sin(angle) * len)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // Slope label
    ctx.fillStyle = this.C.tangent
    ctx.font = '11px JetBrains Mono, monospace'
    ctx.textAlign = 'left'
    ctx.fillText(`m = ${slope.toFixed(3)}`, p.x + 8, p.y - 8)
  }

  /** Glowing dot */
  _drawPoint(x, y, color) {
    const ctx = this.ctx
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 16
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  /** Emit particle at position */
  _emitParticle(x, y) {
    const ctx = this.ctx
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = Math.random() * 2 + 0.5
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        size: Math.random() * 3 + 1
      })
    }
    // Update + draw particles
    this.particles = this.particles.filter(p => p.life > 0)
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy
      p.life -= 0.04
      ctx.save()
      ctx.globalAlpha = p.life
      ctx.fillStyle = this.C.particle
      ctx.shadowColor = this.C.graphGlow
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  /** Draw polar r = f(θ) */
  drawPolar(equationStr, progress) {
    const fn = parsePolar(equationStr)
    const ctx = this.ctx
    const maxTheta = 4 * Math.PI * progress

    ctx.save()
    ctx.shadowColor = this.C.graphGlow
    ctx.shadowBlur = 12
    ctx.strokeStyle = this.C.graph
    ctx.lineWidth = 2
    ctx.beginPath()

    let started = false
    const step = 0.02
    for (let theta = 0; theta <= maxTheta; theta += step) {
      const r = fn(theta)
      if (r === null) { started = false; continue }
      const wx = r * Math.cos(theta)
      const wy = r * Math.sin(theta)
      const p = this.toCanvas(wx, wy)
      if (!started) { ctx.moveTo(p.x, p.y); started = true } else ctx.lineTo(p.x, p.y)
    }
    ctx.stroke()
    ctx.restore()
  }

  /** Draw parametric x(t), y(t) */
  drawParametric(equationStr, progress) {
    const { xFn, yFn } = parseParametric(equationStr)
    const ctx = this.ctx
    const tMax = 2 * Math.PI * progress

    ctx.save()
    ctx.shadowColor = this.C.graphGlow
    ctx.shadowBlur = 12
    ctx.strokeStyle = this.C.graph
    ctx.lineWidth = 2
    ctx.beginPath()

    let started = false
    const step = 0.02
    for (let t = 0; t <= tMax; t += step) {
      const wx = xFn(t)
      const wy = yFn(t)
      if (wx === null || wy === null) { started = false; continue }
      const p = this.toCanvas(wx, wy)
      if (!started) { ctx.moveTo(p.x, p.y); started = true } else ctx.lineTo(p.x, p.y)
    }
    ctx.stroke()
    ctx.restore()

    // Leading dot
    if (progress > 0 && progress < 1) {
      const t = tMax
      const wx = xFn(t), wy = yFn(t)
      if (wx !== null && wy !== null) {
        const p = this.toCanvas(wx, wy)
        this._drawPoint(p.x, p.y, this.C.graph)
      }
    }
  }

  /** Draw integral shading from a to x */
  drawIntegral(equationStr, progress) {
    const fn = parseStandard(equationStr)
    const ctx = this.ctx
    const worldLeft  = -this.cx / this.zoom
    const worldRight = (this.W - this.cx) / this.zoom
    const range = worldRight - worldLeft
    const integralEnd = worldLeft + range * progress

    // Shade region
    ctx.save()
    ctx.beginPath()
    const step = 1 / this.zoom
    let started = false
    for (let wx = worldLeft; wx <= integralEnd; wx += step) {
      const wy = fn(wx)
      if (wy === null) continue
      const p = this.toCanvas(wx, wy)
      if (!started) { ctx.moveTo(p.x, p.y); started = true } else ctx.lineTo(p.x, p.y)
    }
    ctx.lineTo(this.toCanvas(integralEnd, 0).x, this.cy)
    ctx.lineTo(this.toCanvas(worldLeft, 0).x, this.cy)
    ctx.closePath()
    ctx.fillStyle = this.C.integral
    ctx.fill()
    ctx.restore()

    this.drawStandard(equationStr, 1)

    // Show accumulated value
    const area = simpsonIntegral(fn, worldLeft, integralEnd)
    ctx.fillStyle = '#818cf8'
    ctx.font = '12px JetBrains Mono, monospace'
    ctx.textAlign = 'left'
    ctx.fillText(`∫ = ${area.toFixed(4)}`, 12, this.H - 12)
  }

  /** Full render dispatch */
  render(equationStr, type, progress, eased) {
    this.clear()
    this.drawBackground()
    this.drawGrid()
    this.drawAxes()

    if (!equationStr) return

    try {
      const mode = this.options.mode
      if (mode === 'integral') {
        this.drawIntegral(equationStr, eased)
      } else {
        switch (type) {
          case EQ_TYPES.STANDARD:
          case EQ_TYPES.IMPLICIT:
            this.drawStandard(equationStr, eased)
            break
          case EQ_TYPES.POLAR:
            this.drawPolar(equationStr, eased)
            break
          case EQ_TYPES.PARAMETRIC:
            this.drawParametric(equationStr, eased)
            break
          default:
            this.drawStandard(equationStr, eased)
        }
      }
    } catch (e) {
      // silently fail on parse errors during typing
    }
  }
}

export default GraphRenderer
