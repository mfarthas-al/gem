import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { products } from '../data/products'
import type { Product } from '../data/types'

export interface CartLine { id: string; qty: number }

interface ShopState {
  cart: CartLine[]
  wishlist: string[]
  addToCart: (id: string, qty?: number) => void
  removeFromCart: (id: string) => void
  setQty: (id: string, qty: number) => void
  clearCart: () => void
  toggleWish: (id: string) => boolean
}

const stockOf = (id: string) => products.find((p) => p.id === id)?.stock ?? 1

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      addToCart: (id, qty = 1) =>
        set((s) => {
          const line = s.cart.find((l) => l.id === id)
          if (line) return { cart: s.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(stockOf(id), l.qty + qty) } : l)) }
          return { cart: [...s.cart, { id, qty: Math.min(stockOf(id), qty) }] }
        }),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((l) => l.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          cart: qty <= 0 ? s.cart.filter((l) => l.id !== id) : s.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(stockOf(id), qty) } : l)),
        })),
      clearCart: () => set({ cart: [] }),
      toggleWish: (id) => {
        const has = get().wishlist.includes(id)
        set((s) => ({ wishlist: has ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id] }))
        return !has
      },
    }),
    { name: 'serendib-shop', version: 1 },
  ),
)

export interface CartItem { product: Product; qty: number }

export function useCartItems(): { items: CartItem[]; count: number; subtotal: number } {
  const cart = useShop((s) => s.cart)
  const items = cart
    .map((l) => ({ product: products.find((p) => p.id === l.id)!, qty: l.qty }))
    .filter((i) => i.product)
  return {
    items,
    count: items.reduce((a, i) => a + i.qty, 0),
    subtotal: items.reduce((a, i) => a + i.qty * i.product.price, 0),
  }
}

/* ---------------------------------------------------------------- UI state */

export interface Toast { id: number; title: string; body?: string; action?: { label: string; to: string } }

interface UIState {
  cartOpen: boolean
  searchOpen: boolean
  menuOpen: boolean
  toasts: Toast[]
  set: (p: Partial<Pick<UIState, 'cartOpen' | 'searchOpen' | 'menuOpen'>>) => void
  toast: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
}

let toastId = 0
export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  toasts: [],
  set: (p) => set(p),
  toast: (t) => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 4200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}))
