import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ShieldCheck, Gem as GemIcon, Award, Landmark, Leaf, Truck, RotateCcw, BadgeCheck, ChevronDown,
} from 'lucide-react'
import { Reveal, SectionIntro, Ornament, Eyebrow } from '../../components/ui/primitives'
import { GemImage, ProductCard } from '../../components/product/ProductCard'
import { collections } from '../../data/collections'
import { featuredProducts, products } from '../../data/products'
import { img } from '../../data/images'
import { cx } from '../../lib/format'
import { WebGLBoundary, useWebGL } from '../../lib/webgl'
import { GemIllustration } from '../../components/product/GemIllustration'

const HeroGem = lazy(() => import('../../three/HeroGem'))

function HeroStone() {
  const gl = useWebGL((s) => s.ok)
  const still = <div className="grid size-full place-items-center"><GemIllustration look={heroStone.look} className="float-slow size-[46%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]" /></div>
  if (!gl) return still
  return <WebGLBoundary fallback={still}><Suspense fallback={null}><HeroGem look={heroStone.look} /></Suspense></WebGLBoundary>
}
const heroStone = products[0]

/* ------------------------------------------------------------------ hero */
function Hero() {
  return (
    <section className="relative isolate flex min-h-[max(100svh,760px)] flex-col overflow-hidden bg-midnight text-ivory">
      <div className="absolute inset-0 -z-10">
        <img src={img.heroMist} alt="" className="size-full object-cover" style={{ animation: 'kenburns 14s var(--ease-lux) both' }} />
        <div className="absolute inset-0 bg-midnight/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/75 to-midnight/10" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-midnight to-transparent" />
      </div>

      <div className="container-lux grid flex-1 items-center gap-6 pb-10 pt-36 lg:grid-cols-[1.05fr_1fr] lg:pt-32">
        <div className="relative z-10 order-2 lg:order-1">
          <p className="rise eyebrow flex items-center gap-4 text-gold-light" style={{ animationDelay: '200ms' }}>
            <span className="h-px w-10 bg-gold-light/60" /> Mined & cut in Sri Lanka
          </p>
          <h1 className="rise mt-7 text-[52px] leading-[0.98] sm:text-7xl lg:text-[86px] xl:text-[96px]" style={{ animationDelay: '350ms' }}>
            The island where <em className="font-normal text-gold-light">sapphires</em> are born
          </h1>
          <p className="rise mt-8 max-w-lg text-[16px] leading-[1.85] text-ivory/75" style={{ animationDelay: '550ms' }}>
            For more than two thousand years the gem gravels of Ratnapura have yielded the world's most luminous sapphires.
            We bring them to you directly: natural, independently certified, and cut by Sri Lankan hands.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-4" style={{ animationDelay: '750ms' }}>
            <Link to="/gemstones" className="btn btn-gold">Explore the collection <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
            <Link to="/heritage" className="btn btn-outline-light">Discover our heritage</Link>
          </div>
        </div>

        {/* Live 3D stone */}
        <div className="relative order-1 mx-auto aspect-square w-[min(84vw,420px)] lg:order-2 lg:w-full lg:max-w-[600px]">
          <div className="fade-in absolute inset-[6%] rounded-full border border-gold-light/20" style={{ animationDelay: '300ms' }} />
          <div className="fade-in absolute inset-[14%] rounded-full border border-gold-light/10" style={{ animationDelay: '500ms' }} />
          <div className="absolute inset-[22%] rounded-full bg-sapphire-bright/25 blur-[70px]" />
          <div className="fade-in absolute inset-0" style={{ animationDelay: '400ms' }}>
            <HeroStone />
          </div>
          <Link
            to={`/gemstones/${heroStone.slug}`}
            className="fade-in group absolute bottom-[4%] left-1/2 hidden -translate-x-1/2 items-center gap-3 whitespace-nowrap text-center sm:flex"
            style={{ animationDelay: '1200ms' }}
          >
            <span className="h-px w-8 bg-gold-light/50" />
            <span className="font-serif text-lg italic text-ivory/85 group-hover:text-gold-light">{heroStone.name} · {heroStone.carat} ct</span>
            <span className="h-px w-8 bg-gold-light/50" />
          </Link>
        </div>
      </div>

      {/* Hero footer */}
      <div className="relative border-t border-white/10">
        <div className="container-lux grid grid-cols-3 divide-x divide-white/10 py-5 text-center sm:py-6">
          {[
            ['2,500', 'years of gem trade'],
            ['100%', 'natural & certified'],
            ['3', 'generations of cutters'],
          ].map(([n, l]) => (
            <div key={l} className="px-2">
              <p className="font-serif text-3xl text-gold-light sm:text-4xl">{n}</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/60 sm:text-[10px]">{l}</p>
            </div>
          ))}
        </div>
        <a href="#collections" aria-label="Scroll to collections" className="absolute -top-14 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ivory/50 hover:text-ivory lg:flex">
          <span className="text-[9px] font-semibold uppercase tracking-[0.3em]">Scroll</span>
          <ChevronDown className="size-4 animate-bounce" strokeWidth={1.3} />
        </a>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- trust strip */
function TrustStrip() {
  const items = [
    { icon: BadgeCheck, t: 'Certified natural', d: 'Independent laboratory report' },
    { icon: Leaf, t: 'Traceable sourcing', d: 'Mine-to-market provenance' },
    { icon: Truck, t: 'Insured shipping', d: 'Complimentary, worldwide' },
    { icon: RotateCcw, t: '14-day returns', d: 'No questions asked' },
  ]
  return (
    <section className="border-b border-ink/10 bg-ivory">
      <div className="container-lux grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4">
        {items.map(({ icon: I, t, d }) => (
          <div key={t} className="flex items-center gap-4 lg:justify-center">
            <I className="size-6 shrink-0 text-gold" strokeWidth={1.1} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">{t}</p>
              <p className="text-[12px] text-stone">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ----------------------------------------------------- collections rail */
function CollectionCard({ c, i, hidden }: { c: (typeof collections)[number]; i: number; hidden?: boolean }) {
  return (
    <Link
      to={`/gemstones?type=${c.type}`}
      tabIndex={hidden ? -1 : undefined}
      className="group block w-[68vw] max-w-[290px] shrink-0 sm:w-[290px]"
    >
      <div className="arch relative aspect-[3/4.2] overflow-hidden bg-[radial-gradient(ellipse_at_50%_38%,#203a75_0%,#12234a_45%,#0a1426_100%)] shadow-[0_24px_50px_-28px_rgba(10,20,38,0.55)] transition-transform duration-700 ease-lux group-hover:-translate-y-1.5">
        <div className="arch absolute inset-3 border border-gold-light/25 transition-colors duration-700 group-hover:border-gold-light/60" />
        <span className="absolute left-1/2 top-[13%] -translate-x-1/2 font-serif text-sm italic text-gold-light/80">{String(i + 1).padStart(2, '0')}</span>
        <GemImage look={c.look} alt={hidden ? '' : c.name} dark className="absolute inset-x-[10%] top-[16%] aspect-square transition-transform duration-[1400ms] ease-lux group-hover:-translate-y-2 group-hover:scale-110" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-center">
          <h3 className="text-[30px] text-ivory">{c.name}</h3>
          <p className="mx-auto mt-2 max-w-[220px] text-[12.5px] leading-relaxed text-ivory/60">{c.blurb}</p>
          <span className="link-lux mt-5 text-[10px] text-gold-light">Explore <ArrowRight className="size-3.5" strokeWidth={1.5} /></span>
        </div>
      </div>
    </Link>
  )
}

/** "Seven colours of Ceylon": a slow, endlessly running row of collection cards (pauses on hover). */
function CollectionsRail() {
  return (
    <section id="collections" className="scroll-mt-24 overflow-hidden bg-ivory py-24 lg:py-36">
      <div className="container-lux">
        <SectionIntro
          eyebrow="The Collections"
          title={<>Seven colours of <em className="text-sapphire">Ceylon</em></>}
          text="Sri Lanka yields corundum in almost every colour of the spectrum. Explore our signature collections, each hand-selected in Ratnapura."
        />
      </div>

      <Reveal className="container-lux mt-14 lg:mt-20">
        <div className="marquee marquee-fade py-6">
          <div className="marquee-track" style={{ ['--marquee-duration' as string]: '70s' }}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-5 pr-5 lg:gap-7 lg:pr-7" aria-hidden={copy === 1 || undefined}>
                {collections.map((c, i) => <CollectionCard key={c.type} c={c} i={i} hidden={copy === 1} />)}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-12 flex flex-col items-center text-center lg:mt-16">
        <div className="flex items-center gap-5">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60 sm:w-28" />
          <span className="font-serif text-lg tracking-[0.28em] text-midnight">SERENDIB</span>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60 sm:w-28" />
        </div>
        <span className="eyebrow mt-2 text-[10px] text-gold-dark">Heritage · Craftsmanship · Excellence</span>
        <Link to="/collections" className="link-lux mt-8 text-sapphire">View all collections <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------- featured grid */
function Featured() {
  return (
    <section className="bg-ivory-2 py-24 lg:py-36">
      <div className="container-lux">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionIntro
            align="left"
            eyebrow="Featured gemstones"
            title={<>Selected from <em className="text-sapphire">the vault</em></>}
            text="Every stone below is in our Colombo vault today. Examine each one in 3D, from every angle, before you decide."
          />
          <Reveal><Link to="/gemstones" className="link-lux text-sapphire">View all gemstones <ArrowRight className="size-4" strokeWidth={1.5} /></Link></Reveal>
        </div>
        <div className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.slice(0, 8).map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 90}><ProductCard product={p} /></Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ heritage */
function Heritage() {
  const steps = [
    { n: '01', label: 'Rough', t: 'The Source', d: 'Hand-dug from illam gem gravels in Ratnapura, Elahera and Okkampitiya, as it has been for centuries.', image: img.roughSapphire, cta: 'Our heritage', to: '/heritage' },
    { n: '02', label: 'Preform', t: 'The Cut', d: 'Our master lapidaries in Beruwala study each crystal for days before the first facet is placed.', image: img.lapidary, cta: 'Meet our cutters', to: '/about' },
    { n: '03', label: 'Polish', t: 'The Selection', d: 'Fewer than one in twenty stones meets our standard for colour, clarity and brilliance.', look: products[7].look, cta: 'Shop the selection', to: '/gemstones?type=blue-sapphire' },
  ]
  return (
    <section className="relative overflow-hidden bg-ivory py-24 lg:py-36">
      <div className="container-lux grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
        <Reveal className="relative">
          <div className="frame-offset relative isolate">
            <img src={img.teaHills} alt="Terraced hills of Sri Lanka's gem country" className="aspect-[4/5] w-full object-cover" loading="lazy" />
          </div>
          <div className="absolute -bottom-10 -right-4 w-[46%] border-[6px] border-ivory shadow-xl sm:-right-10">
            <img src={img.teaPicker} alt="Hill-country worker among the plantations" className="aspect-square w-full object-cover" loading="lazy" />
          </div>
          <div className="absolute left-5 top-5 bg-midnight/80 px-4 py-3 text-ivory backdrop-blur-sm">
            <p className="font-serif text-3xl leading-none text-gold-light">6°41′N</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/70">Ratnapura · Sabaragamuwa</p>
          </div>
        </Reveal>
        <div>
          <SectionIntro
            align="left"
            eyebrow="Sri Lankan heritage"
            title={<>Ratnapura, the <em className="text-sapphire">city of gems</em></>}
          />
          <Reveal delay={160}>
            <p className="mt-6 text-[15px] leading-[1.9] text-stone">
              Marco Polo wrote of the island's sapphires in the thirteenth century. Long before him, Ceylon stones adorned the courts of
              Persia, Rome and China. The name <em className="font-serif text-lg text-ink">Ratnapura</em> means simply “city of gems”, and the
              river valleys around it remain one of the richest gem-bearing regions on earth.
            </p>
            <p className="mt-5 text-[15px] leading-[1.9] text-stone">
              We are a family of miners, cutters and gemmologists. Every stone we offer can be traced to the region it came from and the
              hands that shaped it.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <dl className="mt-10 grid grid-cols-3 border-y border-ink/10 py-6">
              {[['75+', 'gem varieties found on the island'], ['1962', 'year our house was founded'], ['40', 'artisan cutters in Beruwala']].map(([n, l]) => (
                <div key={l} className="pr-4">
                  <dt className="font-serif text-4xl text-midnight">{n}</dt>
                  <dd className="mt-1 text-[11.5px] leading-snug text-stone">{l}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={300}>
            <Link to="/heritage" className="btn btn-outline-dark mt-10">Read our story <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
          </Reveal>
        </div>
      </div>

      {/* River gravel to radiance */}
      <div className="container-lux mt-32 lg:mt-44">
        <SectionIntro eyebrow="The journey" title={<>From river gravel <em className="text-sapphire">to radiance</em></>} />
        <div className="mt-20 grid gap-20 md:grid-cols-3 md:gap-10 lg:mt-24 lg:gap-16">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 120} className="flex flex-col items-center text-center">
              <Link to={s.to} className="group relative block w-full max-w-[310px]" aria-label={`${s.t}: ${s.cta}`}>
                {/* Outer gold frame that opens out on hover */}
                <div className="arch pointer-events-none absolute -inset-3 border border-gold/45 transition-all duration-700 ease-lux group-hover:-inset-[18px] group-hover:border-gold/80" />
                <span className="absolute -top-[22px] left-1/2 z-10 -translate-x-1/2 bg-ivory px-2 text-gold transition-transform duration-700 ease-lux group-hover:-translate-y-1.5" aria-hidden>
                  <svg viewBox="0 0 12 12" className="size-3 fill-current"><path d="M6 0 7.2 4.8 12 6 7.2 7.2 6 12 4.8 7.2 0 6 4.8 4.8z" /></svg>
                </span>

                {/* The arch itself: white ring, inner gold hairline, light sweep */}
                <div className="arch relative aspect-[4/5] overflow-hidden border-[6px] border-white bg-midnight shadow-[0_30px_60px_-28px_rgba(10,20,38,0.55),0_0_0_1px_rgba(179,146,87,0.25)] transition-all duration-700 ease-lux group-hover:-translate-y-2 group-hover:shadow-[0_44px_80px_-30px_rgba(10,20,38,0.7),0_0_0_1px_rgba(179,146,87,0.5)]">
                  {s.image ? (
                    <img src={s.image} alt="" className="size-full object-cover transition-transform duration-[1600ms] ease-lux group-hover:scale-110" loading="lazy" />
                  ) : (
                    <div className="grid size-full place-items-center bg-[radial-gradient(ellipse_at_50%_42%,#2a4a92_0%,#12234a_45%,#0a1426_80%)]">
                      <div className="absolute inset-[18%] rounded-full bg-sapphire-bright/20 blur-3xl transition-opacity duration-700 group-hover:opacity-100 opacity-60" />
                      <GemImage look={s.look!} alt="Polished sapphire" dark className="relative w-[82%] aspect-square transition-transform duration-[1600ms] ease-lux group-hover:scale-110 group-hover:-rotate-3" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/55 via-midnight/0 to-midnight/10" />
                  <div className="arch pointer-events-none absolute inset-3 border border-gold-light/45 transition-all duration-700 group-hover:inset-4 group-hover:border-gold-light/90" />
                  <span className="shine" aria-hidden />
                </div>

                {/* Soft glow under the arch on hover */}
                <div className="pointer-events-none absolute -bottom-6 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-[50%] bg-gold/30 opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100" />

                {/* Numbered medallion with a gold gradient ring */}
                <span className="absolute -bottom-7 left-1/2 z-10 grid size-[60px] -translate-x-1/2 place-items-center rounded-full bg-[linear-gradient(135deg,#efe2bf_0%,#b39257_45%,#7d6233_100%)] p-[2px] shadow-[0_10px_24px_-8px_rgba(10,20,38,0.5)] transition-transform duration-700 ease-lux group-hover:-translate-y-1 group-hover:rotate-[360deg]">
                  <span className={cx(
                    'grid size-full place-items-center rounded-full border-[3px] font-serif text-xl italic',
                    i === 1 ? 'border-midnight bg-midnight text-gold-light' : 'border-ivory bg-ivory text-gold-dark',
                  )}>{s.n}</span>
                </span>
              </Link>

              <p className="eyebrow mt-14 text-[10px] text-gold-dark">{s.label}</p>
              <h3 className="mt-2 text-[34px] text-midnight">{s.t}</h3>
              <Ornament className="mt-3 justify-center" />
              <p className="mx-auto mt-4 max-w-[300px] text-[14px] leading-relaxed text-stone">{s.d}</p>
              <Link to={s.to} className="link-lux mt-6 text-sapphire">{s.cta} <ArrowRight className="size-4" strokeWidth={1.5} /></Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- why */
function WhyChoose() {
  const pillars = [
    { icon: ShieldCheck, t: 'Authenticity', d: 'Natural gemstones only. Every treatment, including traditional heating, is disclosed in full.' },
    { icon: GemIcon, t: 'Quality', d: 'Fewer than five percent of the stones we see meet our standards of colour, cut and clarity.' },
    { icon: Award, t: 'Certification', d: 'Each stone ships with an independent laboratory report and our lifetime authenticity guarantee.' },
    { icon: Landmark, t: 'Sri Lankan Heritage', d: 'Three generations in the Ratnapura gem trade, rooted in a two-thousand-year tradition.' },
    { icon: Leaf, t: 'Trusted Sourcing', d: 'Licensed artisanal mines, fair payment to miners, and full mine-to-market traceability.' },
  ]
  return (
    <section className="relative isolate overflow-hidden bg-midnight py-24 text-ivory lg:py-36">
      <img src={img.mistRidge} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-20" loading="lazy" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-midnight via-midnight/80 to-midnight" />
      <div className="container-lux">
        <SectionIntro light eyebrow="Why Serendib" title={<>The Serendib <em className="text-gold-light">promise</em></>}
          text="Buying a fine gemstone is an act of trust. These five commitments stand behind every stone we offer." />
        <div className="mt-20 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
          {pillars.map(({ icon: I, t, d }, i) => (
            <Reveal key={t} delay={i * 90} className="group bg-midnight p-8 transition-colors duration-500 hover:bg-navy lg:p-9">
              <div className="flex items-center justify-between">
                <span className="grid size-14 place-items-center rounded-full border border-gold-light/30 text-gold-light transition-colors duration-500 group-hover:border-gold-light group-hover:bg-gold-light/10">
                  <I className="size-6" strokeWidth={1.1} />
                </span>
                <span className="font-serif text-sm italic text-ivory/30">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-8 text-[28px]">{t}</h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ivory/60">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------- explore more */
function ExploreMore() {
  const Tile = ({ to, image, eyebrow, title, className }: { to: string; image: string; eyebrow: string; title: React.ReactNode; className?: string }) => (
    <Link to={to} className={`group relative block overflow-hidden bg-midnight ${className ?? ''}`}>
      <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-80 transition-all duration-[1600ms] ease-lux group-hover:scale-105 group-hover:opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/20 to-transparent" />
      <div className="absolute inset-5 border border-ivory/0 transition-colors duration-700 group-hover:border-ivory/30" />
      <div className="absolute inset-x-0 bottom-0 p-8 lg:p-10">
        <p className="eyebrow text-gold-light">{eyebrow}</p>
        <h3 className="mt-3 text-4xl text-ivory lg:text-[44px]">{title}</h3>
        <span className="link-lux mt-5 text-[10px] text-ivory">Discover <ArrowRight className="size-3.5" strokeWidth={1.5} /></span>
      </div>
    </Link>
  )
  return (
    <section className="bg-ivory py-24 lg:py-36">
      <div className="container-lux">
        <SectionIntro eyebrow="Explore more" title={<>Curated <em className="text-sapphire">journeys</em></>}
          text="Beyond colour: collections shaped around the moments, and the collectors, our stones are chosen for." />
        <div className="mt-16 grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-2">
          <Reveal className="lg:row-span-2"><Tile to="/gemstones?type=blue-sapphire" image={img.sunsetHills} eyebrow="Engagement" title={<>Sapphires for <em>a promise</em></>} className="aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-full lg:min-h-[640px]" /></Reveal>
          <Reveal delay={100}><Tile to="/gemstones?unheated=1" image={img.blueSparkle} eyebrow="Collector's rarities" title={<>Unheated <em>&amp; untouched</em></>} className="aspect-[16/10] lg:aspect-auto lg:h-full" /></Reveal>
          <Reveal delay={200}><Tile to="/gemstones?type=other" image={img.roughAssorted} eyebrow="Beyond sapphire" title={<>Spinel, alexandrite <em>&amp; more</em></>} className="aspect-[16/10] lg:aspect-auto lg:h-full" /></Reveal>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------- private viewing */
function PrivateViewing() {
  return (
    <section className="relative isolate overflow-hidden bg-midnight py-28 text-center text-ivory lg:py-40">
      <img src={img.valley} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-midnight/70 via-midnight/50 to-midnight/90" />
      <div className="container-lux">
        <Reveal><Ornament light className="justify-center" /></Reveal>
        <Reveal delay={80}><Eyebrow light className="mt-6">Private viewing</Eyebrow></Reveal>
        <Reveal delay={160}>
          <h2 className="mx-auto mt-6 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">See your stone <em className="text-gold-light">in person</em>, or by live video</h2>
        </Reveal>
        <Reveal delay={240}>
          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-[1.85] text-ivory/70">Visit our salon in Colombo, or book a live video consultation with a gemmologist who will show you any stone under daylight, loupe and lamp.</p>
        </Reveal>
        <Reveal delay={320}>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/contact" className="btn btn-gold">Book a viewing</Link>
            <Link to="/gemstones" className="btn btn-outline-light">Browse gemstones</Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <CollectionsRail />
      <Featured />
      <Heritage />
      <WhyChoose />
      <ExploreMore />
      <PrivateViewing />
    </>
  )
}
