import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Phone, Clock } from 'lucide-react';
import {
  CardamomPod,
  CinnamonStick,
  CurryLeafSprig,
  DriedRedChilli,
  SpiceScatter,
  StarAnise,
} from './FloatingIngredients';
import { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const prefersReduced = useReducedMotion();

  const handleNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: AppRoute,
    hash?: string
  ) => {
    e.preventDefault();
    onNavigate(route, hash);
  };

  return (
    <footer className="relative overflow-hidden border-t border-[#1C1917]/10 bg-[#F2ECE1]/70 pt-20 pb-12 mt-8">
      {/* Floating South Indian Ingredients framing the Footer */}
      <div className="pointer-events-none max-w-6xl mx-auto relative" aria-hidden="true">
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -8, 0], rotate: [-4, 2, -4] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-16 -left-4 sm:left-4 w-24 sm:w-28 opacity-90 drop-shadow-[0_10px_14px_rgba(28,25,23,0.14)]"
        >
          <CurryLeafSprig />
        </motion.div>

        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 7, 0], rotate: [10, 16, 10] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-12 right-6 sm:right-16 w-20 sm:w-24 opacity-90 drop-shadow-[0_8px_12px_rgba(28,25,23,0.15)]"
        >
          <DriedRedChilli />
        </motion.div>

        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden sm:block absolute top-28 right-4 w-16 opacity-85 drop-shadow-[0_6px_10px_rgba(28,25,23,0.14)]"
        >
          <StarAnise />
        </motion.div>

        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 6, 0], rotate: [-8, -2, -8] }}
          transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden md:block absolute top-32 left-1/3 w-20 opacity-80 drop-shadow-[0_6px_10px_rgba(28,25,23,0.12)]"
        >
          <CinnamonStick />
        </motion.div>

        <div className="hidden sm:block absolute -top-6 left-1/2 w-12 opacity-85">
          <CardamomPod />
        </div>

        <div className="hidden lg:block absolute top-40 right-1/3 w-20 opacity-75">
          <SpiceScatter />
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#1C1917]/10">
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="font-display text-3xl font-semibold text-[#1C1917] hover:text-[#D95D1E] transition-colors"
            >
              Kaveri Kitchen
            </a>
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed max-w-sm">
              Authentic South Indian breakfast tiffins, banana-leaf meals, heirloom biryanis, and Madras filter coffee—prepared minutes before your pickup window.
            </p>
            <p className="mt-3 text-xs font-medium text-[#1E4D33]">
              Restaurant Counter Pickup Only · Freshly Made to Order
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4D33] mb-3">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fresh Preparation Hours</span>
            </h3>
            <dl className="space-y-2 text-sm text-[#57534E] tabular-nums">
              <div className="flex justify-between max-w-xs">
                <dt className="font-medium text-[#1C1917]">Breakfast</dt>
                <dd>7:00 AM – 10:30 AM</dd>
              </div>
              <div className="flex justify-between max-w-xs">
                <dt className="font-medium text-[#1C1917]">Lunch</dt>
                <dd>12:00 PM – 3:00 PM</dd>
              </div>
              <div className="flex justify-between max-w-xs">
                <dt className="font-medium text-[#1C1917]">Dinner</dt>
                <dd>7:00 PM – 10:00 PM</dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#1E4D33] mb-3">
              Pickup Counter
            </h3>
            <ul className="space-y-2.5 text-sm text-[#57534E]">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D95D1E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>42 Cathedral Garden Road, Mylapore, Chennai 600004</span>
              </li>
              <li className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#D95D1E] shrink-0" aria-hidden="true" />
                <span>+91 44 2811 4920</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
          <span>© {new Date().getFullYear()} Kaveri Kitchen. Fresh Counter Pre-Order.</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href="/" onClick={(e) => handleNav(e, '/')} className="hover:text-[#1C1917] transition-colors">
              Home
            </a>
            <a href="/#menu" onClick={(e) => handleNav(e, '/', 'menu')} className="hover:text-[#1C1917] transition-colors">
              Menu
            </a>
            <a href="/pre-order" onClick={(e) => handleNav(e, '/pre-order')} className="hover:text-[#1C1917] transition-colors">
              Pre-Order
            </a>
            <a href="/about" onClick={(e) => handleNav(e, '/about')} className="hover:text-[#1C1917] transition-colors">
              About Us
            </a>
            <a href="/contact" onClick={(e) => handleNav(e, '/contact')} className="hover:text-[#1C1917] transition-colors">
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
