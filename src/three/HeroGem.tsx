import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { GemLook } from '../data/types'
import { Gem } from './Gem'

function Floating({ look }: { look: GemLook }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock, pointer }, dt) => {
    const o = g.current
    if (!o) return
    const t = clock.elapsedTime
    o.rotation.y += dt * 0.35
    // gentle tilt toward the pointer, plus a slow breathing float
    o.rotation.x = THREE.MathUtils.lerp(o.rotation.x, 0.55 + pointer.y * 0.18, 0.05)
    o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, -pointer.x * 0.15, 0.05)
    o.position.y = Math.sin(t * 0.8) * 0.06
  })
  return (
    <group ref={g} rotation={[0.55, 0, 0]}>
      <Gem look={look} />
    </group>
  )
}

/** Real-time 3D sapphire for the homepage hero (transparent canvas). */
export default function HeroGem({ look }: { look: GemLook }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 28, position: [0, 0.6, 7.4] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
      style={{ pointerEvents: 'none' }}
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
    >
      <Suspense fallback={null}>
        <Floating look={look} />
      </Suspense>
    </Canvas>
  )
}
