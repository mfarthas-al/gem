# Serendib — Fine Ceylon Gemstones (frontend prototype)

A frontend mockup of a premium Sri Lankan gemstone store, built to show to a client. It has a homepage, a collection page with filters, and product pages with a real-time ray-traced 3D gem viewer. There is no backend: products are mock data, and the cart and wishlist are saved in localStorage.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
```

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Three.js · React Three Fiber · Drei · three-mesh-bvh · Zustand · React Router · Lucide

## Where things live

| Area | Path |
| --- | --- |
| Design direction and reference analysis | `DESIGN.md` |
| Design tokens and component classes | `src/index.css` |
| Mock products and collections | `src/data/` |
| Gem shader (BVH refraction, dispersion, absorption) | `src/three/GemMaterial.ts` |
| Studio / daylight / candlelight environments (generated in code, no HDR downloads) | `src/three/studioEnv.ts` |
| Product 3D viewer | `src/three/GemViewer.tsx` |
| Product images (rendered from the same 3D models) | `src/three/GemSnapshots.tsx` |
| Pages | `src/pages/` |

## 3D models

The faceted models in `public/models/*.glb` are generated in code: brilliant cut on round, oval, cushion and pear outlines, plus an emerald step cut and a cabochon. To change proportions, edit `scripts/generate-gem-models.mjs` and run:

```bash
node scripts/generate-gem-models.mjs
```

To use photogrammetry or CAD models of real stones, drop GLB files into `public/models/` and point a product's `look.cut` at them.

## Placeholders to replace before launch

- **Brand:** "Serendib" is a placeholder name and logo.
- **Certificates:** the "Ceylon Gemmological Laboratory (demo)" reports are fictional and marked SPECIMEN.
- **Stones:** product imagery is rendered from demonstration 3D models, not photographs of real inventory.
- **Contact details:** the address, phone number and email are placeholders.
- **Checkout:** demo only. It collects no card data and places no orders.
- **Photography:** landscape and editorial photos are loaded from Unsplash (IDs in `src/data/images.ts`). Check the licence terms or replace them with the client's own photography.
