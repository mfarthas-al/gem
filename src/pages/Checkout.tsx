import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, CheckCircle2, ShieldCheck, Trash2, CreditCard, Landmark } from 'lucide-react'
import { useCartItems, useShop } from '../store/shop'
import { GemImage } from '../components/product/ProductCard'
import { QtyStepper } from '../components/layout/Overlays'
import { Ornament } from '../components/ui/primitives'
import { cx, usd } from '../lib/format'

export default function CheckoutPage() {
  const { items, subtotal } = useCartItems()
  const setQty = useShop((s) => s.setQty)
  const remove = useShop((s) => s.removeFromCart)
  const clear = useShop((s) => s.clearCart)
  const [step, setStep] = useState<'details' | 'done'>('details')
  const [pay, setPay] = useState<'card' | 'transfer'>('card')
  const [order, setOrder] = useState<{ no: string; total: number } | null>(null)
  const [form, setForm] = useState({ email: '', first: '', last: '', address: '', city: '', country: 'United Kingdom', phone: '' })
  const insurance = 0
  const total = subtotal + insurance

  if (step === 'done' && order) {
    return (
      <section className="container-lux py-24 text-center">
        <CheckCircle2 className="mx-auto size-14 text-gold" strokeWidth={0.9} />
        <Ornament className="mt-8 justify-center" />
        <h1 className="mt-6 text-5xl text-midnight sm:text-6xl">Thank you, <em className="text-sapphire">{form.first || 'collector'}</em></h1>
        <p className="mx-auto mt-5 max-w-lg text-[15px] text-stone">Order <span className="text-ink">{order.no}</span> ({usd(order.total)}) is confirmed. Your gemmologist will be in touch within one business day to arrange insured delivery.</p>
        <p className="mt-3 text-[12px] text-stone/80">This is a prototype checkout: no payment was taken and no order was placed.</p>
        <Link to="/gemstones" className="btn btn-dark mt-10">Continue exploring</Link>
      </section>
    )
  }

  if (!items.length) {
    return (
      <section className="container-lux py-24 text-center">
        <h1 className="text-5xl text-midnight">Your bag is empty</h1>
        <p className="mt-4 text-stone">Discover a stone to call your own.</p>
        <Link to="/gemstones" className="btn btn-dark mt-8">Explore gemstones</Link>
      </section>
    )
  }

  const valid = /^\S+@\S+\.\S+$/.test(form.email) && form.first && form.last && form.address && form.city
  const field = (k: keyof typeof form, label: string, type = 'text', span = false) => (
    <label className={span ? 'sm:col-span-2' : ''}>
      <span className="field-label">{label}</span>
      <input type={type} className="field" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
    </label>
  )

  return (
    <section className="container-lux py-12 lg:py-16">
      <div className="flex items-center justify-between border-b border-ink/10 pb-6">
        <h1 className="text-5xl text-midnight">Secure <em className="text-sapphire">checkout</em></h1>
        <p className="hidden items-center gap-2 text-[12px] text-stone sm:flex"><Lock className="size-4 text-gold" strokeWidth={1.4} /> Encrypted · Prototype only</p>
      </div>
      <div className="mt-10 grid gap-14 lg:grid-cols-[1.3fr_1fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!valid) return
            setOrder({ no: `SRD-${Math.floor(100000 + Math.random() * 900000)}`, total })
            clear()
            setStep('done')
          }}
          className="space-y-12"
        >
          <fieldset>
            <legend className="flex items-center gap-4"><span className="font-serif text-sm italic text-gold">01</span><span className="font-serif text-3xl text-midnight">Contact</span></legend>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">{field('email', 'Email *', 'email', true)}{field('phone', 'Phone (for courier)', 'tel', true)}</div>
          </fieldset>
          <fieldset>
            <legend className="flex items-center gap-4"><span className="font-serif text-sm italic text-gold">02</span><span className="font-serif text-3xl text-midnight">Insured delivery</span></legend>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {field('first', 'First name *')}{field('last', 'Last name *')}
              {field('address', 'Address *', 'text', true)}
              {field('city', 'City *')}
              <label><span className="field-label">Country</span>
                <select className="field" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
                  {['United Kingdom', 'United States', 'Sri Lanka', 'United Arab Emirates', 'Singapore', 'Australia', 'Germany', 'Japan'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend className="flex items-center gap-4"><span className="font-serif text-sm italic text-gold">03</span><span className="font-serif text-3xl text-midnight">Payment</span></legend>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {([['card', 'Card (demo)', CreditCard], ['transfer', 'Bank transfer', Landmark]] as const).map(([id, l, I]) => (
                <button type="button" key={id} onClick={() => setPay(id)} aria-pressed={pay === id}
                  className={cx('flex items-center gap-3 border px-5 py-4 text-left text-[14px] transition-colors', pay === id ? 'border-midnight bg-midnight text-ivory' : 'border-ink/15 hover:border-ink/40')}>
                  <I className="size-5" strokeWidth={1.3} />{l}
                </button>
              ))}
            </div>
            <p className="mt-4 bg-ivory-2 p-4 text-[13px] leading-relaxed text-stone">
              {pay === 'card'
                ? 'In the live site, card details would be entered on the payment provider’s secure page. This prototype collects no payment information.'
                : 'Bank transfer details are sent with your order confirmation. Your stone is reserved for five business days.'}
            </p>
          </fieldset>
          <button disabled={!valid} className="btn btn-dark w-full py-5"><Lock className="size-4" /> Place order · {usd(total)}</button>
          {!valid && <p className="-mt-8 text-center text-[12px] text-stone">Complete the required fields to place your order.</p>}
        </form>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="bg-ivory-2 p-6 sm:p-8">
            <p className="eyebrow text-gold-dark">Order summary</p>
            <ul className="mt-4 divide-y divide-ink/10">
              {items.map(({ product: p, qty }) => (
                <li key={p.id} className="flex gap-4 py-4">
                  <GemImage look={p.look} alt={p.name} className="size-20 shrink-0 bg-ivory" />
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="font-serif text-xl leading-tight text-midnight">{p.name}</p>
                      <button onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`} className="text-ink/40 hover:text-ink"><Trash2 className="size-4" strokeWidth={1.3} /></button>
                    </div>
                    <p className="text-[12px] text-stone">{p.carat.toFixed(2)} ct · {p.id}</p>
                    <div className="mt-auto flex items-end justify-between pt-2">
                      <QtyStepper qty={qty} max={p.stock} onChange={(n) => setQty(p.id, n)} />
                      <p className="font-serif text-lg">{usd(p.price * qty)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-ink/10 pt-5 text-[14px]">
              <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{usd(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-stone">Insured shipping</dt><dd>Complimentary</dd></div>
              <div className="flex justify-between"><dt className="text-stone">Duties & taxes</dt><dd>Calculated on confirmation</dd></div>
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-4"><dt className="eyebrow">Total</dt><dd className="font-serif text-3xl text-midnight">{usd(total)}</dd></div>
            </dl>
            <p className="mt-5 flex items-center gap-2 text-[12px] text-stone"><ShieldCheck className="size-4 text-gold" strokeWidth={1.4} /> Lifetime authenticity guarantee</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
