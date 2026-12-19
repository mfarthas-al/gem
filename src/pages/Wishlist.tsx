import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { products } from '../data/products'
import { useShop, useUI } from '../store/shop'
import { ProductCard } from '../components/product/ProductCard'
import { SectionIntro } from '../components/ui/primitives'
import { usd } from '../lib/format'

export default function WishlistPage() {
  const ids = useShop((s) => s.wishlist)
  const addToCart = useShop((s) => s.addToCart)
  const { toast, set } = useUI()
  const items = products.filter((p) => ids.includes(p.id))
  const total = items.reduce((a, p) => a + p.price, 0)
  return (
    <section className="py-16 lg:py-24">
      <div className="container-lux">
        <SectionIntro eyebrow="Your wishlist" title={<>Stones you <em className="text-sapphire">admire</em></>}
          text={items.length ? `${items.length} saved ${items.length === 1 ? 'gemstone' : 'gemstones'} · ${usd(total)} in total. Your wishlist is saved on this device.` : undefined} />
        {items.length === 0 ? (
          <div className="mx-auto mt-16 flex max-w-md flex-col items-center text-center">
            <Heart className="size-12 text-gold" strokeWidth={1} />
            <p className="mt-6 font-serif text-3xl text-midnight">Nothing saved yet</p>
            <p className="mt-3 text-sm text-stone">Tap the heart on any gemstone to keep it here while you decide.</p>
            <Link to="/gemstones" className="btn btn-dark mt-8">Explore gemstones</Link>
          </div>
        ) : (
          <>
            <div className="mt-10 flex justify-center">
              <button
                onClick={() => { items.forEach((p) => p.availability !== 'Reserved' && addToCart(p.id)); toast({ title: 'Wishlist added to your bag' }); set({ cartOpen: true }) }}
                className="btn btn-outline-dark"
              >Add all to bag</button>
            </div>
            <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
