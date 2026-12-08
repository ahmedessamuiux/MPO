import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PrefsProvider, usePrefs } from './state/prefs';
import { CartProvider } from './state/cart';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { CartToast, DemoBanner, Footer, WhatsAppFab } from './components/Chrome';
import Home from './pages/Home';
import { LogoMark } from './components/Logo';

// Home ships in the main bundle; everything else loads on demand.
const Shop = lazy(() => import('./pages/Shop'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const About = lazy(() => import('./pages/About'));
const Checkout = lazy(() => import('./pages/Checkout'));
const CartPage = lazy(() => import('./pages/CartPage'));
const OrderPage = lazy(() => import('./pages/OrderPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Contact = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Contact })));
const Faq = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Faq })));
const Policy = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Policy })));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Wait for lazily loaded content, then scroll to the anchor.
      const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60);
      return () => clearTimeout(id);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function PageLoader() {
  const { t } = usePrefs();
  return (
    <div className="page-loader" role="status">
      <LogoMark size="lg" />
      <span className="loader-bar" aria-hidden="true" />
      <span className="sr-only">{t.common.loading}</span>
    </div>
  );
}

function Shell() {
  const { t } = usePrefs();
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="skip-link">
        {t.common.skip}
      </a>
      <DemoBanner />
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="page" key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/learn" element={<Navigate to="/#learn" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/shipping-returns" element={<Policy id="shipping-returns" />} />
              <Route path="/privacy" element={<Policy id="privacy" />} />
              <Route path="/terms" element={<Policy id="terms" />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:id" element={<OrderPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <CartToast />
      {!pathname.startsWith('/checkout') && <WhatsAppFab hideOnMobile={pathname.startsWith('/product/')} />}
    </>
  );
}

export default function App() {
  return (
    <PrefsProvider>
      <CartProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollManager />
          <Shell />
        </BrowserRouter>
      </CartProvider>
    </PrefsProvider>
  );
}
