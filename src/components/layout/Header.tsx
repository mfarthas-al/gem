import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react'
import { Logo } from '../ui/primitives'
import { useCartItems, useShop, useUI } from '../../store/shop'
import { cx } from '../../lib/format'

export const navLeft = [
  { to: '/', label: 'Home', end: true },
  { to: '/gemstones', label: 'Explore Gemstones' },
  { to: '/collections', label: 'Collections' },
]
export const navRight = [
  { to: '/about', label: 'About Us' },
  { to: '/heritage', label: 'Our Heritage' },
  { to: '/contact', label: 'Contact' },
]

function NavItem({ to, label, end, light }: { to: string; label: string; end?: boolean; light: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cx(
          'group relative py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300',
          light ? 'text-ivory/85 hover:text-ivory' : 'text-ink/75 hover:text-ink',
          isActive && (light ? '!text-ivory' : '!text-midnight'),
        )
      }
    >
      {({ isActive }) => (
        <>
          {label}
          <span className={cx('absolute -bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-gold transition-all duration-500', isActive ? 'w-full' : 'w-0 group-hover:w-full')} />
        </>
      )}
    </NavLink>
  )
}

function IconButton({ label, onClick, children, badge, light, to }: {
  label: string; onClick?: () => void; children: React.ReactNode; badge?: number; light: boolean; to?: string
}) {
  const cls = cx('relative grid size-10 place-items-center transition-colors', light ? 'text-ivory/90 hover:text-gold-light' : 'text-ink/80 hover:text-gold-dark')
  const inner = (
    <>
      {children}
      {!!badge && (
        <span className="absolute right-0.5 top-0.5 grid min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[9px] font-semibold leading-[17px] text-midnight">
          {badge}
        </span>
      )}
    </>
  )
  return to ? <Link to={to} aria-label={label} className={cls}>{inner}</Link> : <button onClick={onClick} aria-label={label} className={cls}>{inner}</button>
}

export function Header() {
  const { pathname } = useLocation()
  const overHero = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const setUI = useUI((s) => s.set)
  const { count } = useCartItems()
  const wishCount = useShop((s) => s.wishlist.length)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  const light = overHero && !scrolled
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Announcement bar */}
      <div
        className={cx(
          'overflow-hidden bg-midnight text-center text-[10px] font-medium uppercase tracking-[0.24em] text-gold-light/90 transition-all duration-500',
          scrolled ? 'max-h-0' : 'max-h-9',
        )}
      >
        <p className="truncate px-4 py-2.5"><span className="sm:hidden">Free insured shipping · Certified stones</span><span className="hidden sm:inline">Complimentary insured shipping worldwide · Every stone independently certified</span></p>
      </div>
      <div
        className={cx(
          'transition-all duration-500',
          light ? 'bg-gradient-to-b from-midnight/60 to-transparent' : 'border-b border-ink/10 bg-ivory/95 shadow-[0_8px_30px_-20px_rgba(10,20,38,0.35)] backdrop-blur-md',
        )}
      >
        <div className={cx('container-lux grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-500', scrolled ? 'h-[68px]' : 'h-[84px]')}>
          {/* Left */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setUI({ menuOpen: true })}
              aria-label="Open menu"
              className={cx('-ml-2 grid size-10 place-items-center lg:hidden', light ? 'text-ivory' : 'text-ink')}
            >
              <Menu className="size-5" strokeWidth={1.3} />
            </button>
            <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Primary">
              {navLeft.map((n) => <NavItem key={n.to} {...n} light={light} />)}
            </nav>
          </div>
          {/* Centre */}
          <Link to="/" aria-label="Serendib home" className="px-4">
            <span className="hidden sm:block"><Logo light={light} compact={scrolled} /></span>
            <span className="sm:hidden"><Logo light={light} compact /></span>
          </Link>
          {/* Right */}
          <div className="flex items-center justify-end gap-1">
            <nav className="mr-5 hidden items-center gap-7 lg:flex xl:mr-7 xl:gap-9" aria-label="Secondary">
              {navRight.map((n) => <NavItem key={n.to} {...n} light={light} />)}
            </nav>
            <IconButton label="Search gemstones" onClick={() => setUI({ searchOpen: true })} light={light}>
              <Search className="size-[18px]" strokeWidth={1.4} />
            </IconButton>
            <span className="hidden sm:block">
              <IconButton label="Wishlist" to="/wishlist" badge={wishCount} light={light}>
                <Heart className="size-[18px]" strokeWidth={1.4} />
              </IconButton>
            </span>
            <IconButton label="Shopping bag" onClick={() => setUI({ cartOpen: true })} badge={count} light={light}>
              <ShoppingBag className="size-[18px]" strokeWidth={1.4} />
            </IconButton>
          </div>
        </div>
      </div>
    </header>
  )
}
