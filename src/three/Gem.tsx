import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { GemRefractionMaterial, getBVHUniform } from './GemMaterial'
import * as THREE from 'three'
import type { GemLook } from '../data/types'
import { getStudioEnv, type LightingPreset } from './studioEnv'

export const modelUrl = (cut: GemLook['cut']) => `/models/${cut}.glb`

function useGemGeometry(cut: GemLook['cut']) {
  const gltf = useGLTF(modelUrl(cut))
  return useMemo(() => {
    let geo: THREE.BufferGeometry | null = null
    gltf.scene.traverse((o) => {
      if (!geo && (o as THREE.Mesh).isMesh) geo = (o as THREE.Mesh).geometry
    })
    // Centre vertically so the camera orbits the stone's visual middle.
    const g = (geo as unknown as THREE.BufferGeometry).clone()
    g.computeBoundingBox()
    const c = new THREE.Vector3()
    g.boundingBox!.getCenter(c)
    g.translate(0, -c.y, 0)
    return g
  }, [gltf])
}

interface GemProps {
  look: GemLook
  preset?: LightingPreset
  /** Extra exposure for the refracted body light. */
  brilliance?: number
}

/**
 * A single gemstone: BVH ray-traced refraction for the body (internal
 * reflections, IOR, chromatic dispersion) plus an additive specular layer
 * for crisp surface glints off each facet.
 */
export function Gem({ look, preset = 'studio', brilliance = 1 }: GemProps) {
  if (look.cut === 'cabochon') return <Cabochon look={look} preset={preset} />
  return <FacetedGem look={look} preset={preset} brilliance={brilliance} />
}

function FacetedGem({ look, preset = 'studio', brilliance = 1 }: GemProps) {
  const geometry = useGemGeometry(look.cut)
  const env = getStudioEnv(preset)
  const hex = preset === 'candle' && look.colorWarm ? look.colorWarm : look.color
  const mesh = useRef<THREE.Mesh>(null)
  const material = useMemo(() => new GemRefractionMaterial(), [])
  useEffect(() => () => material.dispose(), [material])

  useEffect(() => {
    const u = material.uniforms
    u.bvh.value = getBVHUniform(geometry)
    u.envMap.value = env
    u.ior.value = look.ior
    u.color.value.set(hex)
    u.envIntensity.value = brilliance * (preset === 'daylight' ? 0.9 : 1)
  }, [material, geometry, env, look.ior, hex, brilliance, preset])

  useFrame(() => {
    const m = mesh.current
    if (!m) return
    material.uniforms.objectMatrix.value.copy(m.matrixWorld)
    material.uniforms.modelMatrixInv.value.copy(m.matrixWorld).invert()
  })

  return <mesh ref={mesh} geometry={geometry} material={material} />
}

/* ------------------------------------------------------------- star stone */

let starTexture: THREE.CanvasTexture | null = null
function getStarTexture() {
  if (starTexture) return starTexture
  const S = 1024
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')!
  ctx.translate(S / 2, S / 2)
  ctx.filter = 'blur(5px)'
  for (let i = 0; i < 3; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 3)
    const g = ctx.createLinearGradient(-S / 2, 0, S / 2, 0)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.3, 'rgba(255,255,255,0.35)')
    g.addColorStop(0.5, 'rgba(255,255,255,1)')
    g.addColorStop(0.7, 'rgba(255,255,255,0.35)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(-S / 2, -5, S, 10)
    ctx.restore()
  }
  ctx.filter = 'blur(30px)'
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 140)
  glow.addColorStop(0, 'rgba(255,255,255,0.7)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, 0, 140, 0, Math.PI * 2)
  ctx.fill()
  starTexture = new THREE.CanvasTexture(c)
  starTexture.colorSpace = THREE.SRGBColorSpace
  starTexture.center.set(0.5, 0.5)
  return starTexture
}

function Cabochon({ look, preset = 'studio' }: GemProps) {
  const geometry = useGemGeometry('cabochon')
  const env = getStudioEnv(preset)
  const overlay = useRef<THREE.Mesh>(null)
  const tex = useMemo(() => getStarTexture().clone(), [])
  const local = useMemo(() => new THREE.Vector3(), [])

  // The star rides toward the light/viewer as the stone turns, like real asterism.
  useFrame(({ camera }) => {
    const m = overlay.current
    if (!m) return
    local.copy(camera.position)
    m.worldToLocal(local).normalize()
    tex.offset.set(-local.x * 0.16, local.z * 0.16)
  })

  return (
    <group>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={look.color}
          roughness={0.45}
          metalness={0}
          clearcoat={0.6}
          clearcoatRoughness={0.12}
          sheen={0.6}
          sheenColor="#8aa2e6"
          sheenRoughness={0.5}
          envMap={env}
          envMapIntensity={0.7}
        />
      </mesh>
      <mesh ref={overlay} geometry={geometry} scale={1.002}>
        <meshBasicMaterial
          map={tex}
          color="#f4f7ff"
          transparent
          opacity={1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

for (const cut of ['round', 'oval', 'cushion', 'pear', 'emerald', 'cabochon'] as const) useGLTF.preload(modelUrl(cut))
