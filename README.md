# 🧮 Mathematronics — Math Visual Animator

> A professional-grade, interactive mathematical equation visualizer with smooth 60fps animations, multiple visualization modes, AI-powered explanations, and PWA support.

![Mathematronics Preview](./docs/preview.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| **Smart Equation Input** | Auto-detects: standard `y=f(x)`, parametric, polar, implicit, 3D |
| **60fps Animation Engine** | Smooth eased trace animation with play/pause/speed control |
| **Multiple Viz Modes** | Trace, Area Under Curve, Derivative tangent, Integral accumulation |
| **3D Surface Plots** | Rotatable `z=f(x,y)` wireframe with depth coloring |
| **Particle Trails** | Optional glowing particle effects at the draw head |
| **Pan & Zoom** | Drag to pan, scroll to zoom, double-click to reset |
| **AI Explainer** | Claude-powered equation analysis with real-world examples |
| **History Sidebar** | Persistent equation history (last 20) |
| **Export PNG** | Download current graph as PNG |
| **Share URL** | Base64-encoded equation in shareable URL |
| **PWA Installable** | Works offline, installable on Android/iOS |
| **Dark/Light Mode** | Premium dark and clean light themes |
| **Keyboard Shortcuts** | Full keyboard control |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/mathematronics.git
cd mathematronics

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📦 Production Build

```bash
npm run build
npm run preview   # Preview production build locally
```

Build output goes to `./dist/`.

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deploy
vercel --prod
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) for automatic deploys.

### Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=dist
```

Add `_redirects` file in `public/`:
```
/*  /index.html  200
```

### GitHub Pages

```bash
# Install gh-pages
npm i -D gh-pages

# Add to package.json scripts:
# "deploy": "gh-pages -d dist"

npm run build
npm run deploy
```

### Custom Domain

1. Add a `CNAME` file in `public/` with your domain:
   ```
   mathematronics.yourdomain.com
   ```
2. Configure your DNS: Add a CNAME record pointing to your deployment URL.

---

## 📁 Project Structure

```
mathematronics/
├── public/
│   ├── favicon.ico
│   └── pwa-192x192.png
│
├── src/
│   ├── core/
│   │   ├── AnimationEngine.js    # RAF-based animation controller
│   │   ├── GraphRenderer.js      # Canvas 2D renderer (all 2D types)
│   │   ├── Renderer3D.js         # 3D surface renderer
│   │   └── EquationParser.js     # math.js parser + type detection
│   │
│   ├── components/
│   │   ├── GraphCanvas.jsx       # Main canvas React wrapper
│   │   ├── EquationInput.jsx     # Smart input + KaTeX preview
│   │   ├── ControlPanel.jsx      # Playback + viz mode controls
│   │   ├── Topbar.jsx            # App header + toolbar
│   │   ├── HistorySidebar.jsx    # Equation history
│   │   └── AIPanel.jsx           # AI equation explainer
│   │
│   ├── hooks/
│   │   ├── useAnimationEngine.js # React hook for AnimationEngine
│   │   └── useCanvasPanZoom.js   # Pan/zoom mouse events
│   │
│   ├── store/
│   │   └── useGraphStore.js      # Zustand global state (persisted)
│   │
│   ├── utils/
│   │   ├── exportUtils.js        # PNG export, URL sharing
│   │   └── mathHelpers.js        # Utilities, constants
│   │
│   ├── styles/
│   │   └── globals.css           # Tailwind + custom CSS
│   │
│   ├── App.jsx                   # Root layout
│   └── main.jsx                  # React entry point
│
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## 🧠 Architecture

### Animation Engine
`AnimationEngine.js` drives all animations using `requestAnimationFrame`. It manages play/pause/speed/loop state and calls a render callback with eased progress `[0..1]`. Easing uses cubic ease-in-out.

### Graph Renderer
`GraphRenderer.js` is a pure Canvas 2D renderer. It:
- Transforms world coordinates to canvas pixels via zoom/pan
- Draws grid, axes, labels independently
- Renders 4 equation types: standard, polar, parametric, (implicit treated as standard)
- Supports 4 visualization modes: trace, area, derivative (with tangent), integral

### Equation Parser
`EquationParser.js` wraps `math.js`. It:
- Auto-detects equation type via regex
- Compiles expressions to callable functions
- Computes numerical derivatives and integrals

### State Management
`useGraphStore.js` uses Zustand with localStorage persistence. All UI state (equation, options, history) flows from here.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `R` | Replay animation |
| `D` | Toggle dark/light mode |
| `G` | Toggle grid |
| `E` | Focus equation input |
| `+` / `=` | Zoom in |
| `-` | Zoom out |
| `0` | Reset zoom & pan |
| `Ctrl+S` | Export PNG |
| `Ctrl+L` | Copy share URL |
| `Double-click canvas` | Reset pan/zoom |

---

## 📊 Supported Equation Syntax

| Type | Example |
|---|---|
| Standard | `sin(x)`, `x^2 + 2*x + 1`, `log(x)` |
| Parametric | `x=cos(t), y=sin(t)` |
| Polar | `r=cos(3*theta)`, `r=theta` |
| 3D Surface | `sin(sqrt(x^2+y^2))`, `x^2 - y^2` |

**Supported functions:** `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sinh`, `cosh`, `log`, `log10`, `sqrt`, `abs`, `ceil`, `floor`, `round`, `exp`, `sign`

**Constants:** `pi`, `e`, `tau`

---

## 🔮 Future Improvements

- [ ] GIF/MP4 animation export
- [ ] Fourier series decomposition visualizer
- [ ] Complex number plane (Argand diagram)
- [ ] Equation comparison (overlay multiple graphs)
- [ ] Slope field for differential equations
- [ ] Series expansion (Taylor/Maclaurin) animation
- [ ] Touch/gesture support for mobile
- [ ] Collaborative mode (shared URL with live sync)
- [ ] LaTeX import/export
- [ ] Custom color themes

---

## 🛠️ Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI framework |
| Vite | Build tool |
| TailwindCSS | Styling |
| math.js | Equation parsing & evaluation |
| Zustand | State management |
| KaTeX | LaTeX equation rendering |
| Framer Motion | UI transitions |
| Canvas 2D API | 2D graph rendering |
| Vite PWA Plugin | PWA / offline support |

---

## 📄 License

MIT © Mathematronics
