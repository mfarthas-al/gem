import { useEffect } from 'react'
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { CartDrawer, MobileMenu, SearchOverlay, Toasts } from './components/layout/Overlays'
import { GemSnapshotRenderer } from './three/GemSnapshots'
import { WebGLBoundary, useWebGL } from './lib/webgl'
import Home from './pages/home/Home'
import CollectionPage from './pages/Collection'
import ProductPage from './pages/Product'
import CollectionsPage from './pages/Collections'
import WishlistPage from './pages/Wishlist'
import CheckoutPage from './pages/Checkout'
import { AboutPage, HeritagePage, ContactPage, NotFound } from './pages/Story'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [pathname])
  return null
}

function Layout() {
  const { pathname } = useLocation()
  const gl = useWebGL((s) => s.ok)
  return (
    <>
      <ScrollToTop />
      <Header />
      <main className={pathname === '/' ? '' : 'pt-[120px]'}>
        <Outlet />
      </main>
      <Footer />
      <MobileMenu />
      <SearchOverlay />
      <CartDrawer />
      <Toasts />
      {gl && <WebGLBoundary><GemSnapshotRenderer /></WebGLBoundary>}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="gemstones" element={<CollectionPage />} />
          <Route path="gemstones/:slug" element={<ProductPage />} />
          <Route path="collections" element={<CollectionsPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="heritage" element={<HeritagePage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
