import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowRight, Clock, Store } from 'lucide-react';
import { AppRoute, Navbar } from './components/Navbar';
import { HeroScrollShowcase } from './components/HeroScrollShowcase';
import { MenuSection } from './components/MenuSection';
import { Footer } from './components/Footer';
import { PreOrderPage } from './pages/PreOrderPage';
import { AboutPage } from './pages/AboutPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { ContactPage } from './pages/ContactPage';
import { ConfirmedPreOrder } from './types/order';

function parseRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/pre-order') return '/pre-order';
  if (path === '/about') return '/about';
  if (path === '/order') return '/order';
  if (path === '/contact') return '/contact';
  return '/';
}

function parseOrderIdFromLocation(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    parseRouteFromLocation()
  );
  const [orderIdFromUrl, setOrderIdFromUrl] = useState<string | null>(() =>
    parseOrderIdFromLocation()
  );
  const [cart, setCart] = useState<Record<string, number>>({});
  const [latestOrder, setLatestOrder] = useState<ConfirmedPreOrder | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(parseRouteFromLocation());
      setOrderIdFromUrl(parseOrderIdFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (route: AppRoute, hash?: string, queryOrderId?: string) => {
    const search = queryOrderId ? `?id=${encodeURIComponent(queryOrderId)}` : '';
    const targetUrl = hash ? `${route}${search}#${hash}` : `${route}${search}`;
    if (
      window.location.pathname + window.location.search + window.location.hash !==
      targetUrl
    ) {
      window.history.pushState({}, '', targetUrl);
    }
    setCurrentRoute(route);
    setOrderIdFromUrl(queryOrderId ?? null);

    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddDish = (dishId: string) => {
    setCart((prev) => ({
      ...prev,
      [dishId]: (prev[dishId] ?? 0) + 1,
    }));
  };

  const handleUpdateQty = (dishId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[dishId] ?? 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[dishId];
        return next;
      }
      return { ...prev, [dishId]: nextQty };
    });
  };

  const handleOrderConfirmed = (order: ConfirmedPreOrder) => {
    setLatestOrder(order);
    setCart({});
    navigate('/order', undefined, order.orderNumber);
  };

  const totalCartCount = Object.values(cart).reduce((sum, q) => sum + q, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen marble-surface text-[#1C1917] flex flex-col overflow-x-clip">
        <Navbar
          currentRoute={currentRoute}
          cartCount={totalCartCount}
          onNavigate={(route, hash) => navigate(route, hash)}
        />

        <main className="flex-1">
          {currentRoute === '/' && (
            <>
              <HeroScrollShowcase
                onAddDish={handleAddDish}
                getDishQuantity={(dishId) => cart[dishId] ?? 0}
                onGoToPreOrder={() => navigate('/pre-order')}
              />

              <MenuSection
                cart={cart}
                onAdd={handleAddDish}
                onUpdateQty={handleUpdateQty}
                onJumpToPreOrder={() => navigate('/pre-order')}
              />

              {/* Concise Pre-Order Callout Banner on Homepage */}
              <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="rounded-2xl bg-[#F2ECE1] border border-[#1C1917]/10 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4D33] mb-2">
                      <Store className="w-4 h-4" aria-hidden="true" />
                      <span>Counter Pickup Only · Fresh Off the Tawa</span>
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] text-balance">
                      Ready to Reserve Your 15-Minute Pickup Slot?
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-[#57534E] leading-relaxed">
                      Choose Breakfast, Lunch, or Dinner, select a 15-minute pickup window, and pay securely online so our chefs cook your South Indian dishes fresh right before you arrive.
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-xs text-[#57534E] tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#D95D1E]" aria-hidden="true" />
                      <span>Breakfast 7:00–10:30 AM · Lunch 12:00–3:00 PM · Dinner 7:00–10:00 PM</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/pre-order')}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-center"
                  >
                    <span>
                      {totalCartCount > 0
                        ? `Continue Pre-Order (${totalCartCount})`
                        : 'Go to Pre-Order'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </section>
            </>
          )}

          {currentRoute === '/pre-order' && (
            <PreOrderPage
              cart={cart}
              onAdd={handleAddDish}
              onUpdateQty={handleUpdateQty}
              onOrderConfirmed={handleOrderConfirmed}
            />
          )}

          {currentRoute === '/about' && (
            <AboutPage onNavigate={(route, hash) => navigate(route, hash)} />
          )}

          {currentRoute === '/order' && (
            <OrderStatusPage
              initialOrder={latestOrder}
              orderIdFromUrl={orderIdFromUrl}
              onOrderUpdated={setLatestOrder}
              onNavigate={(route, hash) => navigate(route, hash)}
            />
          )}

          {currentRoute === '/contact' && (
            <ContactPage onNavigate={(route, hash) => navigate(route, hash)} />
          )}
        </main>

        <Footer onNavigate={(route, hash) => navigate(route, hash)} />
      </div>
    </MotionConfig>
  );
}
