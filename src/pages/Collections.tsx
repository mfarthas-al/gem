import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { collections } from '../data/collections'
import { products } from '../data/products'
import { GemImage } from '../components/product/ProductCard'
import { Reveal, SectionIntro } from '../components/ui/primitives'

export default function CollectionsPage() {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-lux">
        <SectionIntro
          eyebrow="Collections"
          title={<>A spectrum <em className="text-sapphire">of Ceylon</em></>}
          text="From the classic royal blue to the rare lotus-hued padparadscha, every collection is hand-selected in Ratnapura."
        />
        <div className="mt-20 grid gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c, i) => {
            const n = products.filter((p) => p.type === c.type).length
            return (
              <Reveal key={c.type} delay={(i % 3) * 90} className="bg-ivory">
                <Link to={`/gemstones?type=${c.type}`} className="group flex h-full flex-col items-center px-8 pb-12 pt-10 text-center transition-colors duration-700 hover:bg-midnight">
                  <span className="font-serif text-sm italic text-gold">{String(i + 1).padStart(2, '0')}</span>
                  <div className="arch relative mt-6 aspect-[4/5] w-full max-w-[260px] overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#fffdf9,#efe8db_60%,#e5dccb)] transition-colors duration-700 group-hover:bg-[radial-gradient(ellipse_at_50%_42%,#24407f,#0f1d3b_60%,#0a1426)]">
                    <GemImage look={c.look} alt={c.name} className="absolute inset-[10%] transition-transform duration-[1400ms] ease-lux group-hover:scale-110" />
                  </div>
                  <h2 className="mt-8 text-4xl text-midnight transition-colors duration-700 group-hover:text-ivory">{c.name}</h2>
                  <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-stone transition-colors duration-700 group-hover:text-ivory/60">{c.blurb}</p>
                  <span className="link-lux mt-6 text-[10px] text-sapphire transition-colors duration-700 group-hover:text-gold-light">
                    {n} {n === 1 ? 'stone' : 'stones'} <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              </Reveal>
            )
          })}
          <Reveal delay={180} className="bg-midnight sm:col-span-2 lg:col-span-2">
            <div className="flex h-full flex-col justify-center p-10 text-ivory lg:p-16">
              <p className="eyebrow text-gold-light">Bespoke</p>
              <p className="mt-4 font-serif text-4xl leading-tight lg:text-5xl">Matched pairs, calibrated suites and <em className="text-gold-light">stones to commission</em>.</p>
              <Link to="/contact" className="btn btn-gold mt-8 self-start">Commission a stone</Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
