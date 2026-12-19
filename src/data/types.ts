export type GemCut = 'round' | 'oval' | 'cushion' | 'pear' | 'emerald' | 'cabochon'

export type GemType =
  | 'blue-sapphire'
  | 'pink-sapphire'
  | 'yellow-sapphire'
  | 'padparadscha'
  | 'star-sapphire'
  | 'ruby'
  | 'other'

export type ColourFamily = 'blue' | 'pink' | 'yellow' | 'orange' | 'red' | 'purple' | 'green' | 'teal'

/** Visual parameters for the 3D renderer. */
export interface GemLook {
  cut: GemCut
  /** Body colour multiplied into refracted light. */
  color: string
  /** Optional colour under warm (candle) light — e.g. alexandrite colour change. */
  colorWarm?: string
  /** Refractive index (corundum ≈ 1.77). */
  ior: number
  /** Asterism overlay for star stones. */
  star?: boolean
  /** Scale on X/Y/Z so mm proportions read correctly. */
  proportions?: [number, number, number]
}

export interface Product {
  id: string
  slug: string
  name: string
  /** Short poetic subtitle used on cards. */
  tagline: string
  type: GemType
  typeLabel: string
  colour: ColourFamily
  colourName: string
  colourIntensity: string
  carat: number
  shape: string
  cut: string
  cuttingStyle: string
  clarity: string
  dimensions: { l: number; w: number; h: number }
  origin: string
  mine: string
  treatment: string
  heated: boolean
  certificate: { lab: string; number: string; date: string }
  price: number
  availability: 'In stock' | 'Reserved' | 'Made to order'
  stock: number
  featured?: boolean
  isNew?: boolean
  description: string[]
  look: GemLook
}
