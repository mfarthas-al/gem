import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X, ChevronDown } from 'lucide-react'
import { cx } from '../../lib/format'

function useLockScroll(open: boolean) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])
}

function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

/** Keeps content mounted through the exit transition. */
function usePresence(open: boolean, ms = 500) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (open) {
      setMounted(true)
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(r)
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(t)
  }, [open, ms])
  return { mounted, shown }
}

export function Modal({
  open, onClose, title, eyebrow, children, wide,
}: { open: boolean; onClose: () => void; title: ReactNode; eyebrow?: string; children: ReactNode; wide?: boolean }) {
  const { mounted, shown } = usePresence(open)
  useLockScroll(open)
  useEsc(open, onClose)
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className={cx('absolute inset-0 bg-midnight/70 transition-opacity duration-500', shown ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <div
        className={cx(
          'relative max-h-[92vh] w-full overflow-y-auto bg-ivory shadow-2xl transition-all duration-500 ease-[var(--ease-lux)]',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg',
          shown ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        )}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-6 border-b border-ink/10 bg-ivory px-6 py-5 sm:px-8">
          <div>
            {eyebrow && <p className="eyebrow text-gold-dark">{eyebrow}</p>}
            <h3 className="mt-1 text-3xl text-midnight">{title}</h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="-mr-2 grid size-10 place-items-center text-ink/60 transition-colors hover:text-ink">
            <X className="size-5" strokeWidth={1.3} />
          </button>
        </div>
        <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function Drawer({
  open, onClose, side = 'right', children, label, className,
}: { open: boolean; onClose: () => void; side?: 'right' | 'left'; children: ReactNode; label: string; className?: string }) {
  const { mounted, shown } = usePresence(open, 600)
  useLockScroll(open)
  useEsc(open, onClose)
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={label}>
      <div className={cx('absolute inset-0 bg-midnight/60 transition-opacity duration-500', shown ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <aside
        className={cx(
          'absolute top-0 flex h-full w-full max-w-[460px] flex-col bg-ivory shadow-2xl transition-transform duration-600 ease-[var(--ease-lux)]',
          side === 'right' ? 'right-0' : 'left-0',
          shown ? 'translate-x-0' : side === 'right' ? 'translate-x-full' : '-translate-x-full',
          className,
        )}
      >
        {children}
      </aside>
    </div>,
    document.body,
  )
}

export function Accordion({
  items, defaultOpen = 0,
}: { items: { title: string; content: ReactNode }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen)
  return (
    <div className="border-t border-ink/10">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.title} className="border-b border-ink/10">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="group flex w-full items-center justify-between gap-6 py-6 text-left"
            >
              <span className="flex items-baseline gap-5">
                <span className="font-serif text-sm italic text-gold">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-serif text-2xl text-midnight transition-colors group-hover:text-sapphire sm:text-[28px]">{it.title}</span>
              </span>
              <span className={cx('grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 transition-all duration-500', isOpen && 'rotate-180 border-gold bg-gold/10')}>
                <ChevronDown className="size-4 text-ink/70" strokeWidth={1.3} />
              </span>
            </button>
            <div className={cx('grid transition-[grid-template-rows] duration-600 ease-[var(--ease-lux)]', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
              <div className="overflow-hidden">
                <div className="pb-8 pl-0 sm:pl-11">{it.content}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function RangeSlider({
  min, max, step, value, onChange, format,
}: { min: number; max: number; step: number; value: [number, number]; onChange: (v: [number, number]) => void; format: (n: number) => string }) {
  const [a, b] = value
  const pct = (n: number) => ((n - min) / (max - min)) * 100
  return (
    <div>
      <div className="range-dual">
        <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-ink/15" />
        <div className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-gold" style={{ left: `${pct(a)}%`, right: `${100 - pct(b)}%` }} />
        <input type="range" min={min} max={max} step={step} value={a} aria-label="Minimum"
          onChange={(e) => onChange([Math.min(Number(e.target.value), b - step), b])} />
        <input type="range" min={min} max={max} step={step} value={b} aria-label="Maximum"
          onChange={(e) => onChange([a, Math.max(Number(e.target.value), a + step)])} />
      </div>
      <div className="mt-2 flex justify-between text-[12px] text-stone">
        <span>{format(a)}</span>
        <span>{format(b)}</span>
      </div>
    </div>
  )
}
