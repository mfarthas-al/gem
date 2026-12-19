import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronDown, LayoutGrid, Grid3x3, ArrowRight } from 'lucide-react'
import { products, priceBounds, caratBounds } from '../data/products'
import { collections } from '../data/collections'
import type { ColourFamily, GemType } from '../data/types'
import { ProductCard } from '../components/product/ProductCard'
import { Drawer, RangeSlider } from '../components/ui/Overlay'
import { Reveal, ShapeIcon } from '../components/ui/primitives'
import { img } from '../data/images'
import { cx, usd } from '../lib/format'

const colours: { id: ColourFamily; label: string; swatch: string }[] = [
  { id: 'blue', label: 'Blue', swatch: '#2c4bc4' },
  { id: 'pink', label: 'Pink', swatch: '#e85a9f' },
  { id: 'yellow', label: 'Yellow', swatch: '#f1bf25' },
  { id: 'orange', label: 'Orange', swatch: '#f0835f' },
  { id: 'red', label: 'Red', swatch: '#c41f3e' },
  { id: 'purple', label: 'Purple', swatch: '#9c78d6' },
  { id: 'green', label: 'Green', swatch: '#2f9e86' },
  { id: 'teal', label: 'Sea Blue', swatch: '#8fcbe6' },
]
const shapes = ['Round', 'Oval', 'Cushion', 'Pear', 'Emerald']
const shapeOf = (s: string, cut: string) => (cut.includes('Cabochon') ? 'Cabochon' : s)

