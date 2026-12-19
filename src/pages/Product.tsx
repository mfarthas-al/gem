import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2, Clock, Heart, Share2, MessageSquareText, FileBadge2, ShieldCheck, Truck, RotateCcw, Award,
  Copy, Check, ArrowRight, Mail,
} from 'lucide-react'
import { getProduct, products } from '../data/products'
import type { Product } from '../data/types'
import { GemViewer } from '../three/GemViewer'
import { Accordion, Modal } from '../components/ui/Overlay'
import { GemImage, ProductCard } from '../components/product/ProductCard'
import { Reveal, SectionIntro, ShapeIcon, SocialIcon } from '../components/ui/primitives'
import { QtyStepper } from '../components/layout/Overlays'
import { useShop, useUI } from '../store/shop'
import { img } from '../data/images'
import { cx, lkr, usd } from '../lib/format'
import NotFoundProduct from './Story'

export default function ProductPage() {
  const { slug } = useParams()
  const product = slug ? getProduct(slug) : undefined
  useEffect(() => {
    document.title = product ? `${product.carat} ct ${product.name} — Serendib` : 'Serendib — Fine Ceylon Gemstones'
    return () => { document.title = 'Serendib — Fine Ceylon Gemstones' }
  }, [product])
  if (!product) return <NotFoundProduct />
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product: p }: { product: Product }) {
  const navigate = useNavigate()
  const addToCart = useShop((s) => s.addToCart)
  const inCart = useShop((s) => s.cart.find((l) => l.id === p.id)?.qty ?? 0)
  const wished = useShop((s) => s.wishlist.includes(p.id))
  const toggleWish = useShop((s) => s.toggleWish)
  const { toast, set: setUI } = useUI()
  const [qty, setQty] = useState(1)
  const [modal, setModal] = useState<null | 'enquire' | 'certificate' | 'share'>(null)

  const reserved = p.availability === 'Reserved'
  const add = () => {
    addToCart(p.id, qty)
    setUI({ cartOpen: true })
  }
  const buyNow = () => { addToCart(p.id, qty); navigate('/checkout') }
  const share = async () => {
    const data = { title: `${p.carat} ct ${p.name}`, text: `${p.name} · ${p.carat} ct · ${usd(p.price)}`, url: window.location.href }
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share(data); return } catch { /* cancelled */ }
    }
    setModal('share')
  }

  const specs: [string, React.ReactNode][] = [
    ['Item ID', p.id],
    ['Gemstone', p.typeLabel],
    ['Weight', `${p.carat.toFixed(2)} ct`],
    ['Dimensions', `${p.dimensions.l} × ${p.dimensions.w} × ${p.dimensions.h} mm`],
    ['Colour', p.colourName],
    ['Colour intensity', p.colourIntensity],
    ['Clarity', p.clarity],
    ['Shape', p.shape],
    ['Cut', p.cut],
    ['Cutting style', p.cuttingStyle],
    ['Treatment', p.treatment],
    ['Origin', `${p.mine}, ${p.origin}`],
    ['Certificate', `${p.certificate.number}`],
    ['Price per carat', usd(Math.round(p.price / p.carat))],
  ]

  const related = [
    ...products.filter((x) => x.id !== p.id && x.type === p.type),
    ...products.filter((x) => x.id !== p.id && x.type !== p.type),
  ].slice(0, 4)

  return (
    <>
      <div className="container-lux pt-6">
        <nav className="text-[11px] uppercase tracking-[0.18em] text-stone" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-ink">Home</Link><span className="mx-2 text-gold">/</span>
          <Link to="/gemstones" className="hover:text-ink">Gemstones</Link><span className="mx-2 text-gold">/</span>
          <Link to={`/gemstones?type=${p.type}`} className="hover:text-ink">{p.typeLabel}</Link><span className="mx-2 text-gold">/</span>
          <span className="text-ink/80">{p.carat} ct {p.name}</span>
        </nav>
      </div>

      <section className="container-lux grid gap-10 pb-24 pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
        {/* Viewer */}
        <div className="min-w-0 lg:sticky lg:top-[96px] lg:self-start">
          <div className="-mx-5 sm:mx-0"><GemViewer product={p} /></div>
        </div>

        {/* Information panel */}
        <div className="min-w-0 lg:pt-2">
          <div className="flex items-center justify-between gap-4">
            <p className={cx('flex items-center gap-2 text-[13px] font-medium', reserved ? 'text-gold-dark' : 'text-emerald-700')}>
              {reserved ? <Clock className="size-4" strokeWidth={1.6} /> : <CheckCircle2 className="size-4" strokeWidth={1.6} />}
              {reserved ? 'Reserved: join the waiting list' : p.availability === 'Made to order' ? 'Available · ships in 10 days' : 'In our vault · ready to ship'}
            </p>
            <p className="text-[12px] tracking-wide text-stone">Item ID: <span className="text-ink">{p.id}</span></p>
          </div>

          <h1 className="rise mt-5 text-[44px] leading-[1.02] text-midnight sm:text-[54px]">
            <span className="italic">{p.carat.toFixed(2)} Ct.</span> {p.name}{!p.name.includes('Ceylon') && <> <span className="italic text-sapphire">from Ceylon</span></>}
          </h1>
          <p className="mt-4 text-[14px] text-stone">{p.typeLabel} · {p.colourName} · Mined in {p.mine}</p>

          <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-2 border-y border-ink/10 py-6">
            <p className="font-serif text-5xl leading-none text-midnight">{usd(p.price)}</p>
            <div className="text-[12px] leading-relaxed text-stone">
              <p>≈ {lkr(p.price)} <span className="text-ink/40">(indicative)</span></p>
              <p>{usd(Math.round(p.price / p.carat))} per carat · Taxes calculated at checkout</p>
            </div>
          </div>

          {/* Key specification grid */}
          <dl className="mt-8 grid grid-cols-2 gap-px border border-ink/10 bg-ink/10 sm:grid-cols-4">
            {[
              ['Weight', `${p.carat.toFixed(2)} ct`],
              ['Colour', p.colourName],
              ['Shape', p.shape],
              ['Origin', p.origin],
              ['Clarity', p.clarity.replace(/ \(.+\)/, '')],
              ['Cut', p.cuttingStyle],
              ['Treatment', p.heated ? 'Heated' : 'Unheated'],
              ['Dimensions', `${p.dimensions.l}×${p.dimensions.w} mm`],
            ].map(([k, v]) => (
              <div key={k} className="bg-ivory px-4 py-4">
                <dt className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-stone">{k}</dt>
                <dd className="mt-1.5 font-serif text-[19px] leading-tight text-midnight">{v}</dd>
              </div>
            ))}
          </dl>

          <button onClick={() => setModal('certificate')} className="group mt-4 flex w-full items-center gap-4 border border-gold/40 bg-gold/5 px-5 py-4 text-left transition-colors hover:bg-gold/10">
            <FileBadge2 className="size-7 shrink-0 text-gold-dark" strokeWidth={1.1} />
            <span className="flex-1">
              <span className="block text-[13px] font-medium text-ink">Independently certified · {p.certificate.number}</span>
              <span className="block text-[12px] text-stone">{p.certificate.lab} · {p.certificate.date}</span>
            </span>
            <span className="link-lux text-[10px] text-sapphire">View</span>
          </button>

          {/* Actions */}
          <div className="mt-8 flex items-center gap-4">
            {p.stock > 1 && <QtyStepper qty={qty} max={p.stock} onChange={(n) => setQty(Math.max(1, n))} size="md" />}
            <p className="text-[12px] text-stone">{p.stock > 1 ? `${p.stock} matching stones available` : 'One of a kind: a single stone'}{inCart > 0 && <span className="text-gold-dark"> · {inCart} in your bag</span>}</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button onClick={add} disabled={reserved || inCart >= p.stock} className="btn btn-dark w-full">
              {inCart >= p.stock ? 'In your bag' : 'Add to bag'}
            </button>
            <button onClick={buyNow} disabled={reserved} className="btn btn-gold w-full">Buy now</button>
          </div>
          <div className="mt-3 grid grid-cols-4 border border-ink/10">
            <ActionTile label={wished ? 'Saved' : 'Wishlist'} onClick={() => {
              const added = toggleWish(p.id)
              toast(added ? { title: 'Saved to your wishlist', body: p.name, action: { label: 'View wishlist', to: '/wishlist' } } : { title: 'Removed from wishlist', body: p.name })
            }}>
              <Heart className={cx('size-[18px]', wished && 'fill-gold text-gold')} strokeWidth={1.3} />
            </ActionTile>
            <ActionTile label="Share" onClick={share}><Share2 className="size-[18px]" strokeWidth={1.3} /></ActionTile>
            <ActionTile label="Enquire" onClick={() => setModal('enquire')}><MessageSquareText className="size-[18px]" strokeWidth={1.3} /></ActionTile>
            <ActionTile label="Certificate" onClick={() => setModal('certificate')}><FileBadge2 className="size-[18px]" strokeWidth={1.3} /></ActionTile>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4">
            {[
              [ShieldCheck, 'Natural, guaranteed for life'],
              [Truck, 'Free insured shipping'],
              [RotateCcw, '14-day no-fuss returns'],
              [Award, 'Certificate included'],
            ].map(([I, t]) => {
              const Icon = I as typeof ShieldCheck
              return <li key={t as string} className="flex items-center gap-3 text-[13px] text-ink/80"><Icon className="size-[18px] shrink-0 text-gold" strokeWidth={1.2} />{t as string}</li>
            })}
          </ul>

          <div className="mt-8 flex items-center gap-4 bg-ivory-2 p-5">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-midnight font-serif text-lg italic text-gold-light">AP</div>
            <div className="flex-1 text-[13px] leading-snug">
              <p className="font-medium text-ink">Questions about this stone?</p>
              <p className="text-stone">Anura Perera, our senior gemmologist, can show it to you on live video.</p>
            </div>
            <button onClick={() => setModal('enquire')} className="link-lux shrink-0 text-[10px] text-sapphire">Ask</button>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="border-t border-ink/10 bg-ivory-2 py-20 lg:py-28">
        <div className="container-lux grid gap-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <p className="eyebrow text-gold-dark">About this gemstone</p>
            <h2 className="mt-4 text-5xl text-midnight">The <em className="text-sapphire">details</em></h2>
            <div className="mt-10">
              <Accordion
                items={[
                  {
                    title: 'Product Description',
                    content: <div className="space-y-4 text-[15px] leading-[1.9] text-stone">{p.description.map((d) => <p key={d.slice(0, 20)}>{d}</p>)}</div>,
                  },
                  {
                    title: 'Gemstone Specifications',
                    content: (
                      <dl className="grid border-t border-ink/10 sm:grid-cols-2 sm:gap-x-10">
                        {specs.map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-6 border-b border-ink/10 py-3 text-[14px]">
                            <dt className="text-stone">{k}</dt>
                            <dd className="text-right text-ink">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    ),
                  },
                  {
                    title: 'Certification',
                    content: (
                      <div className="grid items-start gap-6 sm:grid-cols-[1fr_auto]">
                        <div className="space-y-3 text-[15px] leading-[1.85] text-stone">
                          <p>This gemstone has been examined by the <span className="text-ink">{p.certificate.lab}</span>, which confirmed it as natural {p.typeLabel.toLowerCase()} and identified its treatment status as “{p.treatment}”.</p>
                          <p>Report <span className="text-ink">{p.certificate.number}</span>, issued {p.certificate.date}. The original report travels with your stone, and a digital copy is stored in your account.</p>
                        </div>
                        <button onClick={() => setModal('certificate')} className="btn btn-outline-dark">View certificate</button>
                      </div>
                    ),
                  },
                  {
                    title: 'Origin and Heritage',
                    content: (
                      <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
                        <img src={img.terraces} alt="" className="aspect-[4/5] w-full object-cover" loading="lazy" />
                        <div className="space-y-3 text-[15px] leading-[1.85] text-stone">
                          <p>Mined in <span className="text-ink">{p.mine}</span>, this stone comes from the alluvial gem gravels that have made Sri Lanka one of the world's great sources of fine gemstones for more than two millennia.</p>
                          <p>It was recovered by a licensed artisanal mining cooperative, cut and polished by our lapidaries in Beruwala, and has never left the hands of our house since.</p>
                          <Link to="/heritage" className="link-lux text-[10px] text-sapphire">Our heritage <ArrowRight className="size-3.5" /></Link>
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: 'Shipping and Returns',
                    content: (
                      <ul className="space-y-3 text-[15px] leading-[1.8] text-stone">
                        <li><span className="text-ink">Complimentary insured shipping</span> worldwide by armoured courier, typically 3–5 business days.</li>
                        <li><span className="text-ink">Presentation:</span> hand-made lacquered box with certificate folder.</li>
                        <li><span className="text-ink">14-day returns:</span> return the stone in its original condition for a full refund.</li>
                        <li><span className="text-ink">Duties and taxes</span> are calculated at checkout for your destination.</li>
                      </ul>
                    ),
                  },
                ]}
              />
            </div>
          </div>
          <aside className="lg:pt-24">
            <div className="sticky top-28 bg-midnight p-8 text-ivory">
              <div className="aspect-square bg-[radial-gradient(ellipse_at_50%_45%,#24407f,#0a1426_75%)]">
                <GemImage look={p.look} view="face" alt={`${p.name}, face-up`} dark className="size-full p-6" />
              </div>
              <div className="mt-6 flex items-center gap-4">
                <ShapeIcon shape={p.look.cut === 'cabochon' ? 'cabochon' : p.shape} className="size-10 text-gold-light" />
                <div>
                  <p className="font-serif text-2xl">{p.carat.toFixed(2)} ct {p.shape}</p>
                  <p className="text-[12px] text-ivory/60">{p.dimensions.l} × {p.dimensions.w} × {p.dimensions.h} mm</p>
                </div>
              </div>
              <p className="mt-5 border-t border-white/10 pt-5 font-serif text-xl italic leading-snug text-ivory/80">“{p.description[0].split('. ')[0]}.”</p>
            </div>
          </aside>
        </div>
      </section>

      {/* Related */}
      <section className="py-24 lg:py-32">
        <div className="container-lux">
          <SectionIntro eyebrow="You may also admire" title={<>Kindred <em className="text-sapphire">stones</em></>} />
          <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, i) => <Reveal key={r.id} delay={i * 80}><ProductCard product={r} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* Mobile purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-ink/10 bg-ivory/95 px-5 py-3 backdrop-blur-md lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-lg leading-tight text-midnight">{p.name}</p>
          <p className="text-[12px] text-stone">{usd(p.price)} · {p.carat} ct</p>
        </div>
        <button onClick={add} disabled={reserved || inCart >= p.stock} className="btn btn-dark px-6 py-3.5">{inCart >= p.stock ? 'In bag' : 'Add to bag'}</button>
      </div>
      <div className="h-16 lg:hidden" />

      <EnquiryModal open={modal === 'enquire'} onClose={() => setModal(null)} product={p} />
      <CertificateModal open={modal === 'certificate'} onClose={() => setModal(null)} product={p} />
      <ShareModal open={modal === 'share'} onClose={() => setModal(null)} product={p} />
    </>
  )
}

