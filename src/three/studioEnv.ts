import * as THREE from 'three'

export type LightingPreset = 'studio' | 'daylight' | 'candle'

export const lightingPresets: { id: LightingPreset; label: string; hint: string }[] = [
  { id: 'studio', label: 'Studio', hint: 'Neutral softbox lighting' },
  { id: 'daylight', label: 'Daylight', hint: 'North-facing window light' },
  { id: 'candle', label: 'Candlelight', hint: 'Warm incandescent light' },
]

const W = 2048
const H = 1024

/** Seeded PRNG so every render of a preset is identical. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function softRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, soft = 0.25) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(soft, color)
  g.addColorStop(1 - soft, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  // wrap across the seam
  if (x + w > W) { ctx.save(); ctx.translate(-W, 0); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore() }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.4, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function paint(preset: LightingPreset): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const rand = rng(preset === 'studio' ? 7 : preset === 'daylight' ? 19 : 31)

  if (preset === 'studio') {
    // A light-tent: bright, even upper hemisphere broken by dark flags.
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#f4f6fb')
    bg.addColorStop(0.3, '#c9cfdb')
    bg.addColorStop(0.47, '#8790a3')
    bg.addColorStop(0.53, '#3a404c')
    bg.addColorStop(1, '#6a7080')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    // dark flags (black cards) — they create the contrast that reads as brilliance
    for (let i = 0; i < 9; i++) {
      const x = i * (W / 9) + rand() * 80
      const w = 50 + rand() * 120
      const y0 = 90 + rand() * 120
      const h = 180 + rand() * 220
      softRect(ctx, x, y0, w, h, 'rgba(14,16,22,0.92)', 0.12)
    }
    // hot softboxes
    for (let i = 0; i < 8; i++) {
      const x = i * (W / 8) + 60 + rand() * 80
      const w = 40 + rand() * 70
      softRect(ctx, x, 110 + rand() * 60, w, 220 + rand() * 160, '#ffffff', 0.18)
    }
    const top = ctx.createLinearGradient(0, 0, 0, 90)
    top.addColorStop(0, '#ffffff')
    top.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = top
    ctx.fillRect(0, 0, W, 90)
    for (let i = 0; i < 46; i++) dot(ctx, rand() * W, 80 + rand() * 400, 4 + rand() * 9, '#ffffff')
    // floor: reflector cards and dark gaps, so light leaking through the pavilion still sparkles
    softRect(ctx, 0, 560, W, 60, 'rgba(200,206,220,0.6)', 0.0)
    for (let i = 0; i < 14; i++) {
      const x = i * (W / 14) + rand() * 50
      softRect(ctx, x, 600 + rand() * 80, 30 + rand() * 70, 200 + rand() * 200, i % 2 ? '#f2f4f8' : 'rgba(10,12,16,0.9)', 0.15)
    }
  } else if (preset === 'daylight') {
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#9cc0f0')
    bg.addColorStop(0.42, '#e6eef8')
    bg.addColorStop(0.5, '#cfd6de')
    bg.addColorStop(0.56, '#6b6f73')
    bg.addColorStop(1, '#2e3033')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    // window frames — darker mullions on a bright sky
    for (let i = 0; i < 6; i++) {
      const x = 200 + i * 300 + rand() * 40
      ctx.fillStyle = 'rgba(30,35,45,0.85)'
      ctx.fillRect(x, 90, 26, 420)
    }
    ctx.fillStyle = 'rgba(30,35,45,0.85)'
    ctx.fillRect(0, 300, W, 18)
    dot(ctx, 1500, 160, 60, '#fffbe8')
    for (let i = 0; i < 25; i++) dot(ctx, rand() * W, 60 + rand() * 400, 3 + rand() * 7, '#ffffff')
  } else {
    // Warm incandescent room: amber walls, lamp hot-spots, dark wood furniture.
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#ffe2b8')
    bg.addColorStop(0.3, '#e0a868')
    bg.addColorStop(0.48, '#8a5a30')
    bg.addColorStop(0.54, '#3a2414')
    bg.addColorStop(1, '#6a4428')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 8; i++) {
      const x = i * (W / 8) + rand() * 90
      softRect(ctx, x, 100 + rand() * 120, 60 + rand() * 110, 200 + rand() * 200, 'rgba(24,14,6,0.9)', 0.12)
    }
    for (let i = 0; i < 7; i++) {
      const x = rand() * W
      const y = 150 + rand() * 260
      dot(ctx, x, y, 40 + rand() * 50, '#ffcf8f')
      dot(ctx, x, y, 12, '#fff6e6')
    }
    const top = ctx.createLinearGradient(0, 0, 0, 90)
    top.addColorStop(0, '#fff1d8')
    top.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = top
    ctx.fillRect(0, 0, W, 90)
    for (let i = 0; i < 40; i++) dot(ctx, rand() * W, 80 + rand() * 400, 3 + rand() * 7, '#fff0d6')
    for (let i = 0; i < 12; i++) {
      softRect(ctx, i * (W / 12) + rand() * 50, 600 + rand() * 80, 30 + rand() * 70, 220, i % 2 ? '#f0c890' : 'rgba(20,10,4,0.9)', 0.15)
    }
  }
  return c
}

const cache = new Map<LightingPreset, THREE.DataTexture>()

/**
 * Returns an HDR equirectangular environment painted on a canvas: bright
 * areas are boosted above 1.0 so facet flashes read as real highlights after
 * tone mapping. No network request is involved.
 */
export function getStudioEnv(preset: LightingPreset): THREE.DataTexture {
  const hit = cache.get(preset)
  if (hit) return hit
  const canvas = paint(preset)
  const src = canvas.getContext('2d')!.getImageData(0, 0, W, H).data
  const data = new Uint16Array(W * H * 4)
  const boost = preset === 'daylight' ? 2.2 : preset === 'candle' ? 3 : 3.2
  for (let i = 0; i < W * H; i++) {
    // Canvas row 0 is "up"; DataTexture row 0 is v = 0 ("down") — flip rows while copying.
    const o = ((H - 1 - Math.floor(i / W)) * W + (i % W)) * 4
    // sRGB → linear
    const r = (src[i * 4] / 255) ** 2.2
    const g = (src[i * 4 + 1] / 255) ** 2.2
    const b = (src[i * 4 + 2] / 255) ** 2.2
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const k = lum > 0.75 ? 1 + (boost - 1) * ((lum - 0.75) / 0.25) : 1
    data[o] = THREE.DataUtils.toHalfFloat(r * k)
    data[o + 1] = THREE.DataUtils.toHalfFloat(g * k)
    data[o + 2] = THREE.DataUtils.toHalfFloat(b * k)
    data[o + 3] = 15360 // 1.0 in half float
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType)
  tex.mapping = THREE.EquirectangularReflectionMapping
  tex.colorSpace = THREE.LinearSRGBColorSpace
  tex.flipY = false
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  cache.set(preset, tex)
  return tex
}
