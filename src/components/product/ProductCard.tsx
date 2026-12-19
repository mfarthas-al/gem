import { Link } from 'react-router-dom'
import { Heart, ArrowRight } from 'lucide-react'
import type { GemLook, Product } from '../../data/types'
import { useGemImage } from '../../three/GemSnapshots'
import type { GemView } from '../../three/views'
import { useShop, useUI } from '../../store/shop'
import { cx, usd } from '../../lib/format'
import { useWebGL } from '../../lib/webgl'
import { GemIllustration } from './GemIllustration'

/** A rendered gem on a soft spotlight, with a contact shadow. */
export function GemImage({
  look, view = 'hero', className, alt, dark,
}: { look: GemLook; view?: GemView; className?: string; alt: string; dark?: boolean }) {
  const gl = useWebGL((s) => s.ok)
  const url = useGemImage(look, view)
  if (!gl) {
    return (
      <div className={cx('grid place-items-center', !/\b(absolute|fixed)\b/.test(className ?? '') && 'relative', className)}>
        <div className={cx('absolute bottom-[14%] left-1/2 h-[9%] w-[52%] -translate-x-1/2 rounded-[50%] blur-xl', dark ? 'bg-black/50' : 'bg-midnight/20')} />
        <GemIllustration look={look} className={cx('absolute inset-0 m-auto', view === 'macro' ? 'size-[88%]' : 'size-[62%]')} />
        <span className="sr-only">{alt}</span>
      </div>
    )
  }
  return (
    <div className={cx('grid place-items-center', !/\b(absolute|fixed)\b/.test(className ?? '') && 'relative', className)}>
      <div className={cx('absolute bottom-[14%] left-1/2 h-[9%] w-[52%] -translate-x-1/2 rounded-[50%] blur-xl', dark ? 'bg-black/50' : 'bg-midnight/20')} />
      {url ? (
        <img src={url} alt={alt} draggable={false} className="relative size-full object-contain transition-opacity duration-700" />
      ) : (
        <div className={cx('relative size-[52%] rounded-full', dark ? 'bg-white/5' : 'bg-midnight/5')}>
          <span className="shimmer absolute inset-0 rounded-full" />
        </div>
      )}
    </div>
  )
}

export function WishButton({ product, className, light }: { product: Product; className?: string; light?: boolean }) {
  const wished = useShop((s) => s.wishlist.includes(product.id))
  const toggle = useShop((s) => s.toggleWish)
  const toast = useUI((s) => s.toast)
  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const added = toggle(product.id)
        toast(added
          ? { title: 'Saved to your wishlist', body: product.name, action: { label: 'View wishlist', to: '/wishlist' } }
          : { title: 'Removed from wishlist', body: product.name })
      }}
      aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={wished}
      className={cx(
        'grid size-10 place-items-center rounded-full transition-all duration-300',
        light ? 'bg-white/10 text-ivory hover:bg-white/20' : 'bg-ivory/90 text-midnight shadow-sm hover:bg-ivory',
        className,
      )}
    >
      <Heart className={cx('size-[17px] transition-transform', wished && 'scale-110 fill-gold text-gold')} strokeWidth={1.4} />
    </button>
  )
}

export function ProductCard({ product }: { product: Product }) {
  const to = `/gemstones/${product.slug}`
  return (
    <article className="group relative flex flex-col">
      <Link to={to} className="relative block aspect-[4/5] overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#fffdf9_0%,#f3eee4_55%,#e9e2d4_100%)]" aria-label={product.name}>
        <GemImage
          look={product.look}
          alt={product.name}
          className="absolute inset-[1%] transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.06] group-hover:-rotate-2"
        />
        {/* Hover: face-up view */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#fffdf9_0%,#f3eee4_60%,#e9e2d4_100%)]" />
          <GemImage look={product.look} view="face" alt="" className="absolute inset-[4%]" />
        </div>
        <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
          {product.isNew && <span className="bg-midnight px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-light">New</span>}
          {!product.heated && <span className="border border-gold/50 bg-ivory/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-dark">Unheated</span>}
          {product.availability === 'Reserved' && <span className="bg-stone/80 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-ivory">Reserved</span>}
        </div>
        <span className="absolute inset-x-4 bottom-4 flex translate-y-3 items-center justify-center gap-2 bg-midnight py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          View details <ArrowRight className="size-3.5" strokeWidth={1.5} />
        </span>
      </Link>
      <WishButton product={product} className="absolute right-4 top-4" />
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-[10px] text-gold-dark">{product.typeLabel}</p>
          <p className="text-[11px] tracking-wide text-stone">{product.id}</p>
        </div>
        <h3 className="mt-2 text-[26px] leading-tight text-midnight">
          <Link to={to} className="transition-colors hover:text-sapphire">{product.name}</Link>
        </h3>
        <p className="mt-1.5 text-[13px] text-stone">
          {product.carat.toFixed(2)} ct <span className="mx-1.5 text-gold">·</span> {product.shape} <span className="mx-1.5 text-gold">·</span> {product.origin}
        </p>
        <div className="mt-4 flex items-end justify-between border-t border-ink/10 pt-4">
          <p className="font-serif text-[26px] leading-none text-midnight">{usd(product.price)}</p>
          <Link to={to} className="link-lux text-[10px] text-sapphire" tabIndex={-1}>Details</Link>
        </div>
      </div>
    </article>
  )
}
