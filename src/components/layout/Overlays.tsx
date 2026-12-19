import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, Plus, Search, ShieldCheck, ShoppingBag, Trash2, X, Heart } from 'lucide-react'
import { Drawer } from '../ui/Overlay'
import { Logo, Ornament, SocialIcon } from '../ui/primitives'
import { GemImage } from '../product/ProductCard'
import { navLeft, navRight } from './Header'
import { products } from '../../data/products'
import { collections } from '../../data/collections'
import { useCartItems, useShop, useUI } from '../../store/shop'
import { cx, usd } from '../../lib/format'

/* -------------------------------------------------------------- mobile menu */
export function MobileMenu() {
  const open = useUI((s) => s.menuOpen)
  const set = useUI((s) => s.set)
  const close = () => set({ menuOpen: false })
  const wishCount = useShop((s) => s.wishlist.length)
  return (
    <Drawer open={open} onClose={close} side="left" label="Menu" className="!max-w-full bg-midnight text-ivory sm:!max-w-[420px]">
      <div className="flex items-center justify-between px-6 py-5">
        <Logo light compact />
        <button onClick={close} aria-label="Close menu" className="grid size-10 place-items-center text-ivory/80"><X className="size-5" strokeWidth={1.3} /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-6 pt-6" aria-label="Mobile">
        {[...navLeft, ...navRight].map((n, i) => (
          <Link
            key={n.to}
            to={n.to}
            onClick={close}
            className="group flex items-baseline gap-5 border-b border-white/10 py-4"
            style={{ animation: open ? `rise .8s var(--ease-lux) ${120 + i * 60}ms both` : undefined }}
          >
            <span className="font-serif text-sm italic text-gold-light/70">{String(i + 1).padStart(2, '0')}</span>
            <span className="font-serif text-[32px] leading-none transition-colors group-hover:text-gold-light">{n.label}</span>
          </Link>
        ))}
        <Link to="/wishlist" onClick={close} className="mt-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/70">
          <Heart className="size-4" strokeWidth={1.4} /> Wishlist ({wishCount})
        </Link>
      </nav>
      <div className="px-6 pb-8 pt-6">
        <Ornament light />
        <p className="mt-4 text-sm text-ivory/60">Private viewings in Colombo by appointment.</p>
        <div className="mt-4 flex gap-4 text-ivory/70">
          {(['instagram', 'facebook', 'pinterest', 'youtube'] as const).map((s) => <SocialIcon key={s} name={s} className="size-5" />)}
        </div>
      </div>
    </Drawer>
  )
}

