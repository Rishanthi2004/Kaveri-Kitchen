import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

export type AppRoute = '/' | '/pre-order' | '/about' | '/order' | '/contact';

interface NavbarProps {
  currentRoute: AppRoute;
  cartCount: number;
  onNavigate: (route: AppRoute, hash?: string) => void;
}

export function Navbar({ currentRoute, cartCount, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
    hash?: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(route, hash);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F4]/92 backdrop-blur-md border-b border-[#1C1917]/8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E] rounded-sm"
        >
          Kaveri Kitchen
        </a>

        {/* Zone 2: Horizontal single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
              currentRoute === '/'
                ? 'text-[#1C1917] border-[#D95D1E]'
                : 'border-transparent hover:text-[#1C1917] hover:border-[#D95D1E]'
            }`}
          >
            Home
          </a>
          <a
            href="/#menu"
            onClick={(e) => handleLinkClick(e, '/', 'menu')}
            className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D95D1E]"
          >
            Menu
          </a>
          <a
            href="/pre-order"
            onClick={(e) => handleLinkClick(e, '/pre-order')}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
              currentRoute === '/pre-order'
                ? 'text-[#1C1917] border-[#D95D1E]'
                : 'border-transparent hover:text-[#1C1917] hover:border-[#D95D1E]'
            }`}
          >
            Pre-Order
          </a>
          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b ${
              currentRoute === '/about'
                ? 'text-[#1C1917] border-[#D95D1E]'
                : 'border-transparent hover:text-[#1C1917] hover:border-[#D95D1E]'
            }`}
          >
            About Us
          </a>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Nav Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('/pre-order');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Tray (${cartCount})` : 'Pre-Order'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#1C1917]/10 bg-[#FAF8F4] px-4 py-3 flex flex-col gap-1 text-sm font-medium"
        >
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="px-3 py-2.5 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1]"
          >
            Home
          </a>
          <a
            href="/#menu"
            onClick={(e) => handleLinkClick(e, '/', 'menu')}
            className="px-3 py-2.5 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1]"
          >
            Menu
          </a>
          <a
            href="/pre-order"
            onClick={(e) => handleLinkClick(e, '/pre-order')}
            className="px-3 py-2.5 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1]"
          >
            Pre-Order
          </a>
          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            className="px-3 py-2.5 rounded-lg text-[#1C1917] hover:bg-[#F2ECE1]"
          >
            About Us
          </a>
        </nav>
      )}
    </header>
  );
}