const sorts = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'carat-desc', label: 'Carat: largest first' },
  { id: 'carat-asc', label: 'Carat: smallest first' },
  { id: 'new', label: 'Newest arrivals' },
]

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export default function CollectionPage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [dense, setDense] = useState(false)

  const q = params.get('q') ?? ''
  const types = list(params.get('type')) as GemType[]
  const cols = list(params.get('colour')) as ColourFamily[]
  const shp = list(params.get('shape'))
  const unheated = params.get('unheated') === '1'
  const sort = params.get('sort') ?? 'featured'
  const carat: [number, number] = [Number(params.get('cmin') ?? caratBounds.min), Number(params.get('cmax') ?? caratBounds.max)]
  const price: [number, number] = [Number(params.get('pmin') ?? priceBounds.min), Number(params.get('pmax') ?? priceBounds.max)]

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v === null || v === '' ? next.delete(k) : next.set(k, v))
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const toggleIn = (key: string, arr: string[], v: string) =>
    update({ [key]: (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]).join(',') || null })

  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    const r = products.filter((p) =>
      (!t || [p.name, p.typeLabel, p.colourName, p.shape, p.mine, p.id, p.tagline].join(' ').toLowerCase().includes(t)) &&
      (!types.length || types.includes(p.type)) &&
      (!cols.length || cols.includes(p.colour)) &&
      (!shp.length || shp.includes(shapeOf(p.shape, p.cut))) &&
      (!unheated || !p.heated) &&
      p.carat >= carat[0] && p.carat <= carat[1] &&
      p.price >= price[0] && p.price <= price[1],
    )
    const s = [...r]
    if (sort === 'price-asc') s.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') s.sort((a, b) => b.price - a.price)
    if (sort === 'carat-desc') s.sort((a, b) => b.carat - a.carat)
    if (sort === 'carat-asc') s.sort((a, b) => a.carat - b.carat)
    if (sort === 'new') s.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew))
    if (sort === 'featured') s.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return s
  }, [q, types, cols, shp, unheated, carat, price, sort])

  const chips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `“${q}”`, clear: () => update({ q: null }) }] : []),
    ...types.map((t) => ({ label: collections.find((c) => c.type === t)?.name ?? t, clear: () => toggleIn('type', types, t) })),
    ...cols.map((c) => ({ label: colours.find((x) => x.id === c)?.label ?? c, clear: () => toggleIn('colour', cols, c) })),
    ...shp.map((s) => ({ label: s, clear: () => toggleIn('shape', shp, s) })),
    ...(unheated ? [{ label: 'Unheated only', clear: () => update({ unheated: null }) }] : []),
    ...(params.has('cmin') || params.has('cmax') ? [{ label: `${carat[0]}–${carat[1]} ct`, clear: () => update({ cmin: null, cmax: null }) }] : []),
    ...(params.has('pmin') || params.has('pmax') ? [{ label: `${usd(price[0])}–${usd(price[1])}`, clear: () => update({ pmin: null, pmax: null }) }] : []),
  ]
  const clearAll = () => setParams(sort !== 'featured' ? { sort } : {}, { replace: true })
  const heading = types.length === 1 ? collections.find((c) => c.type === types[0])?.name : 'Explore Gemstones'

  const filterPanel = (
    <div className="space-y-9">
      <FilterGroup title="Gemstone">
        <ul className="space-y-1">
          {collections.map((c) => {
            const n = products.filter((p) => p.type === c.type).length
            const on = types.includes(c.type)
            return (
              <li key={c.type}>
                <button onClick={() => toggleIn('type', types, c.type)} aria-pressed={on}
                  className="group flex w-full items-center justify-between py-1.5 text-left text-[14px]">
                  <span className="flex items-center gap-3">
                    <span className={cx('grid size-4 place-items-center border transition-colors', on ? 'border-midnight bg-midnight' : 'border-ink/25 group-hover:border-ink/60')}>
                      {on && <svg viewBox="0 0 10 10" className="size-2.5 fill-none stroke-ivory" strokeWidth="1.6"><path d="M2 5.2 4 7.2 8 3" /></svg>}
                    </span>
                    <span className={on ? 'text-ink' : 'text-ink/75 group-hover:text-ink'}>{c.name}</span>
                  </span>
                  <span className="text-[12px] text-stone">{n}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </FilterGroup>
      <FilterGroup title="Colour">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {colours.map((c) => {
            const on = cols.includes(c.id)
            return (
              <button key={c.id} onClick={() => toggleIn('colour', cols, c.id)} aria-pressed={on} className="group flex flex-col items-center gap-2">
                <span className={cx('grid size-9 place-items-center rounded-full transition-all', on ? 'ring-1 ring-midnight ring-offset-2 ring-offset-ivory' : 'group-hover:ring-1 group-hover:ring-ink/30 group-hover:ring-offset-2 group-hover:ring-offset-ivory')}>
                  <span className="size-full rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #ffffffaa, ${c.swatch} 45%, ${c.swatch})` }} />
                </span>
                <span className={cx('text-[11px]', on ? 'text-ink' : 'text-stone')}>{c.label}</span>
              </button>
            )
          })}
        </div>
      </FilterGroup>
      <FilterGroup title="Shape">
        <div className="grid grid-cols-3 gap-2">
          {[...shapes, 'Cabochon'].map((s) => {
            const on = shp.includes(s)
            return (
              <button key={s} onClick={() => toggleIn('shape', shp, s)} aria-pressed={on}
                className={cx('flex flex-col items-center gap-1.5 border py-3 transition-colors', on ? 'border-midnight bg-midnight text-ivory' : 'border-ink/12 text-ink/70 hover:border-ink/40 hover:text-ink')}>
                <ShapeIcon shape={s} className="size-8" />
                <span className="text-[10px] font-medium uppercase tracking-[0.14em]">{s}</span>
              </button>
            )
          })}
        </div>
      </FilterGroup>
      <FilterGroup title="Carat weight">
        <RangeSlider min={caratBounds.min} max={caratBounds.max} step={0.25} value={carat} format={(n) => `${n.toFixed(2)} ct`}
          onChange={([a, b]) => update({ cmin: a === caratBounds.min ? null : String(a), cmax: b === caratBounds.max ? null : String(b) })} />
      </FilterGroup>
      <FilterGroup title="Price (USD)">
        <RangeSlider min={priceBounds.min} max={priceBounds.max} step={500} value={price} format={usd}
          onChange={([a, b]) => update({ pmin: a === priceBounds.min ? null : String(a), pmax: b === priceBounds.max ? null : String(b) })} />
      </FilterGroup>
      <FilterGroup title="Treatment">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span className="text-[14px] text-ink/80">Unheated stones only</span>
          <button role="switch" aria-checked={unheated} onClick={() => update({ unheated: unheated ? null : '1' })}
            className={cx('relative h-6 w-11 rounded-full transition-colors', unheated ? 'bg-midnight' : 'bg-ink/15')}>
            <span className={cx('absolute top-1 size-4 rounded-full bg-ivory shadow transition-all', unheated ? 'left-6' : 'left-1')} />
          </button>
        </label>
      </FilterGroup>
    </div>
  )

  return (
    <>
      {/* Header band */}
      <section className="relative isolate -mt-[120px] overflow-hidden bg-midnight pb-16 pt-[180px] text-ivory lg:pb-20 lg:pt-[200px]">
        <img src={img.blueSparkle} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight via-midnight/85 to-midnight/40" />
        <div className="container-lux">
          <nav className="text-[11px] uppercase tracking-[0.2em] text-ivory/50" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-ivory">Home</Link> <span className="mx-2 text-gold-light">/</span>
            <Link to="/gemstones" className={types.length ? 'hover:text-ivory' : 'text-ivory/80'}>Gemstones</Link>
            {types.length === 1 && <><span className="mx-2 text-gold-light">/</span><span className="text-ivory/80">{heading}</span></>}
          </nav>
          <div className="mt-8 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="rise text-6xl sm:text-7xl lg:text-[84px]">{heading === 'Explore Gemstones' ? <>The <em className="text-gold-light">gem vault</em></> : heading}</h1>
              <p className="rise mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/70" style={{ animationDelay: '150ms' }}>
                Natural Ceylon sapphires and precious gemstones, each one certified, photographed and modelled in 3D so you can examine it from every angle.
              </p>
            </div>
            {/* Collection quick chips */}
            <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:max-w-[48%] lg:flex-wrap lg:justify-end lg:px-0">
              <button onClick={() => update({ type: null })}
                className={cx('shrink-0 border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors', !types.length ? 'border-gold-light bg-gold-light text-midnight' : 'border-white/20 text-ivory/75 hover:border-white/60')}>All</button>
              {collections.map((c) => (
                <button key={c.type} onClick={() => update({ type: types.length === 1 && types[0] === c.type ? null : c.type })}
                  className={cx('shrink-0 border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors', types.length === 1 && types[0] === c.type ? 'border-gold-light bg-gold-light text-midnight' : 'border-white/20 text-ivory/75 hover:border-white/60')}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="sticky top-[68px] z-30 border-b border-ink/10 bg-ivory/95 backdrop-blur-md">
        <div className="container-lux flex flex-wrap items-center gap-3 py-3 sm:gap-5 lg:flex-nowrap">
          <button onClick={() => setFiltersOpen(true)} className="flex shrink-0 items-center gap-2 border border-ink/15 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] lg:hidden">
            <SlidersHorizontal className="size-4" strokeWidth={1.3} /> Filters {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-gold text-[9px] text-midnight">{chips.length}</span>}
          </button>
          <label className="order-last flex w-full min-w-0 basis-full items-center gap-3 border-b border-ink/15 py-2 focus-within:border-gold lg:order-none lg:w-auto lg:max-w-sm lg:flex-1 lg:basis-auto">
            <Search className="size-4 shrink-0 text-ink/45" strokeWidth={1.4} />
            <input value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Search by name, colour, region…" aria-label="Search gemstones"
              className="w-full min-w-0 bg-transparent text-[14px] placeholder:text-ink/40 focus:outline-none" />
            {q && <button onClick={() => update({ q: null })} aria-label="Clear search"><X className="size-4 text-ink/50" /></button>}
          </label>
          <p className="ml-auto hidden text-[13px] text-stone md:block"><span className="font-serif text-xl text-midnight">{results.length}</span> of {products.length} gemstones</p>
          <div className="relative min-w-0 flex-1 sm:ml-auto sm:flex-none md:ml-0">
            <select value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })} aria-label="Sort"
              className="w-full appearance-none truncate border border-ink/15 bg-transparent py-2.5 pl-4 pr-10 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink focus:border-gold focus:outline-none">
              {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink/50" strokeWidth={1.3} />
          </div>
          <div className="hidden items-center border border-ink/15 xl:flex">
            <button onClick={() => setDense(false)} aria-label="Three columns" aria-pressed={!dense} className={cx('grid size-10 place-items-center', !dense ? 'bg-midnight text-ivory' : 'text-ink/50')}><LayoutGrid className="size-4" strokeWidth={1.3} /></button>
            <button onClick={() => setDense(true)} aria-label="Four columns" aria-pressed={dense} className={cx('grid size-10 place-items-center', dense ? 'bg-midnight text-ivory' : 'text-ink/50')}><Grid3x3 className="size-4" strokeWidth={1.3} /></button>
          </div>
        </div>
      </div>

      <section className="container-lux grid gap-12 py-12 lg:grid-cols-[260px_1fr] lg:py-16 xl:gap-16">
        <aside className="hidden lg:block">
          <div className="sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto pb-8 pr-2">{filterPanel}</div>
        </aside>

        <div>
          {chips.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button key={c.label} onClick={c.clear} className="group flex items-center gap-2 border border-ink/15 bg-ivory-2 px-3 py-1.5 text-[12px] text-ink/80 hover:border-ink/40">
                  {c.label} <X className="size-3 text-ink/50 group-hover:text-ink" />
                </button>
              ))}
              <button onClick={clearAll} className="link-lux ml-2 text-[10px] text-sapphire">Clear all</button>
            </div>
          )}
          {results.length ? (
            <div className={cx('grid gap-x-6 gap-y-14 sm:grid-cols-2', dense ? 'xl:grid-cols-4 lg:grid-cols-3' : 'lg:grid-cols-2 xl:grid-cols-3')}>
              {results.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 80}><ProductCard product={p} /></Reveal>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center border border-dashed border-ink/20 px-8 py-24 text-center">
              <ShapeIcon shape="round" className="size-14 text-gold" />
              <p className="mt-6 font-serif text-4xl text-midnight">No stones match your search</p>
              <p className="mt-3 max-w-md text-sm text-stone">Our gemmologists source to commission. Broaden your filters, or tell us what you are looking for.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button onClick={clearAll} className="btn btn-dark">Clear filters</button>
                <Link to="/contact" className="btn btn-outline-dark">Request a stone</Link>
              </div>
            </div>
          )}

          <div className="mt-24 grid items-center gap-8 bg-midnight p-10 text-ivory sm:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <p className="eyebrow text-gold-light">Bespoke sourcing</p>
              <p className="mt-3 font-serif text-3xl sm:text-4xl">Searching for something rarer? <em className="text-gold-light">We will find it.</em></p>
            </div>
            <Link to="/contact" className="btn btn-gold">Speak to a gemmologist <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
          </div>
        </div>
      </section>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} side="left" label="Filters">
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <p className="font-serif text-3xl text-midnight">Refine</p>
          <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="grid size-10 place-items-center"><X className="size-5" strokeWidth={1.3} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-8">{filterPanel}</div>
        <div className="grid grid-cols-2 gap-3 border-t border-ink/10 p-5">
          <button onClick={clearAll} className="btn btn-outline-dark px-4">Clear</button>
          <button onClick={() => setFiltersOpen(false)} className="btn btn-dark px-4">Show {results.length}</button>
        </div>
      </Drawer>
    </>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-4 flex items-center gap-3 text-ink">{title}<span className="h-px flex-1 bg-ink/10" /></p>
      {children}
    </div>
  )
}