/* ------------------------------------------------------------------ search */
export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen)
  const set = useUI((s) => s.set)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const close = () => set({ searchOpen: false })

  useEffect(() => {
    if (open) { setQ(''); setTimeout(() => input.current?.focus(), 80) }
  }, [open])
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea'))) {
        e.preventDefault(); set({ searchOpen: true })
      }
      if (e.key === 'Escape') set({ searchOpen: false })
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [set])

  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    return products.filter((p) =>
      [p.name, p.typeLabel, p.colourName, p.shape, p.mine, p.id, p.tagline].join(' ').toLowerCase().includes(t),
    ).slice(0, 6)
  }, [q])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[85] overflow-y-auto bg-ivory" role="dialog" aria-modal="true" aria-label="Search" style={{ animation: 'fade .4s ease both' }}>
      <div className="container-lux py-6">
        <div className="flex items-center justify-between">
          <Logo compact />
          <button onClick={close} aria-label="Close search" className="grid size-11 place-items-center text-ink/70 hover:text-ink"><X className="size-6" strokeWidth={1.2} /></button>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); close(); navigate(`/gemstones?q=${encodeURIComponent(q)}`) }}
          className="mx-auto mt-16 max-w-3xl sm:mt-24"
        >
          <p className="eyebrow text-center text-gold-dark">Search the vault</p>
          <label className="mt-6 flex items-center gap-4 border-b border-ink/25 pb-4 focus-within:border-gold">
            <Search className="size-6 text-ink/50" strokeWidth={1.2} />
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Sapphire, padparadscha, cushion, Ratnapura…"
              className="w-full bg-transparent font-serif text-3xl text-midnight placeholder:text-ink/30 focus:outline-none sm:text-5xl"
              aria-label="Search gemstones"
            />
          </label>
          {!q && (
            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {collections.map((c) => (
                <Link key={c.type} to={`/gemstones?type=${c.type}`} onClick={close}
                  className="border border-ink/15 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/70 transition-colors hover:border-gold hover:text-ink">
                  {c.name}
                </Link>
              ))}
            </div>
          )}
          {q && (
            <div className="mt-8">
              <p className="text-[12px] text-stone">{results.length ? `${results.length} gemstone${results.length > 1 ? 's' : ''}` : 'No gemstones match — try a colour, shape or region.'}</p>
              <ul className="mt-4 divide-y divide-ink/10">
                {results.map((p) => (
                  <li key={p.id}>
                    <Link to={`/gemstones/${p.slug}`} onClick={close} className="group flex items-center gap-5 py-4">
                      <GemImage look={p.look} alt="" className="size-20 shrink-0 bg-ivory-2" />
                      <div className="flex-1">
                        <p className="font-serif text-2xl text-midnight group-hover:text-sapphire">{p.name}</p>
                        <p className="text-[13px] text-stone">{p.carat.toFixed(2)} ct · {p.shape} · {p.mine}</p>
                      </div>
                      <p className="font-serif text-xl text-midnight">{usd(p.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- cart */
export function CartDrawer() {
  const open = useUI((s) => s.cartOpen)
  const set = useUI((s) => s.set)
  const { items, subtotal, count } = useCartItems()
  const setQty = useShop((s) => s.setQty)
  const remove = useShop((s) => s.removeFromCart)
  const close = () => set({ cartOpen: false })
  const { pathname } = useLocation()
  useEffect(() => { set({ cartOpen: false, menuOpen: false }) }, [pathname, set])

  return (
    <Drawer open={open} onClose={close} label="Shopping bag">
      <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
        <div>
          <p className="eyebrow text-gold-dark">Your selection</p>
          <h2 className="mt-1 text-3xl text-midnight">Shopping bag <span className="text-stone">({count})</span></h2>
        </div>
        <button onClick={close} aria-label="Close bag" className="grid size-10 place-items-center text-ink/60 hover:text-ink"><X className="size-5" strokeWidth={1.3} /></button>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
          <ShoppingBag className="size-10 text-gold" strokeWidth={1} />
          <p className="mt-6 font-serif text-3xl text-midnight">Your bag is empty</p>
          <p className="mt-3 text-sm text-stone">Each gemstone is one of a kind. Explore the collection to find yours.</p>
          <Link to="/gemstones" onClick={close} className="btn btn-dark mt-8">Explore gemstones</Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
            {items.map(({ product: p, qty }) => (
              <li key={p.id} className="flex gap-4 py-5">
                <Link to={`/gemstones/${p.slug}`} onClick={close} className="shrink-0">
                  <GemImage look={p.look} alt={p.name} className="size-24 bg-[radial-gradient(ellipse_at_50%_40%,#fffdf9,#ece5d8)]" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div>
                      <Link to={`/gemstones/${p.slug}`} onClick={close} className="font-serif text-[22px] leading-tight text-midnight hover:text-sapphire">{p.name}</Link>
                      <p className="mt-0.5 text-[12px] text-stone">{p.carat.toFixed(2)} ct · {p.shape} · {p.id}</p>
                    </div>
                    <button onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`} className="grid size-8 shrink-0 place-items-center text-ink/40 hover:text-ink"><Trash2 className="size-4" strokeWidth={1.3} /></button>
                  </div>
                  <div className="mt-auto flex items-end justify-between pt-3">
                    <QtyStepper qty={qty} max={p.stock} onChange={(n) => setQty(p.id, n)} />
                    <p className="font-serif text-xl text-midnight">{usd(p.price * qty)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink/10 bg-ivory-2 px-6 py-6">
            <div className="flex justify-between text-sm text-stone"><span>Insured shipping</span><span>Complimentary</span></div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="eyebrow text-ink">Subtotal</span>
              <span className="font-serif text-3xl text-midnight">{usd(subtotal)}</span>
            </div>
            <Link to="/checkout" onClick={close} className="btn btn-dark mt-5 w-full">Secure checkout <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
            <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-stone"><ShieldCheck className="size-3.5 text-gold" strokeWidth={1.5} /> 14-day returns · Certificate included</p>
          </div>
        </>
      )}
    </Drawer>
  )
}

export function QtyStepper({ qty, max, onChange, size = 'sm' }: { qty: number; max: number; onChange: (n: number) => void; size?: 'sm' | 'md' }) {
  const h = size === 'sm' ? 'h-8' : 'h-11'
  return (
    <div className={cx('inline-flex items-center border border-ink/15', h)}>
      <button onClick={() => onChange(qty - 1)} aria-label="Decrease quantity" className={cx('grid w-8 place-items-center text-ink/70 hover:text-ink', h)}><Minus className="size-3" /></button>
      <span className="w-7 text-center text-[13px] tabular-nums">{qty}</span>
      <button onClick={() => onChange(qty + 1)} disabled={qty >= max} aria-label="Increase quantity" className={cx('grid w-8 place-items-center text-ink/70 hover:text-ink disabled:opacity-30', h)}><Plus className="size-3" /></button>
    </div>
  )
}

/* ------------------------------------------------------------------ toasts */
export function Toasts() {
  const toasts = useUI((s) => s.toasts)
  const dismiss = useUI((s) => s.dismiss)
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[95] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex items-start gap-4 border-l-2 border-gold bg-midnight px-5 py-4 text-ivory shadow-2xl" style={{ animation: 'rise .6s var(--ease-lux) both' }}>
          <div className="flex-1">
            <p className="text-[13px] font-medium">{t.title}</p>
            {t.body && <p className="mt-0.5 font-serif text-lg italic text-ivory/70">{t.body}</p>}
            {t.action && <Link to={t.action.to} onClick={() => dismiss(t.id)} className="link-lux mt-2 text-[10px] text-gold-light">{t.action.label}</Link>}
          </div>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-ivory/50 hover:text-ivory"><X className="size-4" strokeWidth={1.3} /></button>
        </div>
      ))}
    </div>
  )
}
