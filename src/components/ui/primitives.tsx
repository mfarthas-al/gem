import { useEffect, useRef, type ReactNode, type ElementType, type CSSProperties } from 'react'
import { cx } from '../../lib/format'

/** Fades/rises children into view once, when scrolled to. */
export function Reveal({
  children, delay = 0, className, as: Tag = 'div', style,
}: { children: ReactNode; delay?: number; className?: string; as?: ElementType; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect() } },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={cx('reveal', className)} style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </Tag>
  )
}

/** ✦ ornament with hairline — the recurring section opener. */
export function Ornament({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cx('flex items-center gap-3', className)} aria-hidden>
      <span className={cx('h-px w-10', light ? 'bg-gold-light/50' : 'bg-gold/50')} />
      <svg viewBox="0 0 12 12" className={cx('size-2.5', light ? 'fill-gold-light' : 'fill-gold')}>
        <path d="M6 0 7.2 4.8 12 6 7.2 7.2 6 12 4.8 7.2 0 6 4.8 4.8z" />
      </svg>
      <span className={cx('h-px w-10', light ? 'bg-gold-light/50' : 'bg-gold/50')} />
    </span>
  )
}

export function Eyebrow({ children, light, className }: { children: ReactNode; light?: boolean; className?: string }) {
  return <p className={cx('eyebrow', light ? 'text-gold-light' : 'text-gold-dark', className)}>{children}</p>
}

export function SectionIntro({
  eyebrow, title, text, align = 'center', light, className,
}: { eyebrow: string; title: ReactNode; text?: ReactNode; align?: 'center' | 'left'; light?: boolean; className?: string }) {
  const center = align === 'center'
  return (
    <div className={cx(center ? 'mx-auto max-w-2xl text-center' : 'max-w-xl', className)}>
      <Reveal>
        <div className={cx('flex items-center gap-4', center && 'justify-center')}>
          {center && <span className={cx('h-px w-10', light ? 'bg-gold-light/50' : 'bg-gold/50')} />}
          <Eyebrow light={light}>{eyebrow}</Eyebrow>
          <span className={cx('h-px w-10', light ? 'bg-gold-light/50' : 'bg-gold/50')} />
        </div>
      </Reveal>
      <Reveal delay={80}>
        <h2 className={cx('mt-6 text-[42px] sm:text-5xl lg:text-[58px]', light ? 'text-ivory' : 'text-midnight')}>{title}</h2>
      </Reveal>
      {text && (
        <Reveal delay={160}>
          <p className={cx('mt-6 text-[15px] leading-[1.85]', light ? 'text-ivory/70' : 'text-stone')}>{text}</p>
        </Reveal>
      )}
    </div>
  )
}

/** Wordmark */
export function Logo({ light, compact }: { light?: boolean; compact?: boolean }) {
  return (
    <span className={cx('flex flex-col items-center leading-none', light ? 'text-ivory' : 'text-midnight')}>
      <span className="flex items-center gap-2.5">
        <svg viewBox="0 0 32 28" className={cx('h-5 w-auto', light ? 'stroke-gold-light' : 'stroke-gold')} fill="none" strokeWidth="1.3" strokeLinejoin="round">
          <path d="M1 9 7 1h18l6 8-15 18z" />
          <path d="M1 9h30M7 1l3 8 6-8 6 8 3-8M10 9l6 18 6-18" />
        </svg>
        <span className="font-serif text-[26px] font-medium tracking-[0.22em]">SERENDIB</span>
      </span>
      {!compact && <span className={cx('mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.42em]', light ? 'text-gold-light/90' : 'text-gold-dark')}>Fine Ceylon Gemstones</span>}
    </span>
  )
}

export function ShapeIcon({ shape, className }: { shape: string; className?: string }) {
  const s = shape.toLowerCase()
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {s === 'round' && (<g {...common}><circle cx="20" cy="20" r="15" /><path d="M20 5v8m0 14v8M5 20h8m14 0h8M9.4 9.4l5.6 5.6m10 10 5.6 5.6M30.6 9.4 25 15m-10 10-5.6 5.6" /><path d="M13 20l7-7 7 7-7 7z" /></g>)}
      {s === 'oval' && (<g {...common}><ellipse cx="20" cy="20" rx="11" ry="16" /><path d="M20 4v9m0 14v9M9 20h6m10 0h6" /><path d="M15 20l5-7 5 7-5 7z" /></g>)}
      {s === 'cushion' && (<g {...common}><rect x="6" y="6" width="28" height="28" rx="9" /><path d="M13 13h14v14H13z" /><path d="M8.5 8.5 13 13m14 0 4.5-4.5M13 27l-4.5 4.5M27 27l4.5 4.5" /></g>)}
      {s === 'pear' && (<g {...common}><path d="M20 4c6 8 11 13 11 20a11 11 0 0 1-22 0c0-7 5-12 11-20z" /><path d="M20 13l5 10-5 7-5-7z" /></g>)}
      {s === 'emerald' && (<g {...common}><path d="M13 4h14l5 5v22l-5 5H13l-5-5V9z" /><path d="M15.5 9h9l2.5 2.5v17L24.5 31h-9L13 28.5v-17z" /></g>)}
      {s === 'cabochon' && (<g {...common}><path d="M5 27c0-9 7-15 15-15s15 6 15 15z" /><path d="M10 27c1-6 5-10 10-10" opacity=".6" /></g>)}
    </svg>
  )
}

export function SocialIcon({ name, className }: { name: 'instagram' | 'facebook' | 'pinterest' | 'youtube' | 'whatsapp'; className?: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {name === 'instagram' && (<g {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></g>)}
      {name === 'facebook' && (<path {...p} d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.6c0-.3.3-.6.6-.6z" />)}
      {name === 'pinterest' && (<g {...p}><circle cx="12" cy="12" r="9" /><path d="M10.5 20.5 12.6 12m-1.7 2.5c.5 1 1.4 1.5 2.4 1.5 2.3 0 3.7-2.2 3.7-4.6C17 8.9 14.9 7 12.3 7 9.4 7 7.5 9 7.5 11.4c0 1 .4 2 1.2 2.4" /></g>)}
      {name === 'youtube' && (<g {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9 5 3-5 3z" fill="currentColor" /></g>)}
      {name === 'whatsapp' && (<g {...p}><path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.4 19z" /><path d="M9 8.5c0 3.5 2.8 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2.2-1.6-2.6-2.6l.8-1-1-2z" /></g>)}
    </svg>
  )
}
