import { useId } from 'react'
import type { GemLook } from '../../data/types'

type P = [number, number]

function mix(hex: string, target: number, t: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (target - v) * t))
  return `rgb(${c.join(',')})`
}

/** Outline of the stone seen face-up, as a closed polygon in a -1..1 box. */
function outline(cut: GemLook['cut'], n: number): P[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2
    const c = Math.cos(a), s = Math.sin(a)
    switch (cut) {
      case 'oval': return [c * 0.74, s]
      case 'cushion': {
        const e = 2 / 3.2
        return [Math.sign(c) * Math.abs(c) ** e * 0.9, Math.sign(s) * Math.abs(s) ** e * 0.9]
      }
      case 'pear': {
        const w = 0.32 + 0.68 * ((1 + s) / 2) ** 0.55
        return [c * 0.74 * w, s * 0.98 + 0.02]
      }
      case 'cabochon': return [c * 0.8, s * 0.96]
      default: return [c * 0.92, s * 0.92]
    }
  })
}

const pts = (p: P[]) => p.map(([x, y]) => `${(x * 100).toFixed(1)},${(y * 100).toFixed(1)}`).join(' ')
const scale = (p: P[], k: number): P[] => p.map(([x, y]) => [x * k, y * k])

/**
 * A drawn, faceted gem used when the browser cannot render 3D (WebGL off).
 * Same shape and colour as the 3D model, so the catalogue still reads correctly.
 */
export function GemIllustration({ look, className }: { look: GemLook; className?: string }) {
  const id = useId().replace(/:/g, '')
  const base = look.color
  const light = mix(base, 255, 0.55)
  const lighter = mix(base, 255, 0.8)
  const dark = mix(base, 0, 0.55)
  const deep = mix(base, 0, 0.75)

  let body: React.ReactNode
  if (look.cut === 'cabochon') {
    const o = outline('cabochon', 64)
    body = (
      <>
        <polygon points={pts(o)} fill={`url(#${id}-dome)`} />
        {look.star && [0, 60, 120].map((r) => (
          <line key={r} x1="0" y1="-78" x2="0" y2="78" stroke="white" strokeOpacity="0.55" strokeWidth="1.6" transform={`rotate(${r} 0 -6)`} style={{ filter: `url(#${id}-blur)` }} />
        ))}
        <ellipse cx="-18" cy="-38" rx="26" ry="14" fill="white" opacity="0.45" style={{ filter: `url(#${id}-blur)` }} />
      </>
    )
  } else if (look.cut === 'emerald') {
    const oct = (w: number, h: number, k: number): P[] => [[-w + k, -h], [w - k, -h], [w, -h + k], [w, h - k], [w - k, h], [-w + k, h], [-w, h - k], [-w, -h + k]]
    const rings = [oct(0.7, 0.96, 0.2), oct(0.6, 0.84, 0.17), oct(0.5, 0.72, 0.14), oct(0.38, 0.58, 0.1)]
    body = (
      <>
        {rings.map((r, i) => <polygon key={i} points={pts(r)} fill={i === 3 ? `url(#${id}-table)` : i % 2 ? dark : base} stroke={lighter} strokeOpacity="0.35" strokeWidth="0.8" />)}
        {rings[0].map(([x, y], i) => <line key={i} x1={x * 100} y1={y * 100} x2={rings[3][i][0] * 100} y2={rings[3][i][1] * 100} stroke={lighter} strokeOpacity="0.35" strokeWidth="0.8" />)}
      </>
    )
  } else {
    const o = outline(look.cut, 16)
    const t = scale(outline(look.cut, 8), 0.54)
    const facets = t.flatMap((tk, k) => {
      const next = t[(k + 1) % 8]
      const g = o[(2 * k + 1) % 16], m = o[2 * k]
      return [
        { p: [tk, m, g], f: k % 2 ? light : base },
        { p: [tk, g, next], f: k % 2 ? dark : deep },
        { p: [o[(2 * k + 15) % 16], m, tk], f: k % 3 ? base : light },
      ]
    })
    body = (
      <>
        <polygon points={pts(o)} fill={deep} />
        {facets.map((f, i) => <polygon key={i} points={pts(f.p as P[])} fill={f.f} stroke={lighter} strokeOpacity="0.4" strokeWidth="0.7" strokeLinejoin="round" />)}
        <polygon points={pts(t)} fill={`url(#${id}-table)`} stroke={lighter} strokeOpacity="0.5" strokeWidth="0.8" />
        {t.map(([x, y], i) => i % 2 === 0 && <line key={i} x1={x * 100} y1={y * 100} x2={t[(i + 4) % 8][0] * 100} y2={t[(i + 4) % 8][1] * 100} stroke={lighter} strokeOpacity="0.18" strokeWidth="0.7" />)}
        <polygon points={pts(o)} fill="none" stroke={lighter} strokeOpacity="0.55" strokeWidth="1" />
      </>
    )
  }

  return (
    <svg viewBox="-110 -110 220 220" className={className} role="img" aria-hidden>
      <defs>
        <radialGradient id={`${id}-table`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor={lighter} />
          <stop offset="0.45" stopColor={light} />
          <stop offset="1" stopColor={base} />
        </radialGradient>
        <radialGradient id={`${id}-dome`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={base} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      {body}
      <circle cx="-30" cy="-34" r="3" fill="white" opacity="0.9" style={{ filter: `url(#${id}-blur)` }} />
      <circle cx="26" cy="18" r="2" fill="white" opacity="0.7" style={{ filter: `url(#${id}-blur)` }} />
    </svg>
  )
}
