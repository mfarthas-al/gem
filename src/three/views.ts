export type GemView = 'hero' | 'face' | 'profile' | 'pavilion' | 'macro'

export interface ViewDef {
  id: GemView
  label: string
  /** degrees above the girdle plane */
  elevation: number
  /** degrees around the vertical axis */
  azimuth: number
  distance: number
}

export const views: Record<GemView, ViewDef> = {
  hero: { id: 'hero', label: 'Three-quarter', elevation: 36, azimuth: 18, distance: 6.4 },
  face: { id: 'face', label: 'Face up', elevation: 86, azimuth: 0, distance: 6.0 },
  profile: { id: 'profile', label: 'Profile', elevation: 3, azimuth: 0, distance: 6.0 },
  pavilion: { id: 'pavilion', label: 'Pavilion', elevation: -52, azimuth: 30, distance: 6.2 },
  macro: { id: 'macro', label: 'Close-up', elevation: 62, azimuth: 12, distance: 3.4 },
}

export const galleryViews: GemView[] = ['hero', 'face', 'macro', 'profile', 'pavilion']

export function viewPosition(v: ViewDef): [number, number, number] {
  const e = (v.elevation * Math.PI) / 180
  const a = (v.azimuth * Math.PI) / 180
  return [v.distance * Math.cos(e) * Math.sin(a), v.distance * Math.sin(e), v.distance * Math.cos(e) * Math.cos(a)]
}
