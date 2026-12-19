# Serendib — Design Direction

Working brand name: **Serendib** (the ancient name for Sri Lanka). Placeholder until the client supplies theirs.

## 1. Reference analysis

### GSLFair (visual identity)
| Observed | What we keep | What we change |
|---|---|---|
| Full-bleed cinematic video of misty Sri Lankan hills; centred uppercase headline; one white CTA | Landscape-first hero that grounds the brand in place | Darker navy grade on the image, plus a **real-time 3D sapphire** in the hero so the product is the hero |
| Montserrat everywhere, heavy uppercase H1, italic accent words ("From *Beruwala*") | Montserrat for UI, eyebrows and buttons; the italic accent-word device | Display headings in **Cormorant Garamond** (high-contrast serif) for luxury instead of bold sans |
| Tiny tracked uppercase eyebrows in cyan, short rule with ✦ glyph | Eyebrow + hairline + ✦ ornament as a recurring section opener | Muted gold instead of cyan; cyan reads "tech", gold reads "jeweller" |
| Rough → Preform → Polish story with three circular gem images and numbered badges | Three-step "Source · Cut · Selection" narrative in the heritage section | Circles become arches (temple / moonstone motif) |
| Image cards with an offset outline frame | Offset hairline frame on editorial photography | Gold hairline, thinner offset |
| Vertical timeline with numbered nodes | Timeline on the Heritage page | Gold nodes on ivory |
| Generous white space, centred intros, light backgrounds | Generous spacing and centred section intros | Alternate ivory and midnight sections for drama and rhythm |

### The Natural Sapphire Company (shopping experience)
| Observed | Adopted |
|---|---|
| Media viewer left (~55%), sticky info column right | Same split; viewer is a dark studio stage |
| Availability badge, italic serif title "7.58 Ct. Blue Sapphire from Ceylon", Item ID | Same hierarchy in our type system |
| Price in USD with LKR conversion, per-carat price | Same |
| Add to cart, trust list (natural, free shipping, returns) | Same, plus Buy Now, Wishlist, Share, Enquire, Certificate |
| Exhaustive "Product DETAILS" spec table: dimensions L×W×H, colour intensity, clarity, cut, cutting style, enhancements, origin | Same fields in the Specifications accordion and a condensed spec grid beside the price |
| Long evocative product description | Shorter evocative copy (2 paragraphs) |
| Catalogue filters by shape icon, carat and price range | Shape glyph filters, dual-range sliders, colour swatches |

## 2. Visual system

**Palette**
- Midnight `#0A1426`: hero, viewer stage, footer
- Navy `#12234A`: dark surfaces
- Sapphire `#1D3F94`: primary accent, links on light
- Ivory `#F8F5EF`: page background
- Champagne `#ECE3D2`: cards, dividers
- Muted Gold `#B39257` / Gold Light `#D9C394`: ornaments, eyebrows, focus rings
- Ink `#17181D`, Stone `#6E6A66`: text

No gradients except image scrims and the viewer stage's radial light. No glassmorphism.

**Type**
- Display: Cormorant Garamond 400/500, with italic accents. H1 64–96px, H2 44–56px, tight leading (1.05).
- UI: Montserrat 400/500/600. Body 15–16px with 1.7 leading. Eyebrow 11px, weight 600, tracking 0.28em, uppercase.

**Shape and space**
- 8px spacing grid; section padding 112–160px on desktop and 72–96px on mobile.
- Container 1320px. Corners are square (no rounding) except pills and swatches.
- Hairlines 1px at gold or ink 10–12% opacity.

**Motion**
- One easing curve: `cubic-bezier(.2,.7,.1,1)`.
- Reveal-on-scroll is a 24px rise with fade, staggered 80ms.
- Hover: images scale 1.04 over 1.2s; buttons fill with a sweep. Nothing bounces.

**Signature motifs**: the ✦ ornament, arch-top collection cards, offset gold frames, numbered gold medallions, and the dark "gem stage" with a soft spotlight.

## 3. Imagery
- **Product imagery** is rendered from the same faceted 3D models used by the viewer (top, 45°, profile, pavilion, close-up), so every stone is consistent. The renders can be swapped for real photography when available.
- **Editorial photography** comes from Unsplash (Sri Lankan hill country, rough sapphire, lapidary work), hotlinked for the mockup.

## 4. 3D viewer
- GLB models (round brilliant, oval, cushion, emerald step-cut, pear, cabochon) are generated from real cut proportions by `scripts/generate-gem-models.mjs`.
- Rendering uses React Three Fiber with drei's `MeshRefractionMaterial` (BVH-traced internal bounces, sapphire IOR 1.77, chromatic aberration), a surface-glint layer, and a procedurally painted studio environment (no network dependency).
- Controls: orbit drag, touch and pinch, wheel zoom, auto-rotate, reset, fullscreen (with a CSS fallback for iOS), and lighting presets (Studio, Daylight, Candlelight).