function ActionTile({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5 border-r border-ink/10 py-4 text-ink/75 transition-colors last:border-r-0 hover:bg-ivory-2 hover:text-ink">
      {children}
      <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em]">{label}</span>
    </button>
  )
}

/* ----------------------------------------------------------------- modals */

function EnquiryModal({ open, onClose, product: p }: { open: boolean; onClose: () => void; product: Product }) {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Video viewing', message: '' })
  useEffect(() => { if (open) { setSent(false); setForm((f) => ({ ...f, message: `I would like more information about the ${p.carat} ct ${p.name} (${p.id}).` })) } }, [open, p])
  const valid = form.name.trim() && /^\S+@\S+\.\S+$/.test(form.email)
  return (
    <Modal open={open} onClose={onClose} eyebrow={p.id} title={sent ? 'Thank you' : 'Request more information'}>
      {sent ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto size-12 text-gold" strokeWidth={1} />
          <p className="mt-5 font-serif text-2xl text-midnight">Your enquiry has been received.</p>
          <p className="mt-3 text-sm text-stone">A gemmologist will reply to {form.email} within one business day. (Prototype: nothing was sent.)</p>
          <button onClick={onClose} className="btn btn-dark mt-8">Continue browsing</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (valid) setSent(true) }} className="space-y-6">
          <div className="flex items-center gap-4 bg-ivory-2 p-3">
            <GemImage look={p.look} alt="" className="size-16 shrink-0" />
            <div><p className="font-serif text-xl text-midnight">{p.carat} ct {p.name}</p><p className="text-[12px] text-stone">{usd(p.price)}</p></div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <label><span className="field-label">Full name *</span><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label><span className="field-label">Email *</span><input type="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
            <label><span className="field-label">Phone / WhatsApp</span><input className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label><span className="field-label">I'd like</span>
              <select className="field" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                <option>Video viewing</option><option>More photos & video</option><option>Setting advice</option><option>Price & payment options</option>
              </select>
            </label>
          </div>
          <label className="block"><span className="field-label">Message</span><textarea rows={3} className="field resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
          <button disabled={!valid} className="btn btn-dark w-full">Send enquiry</button>
        </form>
      )}
    </Modal>
  )
}

