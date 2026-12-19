import { Suspense, forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import {
  Maximize2, Minimize2, Pause, Play, RotateCcw, Rotate3d, ZoomIn, ZoomOut, Hand, Loader2,
} from 'lucide-react'
import type { Product } from '../data/types'
import { Gem } from './Gem'
import { lightingPresets, type LightingPreset } from './studioEnv'
import { galleryViews, views, viewPosition, type GemView } from './views'
import { useGemImage } from './GemSnapshots'
import { WebGLBoundary, useWebGL } from '../lib/webgl'
import { GemIllustration } from '../components/product/GemIllustration'

const HOME = new THREE.Vector3(...viewPosition({ ...views.hero, distance: 7.4 }))
const MIN_D = 2.6
const MAX_D = 12

interface RigApi { zoom: (f: number) => void; reset: () => void }

/** Smoothly animates camera zoom/reset alongside OrbitControls. */
const CameraRig = forwardRef<RigApi, { controls: React.RefObject<OrbitControlsImpl | null> }>(function CameraRig({ controls }, ref) {
  const { camera } = useThree()
  const goal = useRef<THREE.Vector3 | null>(null)
  useImperativeHandle(ref, () => ({
    zoom: (f) => {
      const d = THREE.MathUtils.clamp(camera.position.length() * f, MIN_D, MAX_D)
      goal.current = camera.position.clone().setLength(d)
    },
    reset: () => { goal.current = HOME.clone() },
  }), [camera])
  useFrame((_, dt) => {
    if (!goal.current) return
    // Interpolate on the sphere so the reset path arcs around the stone.
    const cur = new THREE.Spherical().setFromVector3(camera.position)
    const tgt = new THREE.Spherical().setFromVector3(goal.current)
    let dTheta = tgt.theta - cur.theta
    if (dTheta > Math.PI) dTheta -= Math.PI * 2
    if (dTheta < -Math.PI) dTheta += Math.PI * 2
    const k = 1 - Math.exp(-dt * 6)
    cur.radius += (tgt.radius - cur.radius) * k
    cur.phi += (tgt.phi - cur.phi) * k
    cur.theta += dTheta * k
    camera.position.setFromSpherical(cur)
    camera.lookAt(0, 0, 0)
    controls.current?.update()
    if (Math.abs(tgt.radius - cur.radius) < 0.005 && Math.abs(tgt.phi - cur.phi) < 0.002 && Math.abs(dTheta) < 0.002) goal.current = null
  })
  return null
})

function Spinner() {
  return (
    <div className="absolute inset-0 grid place-items-center text-gold-light/80">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-6 animate-spin" strokeWidth={1.2} />
        <span className="eyebrow text-[10px]">Preparing stone</span>
      </div>
    </div>
  )
}

function GalleryImage({ product, view }: { product: Product; view: GemView }) {
  const url = useGemImage(product.look, view)
  const [origin, setOrigin] = useState('50% 50%')
  const [zoomed, setZoomed] = useState(false)
  return (
    <div
      className="absolute inset-0 grid cursor-zoom-in place-items-center overflow-hidden"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
      }}
      onMouseEnter={() => setZoomed(true)}
      onMouseLeave={() => setZoomed(false)}
      onClick={() => setZoomed((z) => !z)}
    >
      {url ? (
        <img
          src={url}
          alt={`${product.name}, ${views[view].label.toLowerCase()} view`}
          className="h-[86%] w-auto max-w-[86%] object-contain transition-transform duration-500 ease-out"
          style={{ transformOrigin: origin, transform: zoomed ? 'scale(1.9)' : 'scale(1)' }}
          draggable={false}
        />
      ) : <Spinner />}
    </div>
  )
}

function Thumb({ product, view, active, onClick }: { product: Product; view: GemView; active: boolean; onClick: () => void }) {
  const url = useGemImage(product.look, view)
  return (
    <button
      onClick={onClick}
      aria-label={`Show ${views[view].label} view`}
      aria-pressed={active}
      className={`group relative aspect-square w-16 shrink-0 overflow-hidden border bg-midnight transition-colors sm:w-20 ${active ? 'border-gold' : 'border-white/10 hover:border-white/40'}`}
    >
      {url ? <img src={url} alt="" className="size-full object-contain p-1.5" /> : <span className="shimmer absolute inset-0 opacity-10" />}
      <span className="absolute inset-x-0 bottom-0 bg-midnight/70 py-0.5 text-center text-[8px] font-semibold uppercase tracking-[0.18em] text-ivory/80 opacity-0 transition-opacity group-hover:opacity-100">
        {views[view].label}
      </span>
    </button>
  )
}

