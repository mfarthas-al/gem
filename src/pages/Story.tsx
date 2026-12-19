import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Phone, Mail, Clock, Video, CheckCircle2 } from 'lucide-react'
import { Reveal, SectionIntro, Ornament, Eyebrow, SocialIcon } from '../components/ui/primitives'
import { img } from '../data/images'
import { useUI } from '../store/shop'

function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: React.ReactNode; text: string; image: string }) {
  return (
    <section className="relative isolate -mt-[120px] flex min-h-[560px] items-end overflow-hidden bg-midnight pb-20 pt-[200px] text-ivory lg:min-h-[640px]">
      <img src={image} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-60" style={{ animation: 'kenburns 14s var(--ease-lux) both' }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight via-midnight/50 to-midnight/30" />
      <div className="container-lux">
        <p className="rise eyebrow flex items-center gap-4 text-gold-light"><span className="h-px w-10 bg-gold-light/60" />{eyebrow}</p>
        <h1 className="rise mt-6 max-w-4xl text-6xl sm:text-7xl lg:text-[88px]" style={{ animationDelay: '150ms' }}>{title}</h1>
        <p className="rise mt-6 max-w-xl text-[16px] leading-[1.85] text-ivory/75" style={{ animationDelay: '300ms' }}>{text}</p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ about */
export function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" image={img.workbench} title={<>A house built on <em className="text-gold-light">trust</em></>}
        text="Serendib is a family gem house in Colombo. For three generations we have sourced, cut and sold natural Ceylon gemstones to collectors and jewellers around the world." />
      <section className="py-24 lg:py-32">
        <div className="container-lux grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionIntro align="left" eyebrow="Our philosophy" title={<>Fewer stones, <em className="text-sapphire">chosen well</em></>} />
            <Reveal delay={160}>
              <p className="mt-6 text-[15px] leading-[1.9] text-stone">We do not trade in volume. Each year our buyers examine thousands of rough and cut stones from Ratnapura, Elahera and Okkampitiya. Only a small fraction become Serendib gemstones: those with exceptional colour, life and integrity.</p>
              <p className="mt-5 text-[15px] leading-[1.9] text-stone">Every treatment is disclosed. Every stone is independently certified. Every client has a dedicated gemmologist from first question to final setting.</p>
            </Reveal>
          </div>
          <Reveal className="frame-offset isolate">
            <img src={img.jeweller} alt="A jeweller at work" className="aspect-[4/5] w-full object-cover" loading="lazy" />
          </Reveal>
        </div>
      </section>
      <section className="bg-midnight py-24 text-ivory lg:py-32">
        <div className="container-lux grid gap-px bg-white/10 md:grid-cols-3">
          {[
            ['Gemmologists', 'Our team holds FGA and GIA GG qualifications, with decades of experience in coloured stones.'],
            ['Lapidaries', 'Forty artisan cutters in Beruwala, many from families who have cut gems for generations.'],
            ['Client care', 'Private salon viewings in Colombo, and live video consultations in your time zone.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 100} className="bg-midnight p-10">
              <span className="font-serif text-sm italic text-gold-light">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-6 text-4xl">{t}</h3>
              <p className="mt-4 text-[14px] leading-relaxed text-ivory/60">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <CTA />
    </>
  )
}

/* --------------------------------------------------------------- heritage */
const timeline = [
  { year: '543 BC', title: 'Island of gems', text: 'Ancient chronicles describe Sinhala kings trading gems with merchants from across the Indian Ocean.' },
  { year: '1292', title: 'Marco Polo', text: 'The Venetian writes that the island produces “sapphires, topazes, amethysts and other precious stones” in abundance.' },
  { year: '1800s', title: 'Ceylon sapphire', text: 'Ceylon blue becomes the benchmark for fine sapphire in the courts and jewel houses of Europe.' },
  { year: '1962', title: 'Serendib founded', text: 'Our founder opens a gem office in Ratnapura, buying rough directly from the illam pits.' },
  { year: '1995', title: 'Cutting atelier', text: 'We open our lapidary workshop in Beruwala, keeping every stage of the craft in Sri Lankan hands.' },
  { year: 'Today', title: 'A global vault', text: 'Our gemstones now reach collectors in more than forty countries, each examinable in 3D before purchase.' },
]

export function HeritagePage() {
  return (
    <>
      <PageHero eyebrow="Our heritage" image={img.mistRidge} title={<>From <em className="text-gold-light">Ratnapura</em> to the world</>}
        text="Sri Lanka has been known as Ratna-dweepa, “the island of gems”, for more than two thousand years. Our story is a small chapter in that long history." />
      <section className="py-24 lg:py-32">
        <div className="container-lux grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionIntro align="left" eyebrow="A timeline" title={<>Two millennia <em className="text-sapphire">of light</em></>}
              text="Gem mining in Sri Lanka is still largely artisanal. Pits called illams are dug by hand, and the gem-bearing gravel is washed in woven baskets, much as it was in antiquity." />
            <Reveal delay={200}><img src={img.terraces} alt="" className="mt-10 aspect-[16/10] w-full object-cover" loading="lazy" /></Reveal>
          </div>
          <ol className="relative border-l border-gold/40 pl-10">
            {timeline.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 60} className="relative pb-14 last:pb-0">
                <span className="absolute -left-[61px] grid size-10 place-items-center rounded-full border border-gold bg-ivory font-serif text-sm italic text-gold-dark">{String(i + 1).padStart(2, '0')}</span>
                <div className={i === timeline.length - 1 ? 'bg-midnight p-8 text-ivory' : 'border border-ink/10 bg-ivory-2 p-8'}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className={i === timeline.length - 1 ? 'eyebrow text-gold-light' : 'eyebrow text-gold-dark'}>{t.year}</p>
                  </div>
                  <h3 className={`mt-3 text-4xl ${i === timeline.length - 1 ? 'text-ivory' : 'text-midnight'}`}>{t.title}</h3>
                  <p className={`mt-3 text-[14.5px] leading-relaxed ${i === timeline.length - 1 ? 'text-ivory/70' : 'text-stone'}`}>{t.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <section className="grid md:grid-cols-3">
        {[img.roughSapphire, img.lapidary, img.yellowOnSoil].map((s, i) => (
          <div key={s} className="group relative aspect-square overflow-hidden bg-midnight">
            <img src={s} alt="" loading="lazy" className="size-full object-cover opacity-90 transition-transform duration-[1600ms] ease-lux group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 to-transparent" />
            <p className="absolute bottom-6 left-6 font-serif text-3xl italic text-ivory">{['The rough', 'The cut', 'The reveal'][i]}</p>
          </div>
        ))}
      </section>
      <CTA />
    </>
  )
}

/* ---------------------------------------------------------------- contact */
export function ContactPage() {
  const [sent, setSent] = useState(false)
  const toast = useUI((s) => s.toast)
  const [f, setF] = useState({ name: '', email: '', type: 'Private viewing in Colombo', message: '' })
  return (
    <section className="py-16 lg:py-24">
      <div className="container-lux grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
        <div>
          <SectionIntro align="left" eyebrow="Contact" title={<>Speak with a <em className="text-sapphire">gemmologist</em></>}
            text="Whether you are searching for a particular stone, or would like to see one in person or on video, we are here to help." />
          <Reveal delay={200}>
            <ul className="mt-10 space-y-5 text-[15px] text-ink/80">
              <li className="flex gap-4"><MapPin className="mt-0.5 size-5 text-gold" strokeWidth={1.2} />No. 27, Galle Face Terrace, Colombo 03, Sri Lanka</li>
              <li className="flex gap-4"><Phone className="mt-0.5 size-5 text-gold" strokeWidth={1.2} />+94 11 234 5678</li>
              <li className="flex gap-4"><Mail className="mt-0.5 size-5 text-gold" strokeWidth={1.2} />clientcare@serendib.example</li>
              <li className="flex gap-4"><Clock className="mt-0.5 size-5 text-gold" strokeWidth={1.2} />Monday – Saturday, 10:00 – 18:00</li>
              <li className="flex gap-4"><Video className="mt-0.5 size-5 text-gold" strokeWidth={1.2} />Live video viewings in your time zone</li>
            </ul>
            <div className="mt-8 flex gap-3">
              {(['whatsapp', 'instagram', 'facebook'] as const).map((s) => (
                <a key={s} href="#" onClick={(e) => e.preventDefault()} aria-label={s} className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink/70 hover:border-gold hover:text-gold-dark"><SocialIcon name={s} className="size-5" /></a>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal className="bg-ivory-2 p-8 sm:p-12">
          {sent ? (
            <div className="py-16 text-center">
              <CheckCircle2 className="mx-auto size-12 text-gold" strokeWidth={1} />
              <p className="mt-6 font-serif text-4xl text-midnight">Thank you, {f.name.split(' ')[0]}</p>
              <p className="mt-3 text-stone">We will reply within one business day. (Prototype: nothing was sent.)</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email)) { toast({ title: 'Please add your name and a valid email' }); return }
                setSent(true)
              }}
              className="space-y-7"
            >
              <p className="font-serif text-3xl text-midnight">Book a consultation</p>
              <div className="grid gap-7 sm:grid-cols-2">
                <label><span className="field-label">Name *</span><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
                <label><span className="field-label">Email *</span><input type="email" className="field" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              </div>
              <label className="block"><span className="field-label">I would like</span>
                <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
                  <option>Private viewing in Colombo</option><option>Live video consultation</option><option>Bespoke sourcing</option><option>Jewellery design</option>
                </select>
              </label>
              <label className="block"><span className="field-label">Message</span><textarea rows={4} className="field resize-none" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Tell us about the stone you are looking for…" /></label>
              <button className="btn btn-dark w-full">Send request <ArrowRight className="size-4" /></button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="bg-ivory-2 py-24 text-center">
      <div className="container-lux">
        <Ornament className="justify-center" />
        <Eyebrow className="mt-6">The collection</Eyebrow>
        <h2 className="mx-auto mt-5 max-w-2xl text-5xl text-midnight sm:text-6xl">Find the stone that <em className="text-sapphire">finds you</em></h2>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/gemstones" className="btn btn-dark">Explore gemstones</Link>
          <Link to="/contact" className="btn btn-outline-dark">Book a viewing</Link>
        </div>
      </div>
    </section>
  )
}

export function NotFound() {
  return (
    <section className="container-lux py-32 text-center">
      <Ornament className="justify-center" />
      <h1 className="mt-6 text-6xl text-midnight">This stone has <em className="text-sapphire">slipped away</em></h1>
      <p className="mt-4 text-stone">The page you are looking for may have moved, or the gemstone has found its owner.</p>
      <Link to="/gemstones" className="btn btn-dark mt-10">Return to the vault</Link>
    </section>
  )
}
export default NotFound