function CertificateModal({ open, onClose, product: p }: { open: boolean; onClose: () => void; product: Product }) {
  const rows: [string, string][] = [
    ['Identification', `Natural ${p.typeLabel.replace(/s$/, '')}`],
    ['Species', p.type === 'other' ? (p.typeLabel === 'Alexandrite' ? 'Chrysoberyl' : p.typeLabel === 'Spinel' ? 'Spinel' : 'Beryl') : 'Corundum'],
    ['Weight', `${p.carat.toFixed(2)} ct`],
    ['Measurements', `${p.dimensions.l} × ${p.dimensions.w} × ${p.dimensions.h} mm`],
    ['Shape & cut', p.cut],
    ['Colour', p.colourName],
    ['Treatment', p.treatment],
    ['Origin opinion', `${p.origin} (Ceylon)`],
  ]
  return (
    <Modal open={open} onClose={onClose} wide eyebrow="Gemmological report" title="Certificate of authenticity">
      <div className="relative overflow-hidden border border-gold/40 bg-[#fdfbf6] shadow-inner">
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="rotate-[-24deg] font-serif text-[110px] font-semibold tracking-widest text-gold/10">SPECIMEN</span>
        </div>
        <div className="flex items-center justify-between bg-midnight px-6 py-4 text-ivory">
          <div>
            <p className="font-serif text-xl">{p.certificate.lab.replace(' (demo)', '')}</p>
            <p className="text-[9px] uppercase tracking-[0.25em] text-gold-light">Demonstration report · not a real certificate</p>
          </div>
          <Award className="size-8 text-gold-light" strokeWidth={1} />
        </div>
        <div className="relative grid gap-6 p-6 sm:grid-cols-[1fr_200px] sm:p-8">
          <div>
            <div className="flex justify-between border-b border-ink/15 pb-3 text-[12px]">
              <span className="text-stone">Report No. <span className="font-medium text-ink">{p.certificate.number}</span></span>
              <span className="text-stone">Date <span className="font-medium text-ink">{p.certificate.date}</span></span>
            </div>
            <dl className="mt-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-dotted border-ink/15 py-2.5 text-[13px]">
                  <dt className="text-stone">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[11px] leading-relaxed text-stone">Comments: the stone shows natural inclusions consistent with gem gravels of Sri Lanka. This report describes the stone at the time of examination.</p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="aspect-square w-full border border-ink/10 bg-white"><GemImage look={p.look} view="face" alt="" className="size-full p-3" /></div>
            <svg viewBox="0 0 21 21" className="size-20" aria-label="Verification code">
              {Array.from({ length: 21 * 21 }).map((_, i) => {
                const x = i % 21, y = Math.floor(i / 21)
                const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13)
                const on = finder ? (x % 6 === 0 || y % 6 === 0 || (x % 7 > 1 && x % 7 < 5 && y % 7 > 1 && y % 7 < 5) || (x > 13 && (x === 14 || x === 20))) : ((x * 7 + y * 13 + p.id.charCodeAt(8)) % 3 === 0)
                return on ? <rect key={i} x={x} y={y} width="1" height="1" fill="#17181d" /> : null
              })}
            </svg>
            <p className="font-serif text-sm italic text-stone">Chief Gemmologist</p>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button onClick={() => window.print()} className="btn btn-outline-dark">Print</button>
        <button onClick={onClose} className="btn btn-dark">Close</button>
      </div>
    </Modal>
  )
}

