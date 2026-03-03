/**
 * Renderer3D — WebGL-based 3D surface plotter using raw Canvas
 * Renders z = f(x,y) as a rotatable wireframe/surface
 */
import { parse3D } from './EquationParser'

export class Renderer3D {
  constructor(canvas, options = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.darkMode = options.darkMode !== false
    this.rotX = 0.5    // radians
    this.rotY = 0.3
    this.zoom = 120
    this.resolution = 30  // grid divisions
    this._isDragging = false
    this._lastMouse = null

    this._setupMouseEvents()
  }

  get W() { return this.canvas.width }
  get H() { return this.canvas.height }

  _setupMouseEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      this._isDragging = true
      this._lastMouse = { x: e.clientX, y: e.clientY }
    })
    window.addEventListener('mouseup', () => { this._isDragging = false })
    window.addEventListener('mousemove', (e) => {
      if (!this._isDragging || !this._lastMouse) return
      const dx = e.clientX - this._lastMouse.x
      const dy = e.clientY - this._lastMouse.y
      this.rotY += dx * 0.01
      this.rotX += dy * 0.01
      this._lastMouse = { x: e.clientX, y: e.clientY }
    })
    this.canvas.addEventListener('wheel', (e) => {
      this.zoom *= e.deltaY > 0 ? 0.9 : 1.1
      this.zoom = Math.max(40, Math.min(400, this.zoom))
    }, { passive: true })
  }

  /** Project 3D point to 2D canvas */
  _project(x, y, z) {
    // Rotate around Y axis (rotY)
    const cosY = Math.cos(this.rotY), sinY = Math.sin(this.rotY)
    const x1 = x * cosY - z * sinY
    const z1 = x * sinY + z * cosY
    // Rotate around X axis (rotX)
    const cosX = Math.cos(this.rotX), sinX = Math.sin(this.rotX)
    const y1 = y * cosX - z1 * sinX
    const z2 = y * sinX + z1 * cosX
    // Perspective
    const fov = 400
    const scale = fov / (fov + z2 + 5)
    return {
      x: this.W / 2 + x1 * this.zoom * scale,
      y: this.H / 2 - y1 * this.zoom * scale,
      depth: z2
    }
  }

  _colorForDepth(depth, zMin, zMax, progress) {
    const t = (depth - zMin) / (zMax - zMin + 0.001)
    if (this.darkMode) {
      const r = Math.round(34 + (99 - 34) * t)
      const g = Math.round(211 + (102 - 211) * t)
      const b = Math.round(238 + (241 - 238) * t)
      return `rgba(${r},${g},${b},${0.3 + t * 0.5})`
    } else {
      const r = Math.round(79 + (34 - 79) * t)
      const g = Math.round(70 + (211 - 70) * t)
      const b = Math.round(229 + (238 - 229) * t)
      return `rgba(${r},${g},${b},${0.4 + t * 0.4})`
    }
  }

  render(equationStr, progress) {
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.W, this.H)
    ctx.fillStyle = this.darkMode ? '#090d1a' : '#f8fafc'
    ctx.fillRect(0, 0, this.W, this.H)

    let fn
    try { fn = parse3D(equationStr) } catch { return }

    const N = this.resolution
    const range = 4
    const step = (range * 2) / N

    // Build grid of points
    const pts = []
    let zMin = Infinity, zMax = -Infinity
    for (let i = 0; i <= N; i++) {
      pts[i] = []
      for (let j = 0; j <= N; j++) {
        const x = -range + j * step
        const y = -range + i * step
        const z = fn(x, y) ?? 0
        zMin = Math.min(zMin, z)
        zMax = Math.max(zMax, z)
        pts[i][j] = { x, y, z }
      }
    }

    // Draw faces (back to front sorting approximation)
    const faces = []
    const maxJ = Math.round(N * progress)
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < maxJ; j++) {
        const p00 = pts[i][j], p01 = pts[i][j+1]
        const p10 = pts[i+1][j], p11 = pts[i+1][j+1]
        const avgZ = (p00.z + p01.z + p10.z + p11.z) / 4
        faces.push({ i, j, avgZ, p00, p01, p10, p11 })
      }
    }
    faces.sort((a, b) => b.avgZ - a.avgZ)

    for (const { p00, p01, p10, p11, avgZ } of faces) {
      const a = this._project(p00.x, p00.y, p00.z)
      const b = this._project(p01.x, p01.y, p01.z)
      const c = this._project(p11.x, p11.y, p11.z)
      const d = this._project(p10.x, p10.y, p10.z)

      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.lineTo(c.x, c.y)
      ctx.lineTo(d.x, d.y)
      ctx.closePath()
      ctx.fillStyle = this._colorForDepth(avgZ, zMin, zMax, progress)
      ctx.fill()
      ctx.strokeStyle = this.darkMode ? 'rgba(34,211,238,0.15)' : 'rgba(79,70,229,0.15)'
      ctx.lineWidth = 0.5
      ctx.stroke()
    }

    // Axes
    const origin = this._project(0, 0, 0)
    const ax = this._project(3, 0, 0)
    const ay = this._project(0, 3, 0)
    const az = this._project(0, 0, 3)
    const drawAxis = (from, to, color, label) => {
      ctx.strokeStyle = color; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke()
      ctx.fillStyle = color; ctx.font = 'bold 11px Sora'
      ctx.fillText(label, to.x + 4, to.y)
    }
    drawAxis(origin, ax, '#f59e0b', 'x')
    drawAxis(origin, ay, '#10b981', 'y')
    drawAxis(origin, az, '#22d3ee', 'z')
  }
}

export default Renderer3D