/** Shown instead of the 3D stage when the browser cannot render WebGL. */
function ViewerFallback({ product }: { product: Product }) {
  return (
    <div className="relative grid aspect-square place-items-center overflow-hidden bg-midnight sm:aspect-[5/4] lg:aspect-auto lg:h-[min(76vh,760px)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#1f3466_0%,#0f1d3b_38%,#0a1426_62%,#060b16_100%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[70%] h-16 w-[40%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-2xl" />
      <GemIllustration look={product.look} className="float-slow relative size-[52%] max-w-[420px] drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" />
      <div className="absolute inset-x-4 bottom-4 mx-auto max-w-md border border-white/10 bg-midnight/80 px-4 py-3 text-center text-[12px] leading-relaxed text-ivory/75">
        <span className="eyebrow mb-1 block text-[9px] text-gold-light">3D view unavailable</span>
        Your browser has hardware acceleration turned off. Turn it on in your browser settings to rotate and zoom this stone in 3D.
      </div>
    </div>
  )
}

export function GemViewer({ product }: { product: Product }) {
  const gl = useWebGL((s) => s.ok)
  if (!gl) return <ViewerFallback product={product} />
  return <WebGLBoundary fallback={<ViewerFallback product={product} />}><GemViewer3D product={product} /></WebGLBoundary>
}