function ShareModal({ open, onClose, product: p }: { open: boolean; onClose: () => void; product: Product }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const text = encodeURIComponent(`${p.carat} ct ${p.name} — ${usd(p.price)}`)
  return (
    <Modal open={open} onClose={onClose} eyebrow="Share" title={`${p.carat} ct ${p.name}`}>
      <div className="flex items-center gap-2 border border-ink/15 p-2">
        <input readOnly value={url} className="min-w-0 flex-1 bg-transparent px-2 text-[13px] text-stone focus:outline-none" aria-label="Product link" />
        <button
          onClick={async () => { try { await navigator.clipboard.writeText(url) } catch { /* clipboard unavailable */ } setCopied(true); setTimeout(() => setCopied(false), 2000) }}
          className="btn btn-dark px-5 py-3"
        >
          {copied ? <><Check className="size-4" /> Copied</> : <><Copy className="size-4" /> Copy</>}
        </button>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-3">
        {[
          { n: 'whatsapp' as const, l: 'WhatsApp', href: `https://wa.me/?text=${text}%20${encodeURIComponent(url)}` },
          { n: 'facebook' as const, l: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
          { n: 'pinterest' as const, l: 'Pinterest', href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${text}` },
        ].map((s) => (
          <a key={s.n} href={s.href} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 border border-ink/10 py-4 text-ink/70 hover:border-gold hover:text-ink">
            <SocialIcon name={s.n} className="size-6" /><span className="text-[10px] font-semibold uppercase tracking-[0.16em]">{s.l}</span>
          </a>
        ))}
        <a href={`mailto:?subject=${text}&body=${encodeURIComponent(url)}`} className="flex flex-col items-center gap-2 border border-ink/10 py-4 text-ink/70 hover:border-gold hover:text-ink">
          <Mail className="size-6" strokeWidth={1.3} /><span className="text-[10px] font-semibold uppercase tracking-[0.16em]">Email</span>
        </a>
      </div>
    </Modal>
  )
}
