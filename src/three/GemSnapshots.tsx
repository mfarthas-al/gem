import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { create } from 'zustand'
import type { GemLook } from '../data/types'
import { Gem } from './Gem'
import { views, viewPosition, type GemView } from './views'

/**
 * Product imagery is rendered from the same 3D models the viewer uses.
 * One hidden WebGL canvas works through a queue and caches each render as an
 * image URL, so grids of cards never need more than one GL context.
 */
interface Job { key: string; look: GemLook; view: GemView }

interface SnapState {
  images: Record<string, string>
  queue: Job[]
  request: (look: GemLook, view: GemView) => string
  done: (key: string, url: string) => void
}

export const snapKey = (look: GemLook, view: GemView) => `${look.cut}|${look.color}|${look.star ? 's' : ''}|${view}`

export const useSnapshots = create<SnapState>((set, get) => ({
  images: {},
  queue: [],
  request: (look, view) => {
    const key = snapKey(look, view)
    const s = get()
    if (!s.images[key] && !s.queue.some((j) => j.key === key)) {
      // hero shots first — they are what cards show
      const job = { key, look, view }
      set({ queue: view === 'hero' ? [job, ...s.queue] : [...s.queue, job] })
    }
    return key
  },
  done: (key, url) =>
    set((s) => ({ images: { ...s.images, [key]: url }, queue: s.queue.filter((j) => j.key !== key) })),
}))

/** Returns a rendered image URL for this gem and view (undefined while rendering). */
export function useGemImage(look: GemLook, view: GemView = 'hero') {
  const key = snapKey(look, view)
  const url = useSnapshots((s) => s.images[key])
  const request = useSnapshots((s) => s.request)
  useEffect(() => { if (!url) request(look, view) }, [url, request, look, view])
  return url
}

const SIZE = 720

function Worker() {
  const job = useSnapshots((s) => s.queue[0])
  const done = useSnapshots((s) => s.done)
  const { camera, gl } = useThree()
  const frames = useRef(0)
  const current = useRef<string | null>(null)
  const ready = useRef<string | null>(null)

  useFrame(() => {
    if (!job) return
    if (current.current !== job.key) {
      current.current = job.key
      frames.current = 0
      const v = views[job.view]
      camera.position.set(...viewPosition(v))
      camera.lookAt(0, 0, 0)
      camera.updateMatrixWorld()
      return
    }
    if (ready.current !== job.key) return
    frames.current++
    // A few frames lets the GLB, BVH and environment PMREM settle.
    if (frames.current === 4) {
      const url = gl.domElement.toDataURL('image/webp', 0.9)
      done(job.key, url)
    }
  })

  if (!job) return null
  return (
    <Suspense fallback={null}>
      <Gem key={job.look.cut} look={job.look} preset="studio" />
      <Mark id={job.key} onReady={(k) => (ready.current = k)} />
    </Suspense>
  )
}

/** Mounts only once the Suspense boundary has resolved (model loaded). */
function Mark({ id, onReady }: { id: string; onReady: (k: string) => void }) {
  useEffect(() => { onReady(id) }, [id, onReady])
  return null
}

export function GemSnapshotRenderer() {
  const hasWork = useSnapshots((s) => s.queue.length > 0)
  const [mounted, setMounted] = useState(false)
  useEffect(() => { if (hasWork) setMounted(true) }, [hasWork])
  if (!mounted) return null
  return (
    <div
      aria-hidden
      style={{ position: 'fixed', left: 0, top: 0, width: SIZE, height: SIZE, opacity: 0, pointerEvents: 'none', zIndex: -1 }}
    >
      <Canvas
        dpr={1}
        frameloop={hasWork ? 'always' : 'never'}
        camera={{ fov: 30, near: 0.1, far: 50, position: [0, 3, 4] }}
        gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
        style={{ width: SIZE, height: SIZE }}
      >
        <Worker />
      </Canvas>
    </div>
  )
}