function GemViewer3D({ product }: { product: Product }) {
  const [mode, setMode] = useState<'3d' | GemView>('3d')
  const [preset, setPreset] = useState<LightingPreset>('studio')
  const [autoRotate, setAutoRotate] = useState(true)
  const [interacted, setInteracted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [pseudoFs, setPseudoFs] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const controls = useRef<OrbitControlsImpl>(null)
  const rig = useRef<RigApi>(null)

  // Reset when navigating between products
  useEffect(() => { setMode('3d'); setPreset('studio'); setAutoRotate(true); setInteracted(false) }, [product.id])

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    if (!pseudoFs) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPseudoFs(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [pseudoFs])

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current
    if (!el) return
    if (document.fullscreenElement) { await document.exitFullscreen(); return }
    if (pseudoFs) { setPseudoFs(false); return }
    if (el.requestFullscreen) {
      try { await el.requestFullscreen(); return } catch { /* fall through to CSS fullscreen */ }
    }
    setPseudoFs(true) // iOS Safari: no element fullscreen API
  }, [pseudoFs])

  const isFs = fullscreen || pseudoFs
  const warmShift = preset === 'candle' && product.look.colorWarm

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={stageRef}
        className={`group/stage relative overflow-hidden bg-midnight select-none ${
          pseudoFs ? 'fixed inset-0 z-[100]' : isFs ? 'h-full' : 'aspect-square sm:aspect-[5/4] lg:aspect-auto lg:h-[min(76vh,760px)]'
        }`}
      >
        {/* Stage lighting */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,#1f3466_0%,#0f1d3b_38%,#0a1426_62%,#060b16_100%)]" />
        <div className="pointer-events-none absolute left-1/2 top-[74%] h-16 w-[46%] -translate-x-1/2 rounded-[50%] bg-sapphire-bright/10 blur-2xl" />

        {mode === '3d' ? (
          <>
            <Canvas
              dpr={[1, 2]}
              camera={{ fov: 30, near: 0.1, far: 50, position: HOME.toArray() }}
              gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
              onPointerDown={() => setInteracted(true)}
              className="!absolute inset-0 cursor-grab active:cursor-grabbing"
              style={{ touchAction: 'none' }}
            >
              <Suspense fallback={null}>
                <Gem look={product.look} preset={preset} />
              </Suspense>
              <OrbitControls
                ref={controls}
                makeDefault
                enablePan={false}
                enableDamping
                dampingFactor={0.08}
                rotateSpeed={0.7}
                zoomSpeed={0.8}
                minDistance={MIN_D}
                maxDistance={MAX_D}
                autoRotate={autoRotate}
                autoRotateSpeed={1.4}
                onStart={() => setInteracted(true)}
              />
              <CameraRig ref={rig} controls={controls} />
            </Canvas>

            {/* Gesture hint */}
            <div
              className={`pointer-events-none absolute bottom-20 left-1/2 flex -translate-x-1/2 items-center whitespace-nowrap gap-2 rounded-full border border-white/10 bg-midnight/60 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/80 transition-opacity duration-700 ${interacted ? 'opacity-0' : 'opacity-100'}`}
            >
              <Hand className="size-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Drag to rotate · Scroll to zoom</span>
              <span className="sm:hidden">Swipe to rotate · Pinch to zoom</span>
            </div>
          </>
        ) : (
          <GalleryImage product={product} view={mode} />
        )}

        {/* Top-left: mode label */}
        <div className={`pointer-events-none absolute left-4 top-4 sm:left-6 sm:top-6 ${mode === '3d' ? 'hidden sm:block' : ''}`}>
          <p className="eyebrow text-[10px] text-gold-light">{mode === '3d' ? 'Interactive 3D' : views[mode].label}</p>
          <p className="mt-1 text-[11px] text-ivory/50">{product.id} · {product.carat.toFixed(2)} ct</p>
        </div>

        {/* Top-right: lighting presets */}
        {mode === '3d' && (
          <div className="absolute right-3 top-3 flex flex-col items-end gap-2 sm:right-5 sm:top-5">
            <div className="flex border border-white/10 bg-midnight/60 p-0.5 backdrop-blur-sm" role="radiogroup" aria-label="Lighting">
              {lightingPresets.map((l) => (
                <button
                  key={l.id}
                  role="radio"
                  aria-checked={preset === l.id}
                  title={l.hint}
                  onClick={() => setPreset(l.id)}
                  className={`px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] transition-colors sm:px-3 sm:text-[10px] ${preset === l.id ? 'bg-ivory text-midnight' : 'text-ivory/70 hover:text-ivory'}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            {warmShift && <p className="max-w-44 text-right text-[11px] italic text-gold-light">Colour change revealed under incandescent light</p>}
          </div>
        )}

        {/* Bottom toolbar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 sm:inset-x-5 sm:bottom-5">
          <div className="flex items-center border border-white/10 bg-midnight/60 backdrop-blur-sm">
            {mode === '3d' ? (
              <>
                <ToolButton label={autoRotate ? 'Pause rotation' : 'Auto-rotate'} onClick={() => setAutoRotate((a) => !a)}>
                  {autoRotate ? <Pause className="size-4" strokeWidth={1.5} /> : <Play className="size-4" strokeWidth={1.5} />}
                </ToolButton>
                <ToolButton label="Zoom in" onClick={() => rig.current?.zoom(0.75)}><ZoomIn className="size-4" strokeWidth={1.5} /></ToolButton>
                <ToolButton label="Zoom out" onClick={() => rig.current?.zoom(1.33)}><ZoomOut className="size-4" strokeWidth={1.5} /></ToolButton>
                <ToolButton label="Reset view" onClick={() => rig.current?.reset()}><RotateCcw className="size-4" strokeWidth={1.5} /></ToolButton>
              </>
            ) : (
              <ToolButton label="Back to 3D" onClick={() => setMode('3d')}>
                <span className="flex items-center gap-2 px-1 text-[10px] font-semibold uppercase tracking-[0.2em]"><Rotate3d className="size-4" strokeWidth={1.5} /> 3D view</span>
              </ToolButton>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden border border-white/10 bg-midnight/60 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-ivory/60 backdrop-blur-sm md:inline">
              {product.dimensions.l} × {product.dimensions.w} × {product.dimensions.h} mm
            </span>
            <div className="border border-white/10 bg-midnight/60 backdrop-blur-sm">
              <ToolButton label={isFs ? 'Exit full screen' : 'Full screen'} onClick={toggleFullscreen}>
                {isFs ? <Minimize2 className="size-4" strokeWidth={1.5} /> : <Maximize2 className="size-4" strokeWidth={1.5} />}
              </ToolButton>
            </div>
          </div>
        </div>

        {isFs && (
          <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 text-center">
            <p className="font-serif text-2xl italic text-ivory/90">{product.name}</p>
            <p className="eyebrow mt-1 text-[10px] text-gold-light">{product.carat.toFixed(2)} ct · {product.shape} · {product.origin}</p>
          </div>
        )}
      </div>

      {/* Media rail */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setMode('3d')}
          aria-pressed={mode === '3d'}
          className={`flex aspect-square w-16 shrink-0 flex-col items-center justify-center gap-1 border bg-midnight text-ivory transition-colors sm:w-20 ${mode === '3d' ? 'border-gold' : 'border-white/10 hover:border-white/40'}`}
        >
          <Rotate3d className="size-5 text-gold-light" strokeWidth={1.2} />
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em]">3D</span>
        </button>
        {galleryViews.map((v) => (
          <Thumb key={v} product={product} view={v} active={mode === v} onClick={() => setMode(v)} />
        ))}
        <p className="ml-auto hidden max-w-[220px] pl-4 text-right text-[11px] leading-snug text-stone xl:block">
          Rendered from a demonstration 3D model built to this stone's cut and proportions.
        </p>
      </div>
    </div>
  )
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-10 min-w-10 place-items-center px-2 text-ivory/80 transition-colors hover:bg-white/10 hover:text-ivory"
    >
      {children}
    </button>
  )
}
