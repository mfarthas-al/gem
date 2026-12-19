import type { GemLook, GemType } from './types'

export interface Collection {
  type: GemType
  name: string
  blurb: string
  look: GemLook
}

export const collections: Collection[] = [
  { type: 'blue-sapphire', name: 'Blue Sapphire', blurb: 'The signature of Ceylon, from cornflower to royal blue.', look: { cut: 'oval', color: '#3a5cf0', ior: 1.77 } },
  { type: 'pink-sapphire', name: 'Pink Sapphire', blurb: 'Blush to vivid magenta, cool and luminous.', look: { cut: 'pear', color: '#ff4aa6', ior: 1.77 } },
  { type: 'yellow-sapphire', name: 'Yellow Sapphire', blurb: 'Canary and golden hues of the Uva hills.', look: { cut: 'cushion', color: '#ffc414', ior: 1.77 } },
  { type: 'padparadscha', name: 'Padparadscha', blurb: 'The lotus blossom: rare pink and orange in balance.', look: { cut: 'oval', color: '#ff7650', ior: 1.77 } },
  { type: 'star-sapphire', name: 'Star Sapphire', blurb: 'A six-rayed star that glides across the dome.', look: { cut: 'cabochon', color: '#2f4a9a', ior: 1.77, star: true } },
  { type: 'ruby', name: 'Ruby', blurb: 'Bright raspberry reds with an inner glow.', look: { cut: 'oval', color: '#ff3b5c', ior: 1.77 } },
  { type: 'other', name: 'Precious Gemstones', blurb: 'Alexandrite, spinel, aquamarine and other rare finds.', look: { cut: 'cushion', color: '#b98aff', ior: 1.72 } },
]

export const typeLabel = (t: GemType) => collections.find((c) => c.type === t)?.name ?? t
