import { Component, type ReactNode } from 'react'
import { create } from 'zustand'

/** True when this browser can create a WebGL context (false when hardware acceleration is off). */
function probeWebGL() {
  // `?no3d` in the URL forces the fallback, to preview what browsers without WebGL see.
  if (new URLSearchParams(location.search).has('no3d')) return false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return false
    ;(gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/** Whether 3D rendering is available. Starts from a probe, and flips off if a canvas fails later. */
export const useWebGL = create<{ ok: boolean; fail: () => void }>((set) => ({
  ok: typeof document !== 'undefined' && probeWebGL(),
  fail: () => set({ ok: false }),
}))

/** Catches errors from a 3D canvas, switches the site to its non-3D fallbacks and renders `fallback`. */
export class WebGLBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) {
    console.warn('3D rendering unavailable, using illustrated fallback.', error)
    useWebGL.getState().fail()
  }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
