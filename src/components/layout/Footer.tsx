import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Mail, MapPin, Phone, Clock } from 'lucide-react'
import { Logo, Ornament, SocialIcon } from '../ui/primitives'
import { collections } from '../../data/collections'
import { useUI } from '../../store/shop'

export function Footer() {
  const [email, setEmail] = useState('')
  const toast = useUI((s) => s.toast)
  return (
    <footer className="relative overflow-hidden border-t border-gold-light/15 bg-midnight text-ivory">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-sapphire/20 blur-[120px]" />
      {/* Newsletter band */}
      <div className="border-b border-white/10">
        <div className="container-lux grid items-center gap-8 py-14 lg:grid-cols-[1.2fr_1fr] lg:py-16">
          <div>
            <p className="eyebrow text-gold-light">The Serendib Letter</p>
            <h3 className="mt-3 text-4xl sm:text-[44px]">First sight of <em className="text-gold-light">new arrivals</em>, before they reach the vault.</h3>
          </div>
          <form
            className="flex border-b border-ivory/30 focus-within:border-gold-light"
            onSubmit={(e) => {
              e.preventDefault()
              if (!/^\S+@\S+\.\S+$/.test(email)) { toast({ title: 'Please enter a valid email address' }); return }
              setEmail('')
              toast({ title: 'Thank you for subscribing', body: 'Your first letter arrives soon.' })
            }}
          >
            <label htmlFor="newsletter" className="sr-only">Email address</label>
            <input id="newsletter" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address"
              className="w-full bg-transparent py-4 text-[15px] text-ivory placeholder:text-ivory/40 focus:outline-none" />
            <button className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light hover:text-ivory">
              Subscribe <ArrowRight className="size-4" strokeWidth={1.4} />
            </button>
          </form>
        </div>
      </div>

      <div className="container-lux grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:py-20">
        <div>
          <Link to="/" aria-label="Serendib home" className="inline-block"><Logo light /></Link>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/60">
            A Colombo gem house sourcing, cutting and certifying natural Ceylon sapphires and precious stones since 1962.
          </p>
          <div className="mt-6 flex gap-3">
            {(['instagram', 'facebook', 'pinterest', 'youtube', 'whatsapp'] as const).map((s) => (
              <a key={s} href="#" onClick={(e) => e.preventDefault()} aria-label={s}
                className="grid size-10 place-items-center rounded-full border border-white/15 text-ivory/70 transition-colors hover:border-gold-light hover:text-gold-light">
                <SocialIcon name={s} className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>
        <FooterCol title="Gemstones">
          {collections.map((c) => <FooterLink key={c.type} to={`/gemstones?type=${c.type}`}>{c.name}</FooterLink>)}
        </FooterCol>
        <FooterCol title="The House">
          <FooterLink to="/about">About Us</FooterLink>
          <FooterLink to="/heritage">Our Heritage</FooterLink>
          <FooterLink to="/collections">Collections</FooterLink>
          <FooterLink to="/contact">Private Viewings</FooterLink>
          <FooterLink to="/wishlist">Wishlist</FooterLink>
        </FooterCol>
        <FooterCol title="Client Care">
          <li className="flex gap-3 text-sm text-ivory/70"><MapPin className="mt-0.5 size-4 shrink-0 text-gold-light" strokeWidth={1.3} />No. 27, Galle Face Terrace, Colombo 03, Sri Lanka</li>
          <li className="flex gap-3 text-sm text-ivory/70"><Phone className="mt-0.5 size-4 shrink-0 text-gold-light" strokeWidth={1.3} />+94 11 234 5678</li>
          <li className="flex gap-3 text-sm text-ivory/70"><Mail className="mt-0.5 size-4 shrink-0 text-gold-light" strokeWidth={1.3} />clientcare@serendib.example</li>
          <li className="flex gap-3 text-sm text-ivory/70"><Clock className="mt-0.5 size-4 shrink-0 text-gold-light" strokeWidth={1.3} />Mon–Sat · 10:00–18:00 (GMT+5:30)</li>
        </FooterCol>
      </div>

      <div className="border-t border-white/10">
        <div className="container-lux flex flex-col items-center justify-between gap-4 py-6 text-[11px] text-ivory/45 sm:flex-row">
          <p>© {new Date().getFullYear()} Serendib Gem House. Design prototype — sample data only.</p>
          <Ornament light className="hidden sm:flex" />
          <div className="flex gap-6">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-ivory">Shipping & Returns</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-ivory">Privacy</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-ivory">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow text-gold-light">{title}</p>
      <ul className="mt-6 space-y-3">{children}</ul>
    </div>
  )
}
function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return <li><Link to={to} className="text-sm text-ivory/70 transition-colors hover:text-gold-light">{children}</Link></li>
}
