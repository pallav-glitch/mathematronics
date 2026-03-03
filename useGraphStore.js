/**
 * Zustand store — global application state
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { detectEquationType, validateEquation, EQ_TYPES } from '../core/EquationParser'

const DEFAULT_EQ = 'sin(x)'

const useGraphStore = create(
  persist(
    (set, get) => ({
      // ── Equation ──────────────────────────────
      equation: DEFAULT_EQ,
      equationType: EQ_TYPES.STANDARD,
      equationError: null,
      isValid: true,

      setEquation: (eq) => {
        const { valid, error, type } = validateEquation(eq)
        set({
          equation: eq,
          equationType: type || detectEquationType(eq),
          isValid: valid,
          equationError: valid ? null : error,
        })
      },

      // ── Playback ───────────────────────────────
      isPlaying: false,
      speed: 1,          // 0.25 | 0.5 | 1 | 2
      duration: 3000,    // ms
      loop: false,

      setPlaying: (v) => set({ isPlaying: v }),
      setSpeed: (v) => set({ speed: v }),
      setDuration: (v) => set({ duration: v }),
      setLoop: (v) => set({ loop: v }),

      // ── View options ──────────────────────────
      darkMode: true,
      showGrid: true,
      showAxes: true,
      showLabels: true,
      particleTrails: false,
      glowEffect: true,

      toggleDark: () => {
        const dark = !get().darkMode
        document.documentElement.classList.toggle('light', !dark)
        set({ darkMode: dark })
      },
      setShowGrid: (v) => set({ showGrid: v }),
      setShowAxes: (v) => set({ showAxes: v }),
      setShowLabels: (v) => set({ showLabels: v }),
      setParticleTrails: (v) => set({ particleTrails: v }),
      setGlowEffect: (v) => set({ glowEffect: v }),

      // ── Visualization mode ────────────────────
      vizMode: 'trace',  // trace | area | derivative | integral

      setVizMode: (v) => set({ vizMode: v }),

      // ── History ───────────────────────────────
      history: [],

      addToHistory: (eq) => {
        const history = get().history
        if (history[0] === eq) return
        set({ history: [eq, ...history].slice(0, 20) })
      },

      removeFromHistory: (eq) => {
        set({ history: get().history.filter(h => h !== eq) })
      },

      clearHistory: () => set({ history: [] }),

      // ── AI Panel ──────────────────────────────
      aiPanelOpen: false,
      aiResult: null,
      setAiPanelOpen: (v) => set({ aiPanelOpen: v }),
      setAiResult: (v) => set({ aiResult: v }),
    }),
    {
      name: 'mathematronics-store',
      partialize: (state) => ({
        equation: state.equation,
        history: state.history,
        darkMode: state.darkMode,
        showGrid: state.showGrid,
        showAxes: state.showAxes,
        showLabels: state.showLabels,
        particleTrails: state.particleTrails,
        speed: state.speed,
      }),
    }
  )
)

export default useGraphStore
