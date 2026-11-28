import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Clock, Flame, Leaf, Mail, MapPin, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import {
  CardamomPod,
  CurryLeafSprig,
  DriedRedChilli,
  StarAnise,
} from '../components/FloatingIngredients';
import { AppRoute } from '../components/Navbar';

interface AboutPageProps {
  onNavigate: (route: AppRoute, hash?: string) => void;
}

const COOKING_PILLARS = [
  {
    number: '01',
    title: 'Stone-Ground Batter & Daily Grains',
    description:
      'Idli and dosa batters are wet-ground every evening in traditional granite grinders using heirloom ponni rice and whole black gram, resting overnight for natural airy fermentation.',
  },
  {
    number: '02',
    title: 'Whole Spices Roasted & Tempered Fresh',
    description:
      'We never rely on pre-blended powders. Green cardamom, star anise, kalpasi, Guntur chillies, and fresh garden curry leaves are dry-roasted and tempered in pure cow ghee for every batch.',
  },
  {
    number: '03',
    title: 'Timed 15 Minutes Before Your Arrival',
    description:
      'Instead of sealing meals in delivery bags an hour ahead, our tawa and steamer ignite 15 minutes before your pickup slot—so crispy dosas stay lacy and filter coffee stays frothy.',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: Flame,
    title: 'Cooked Right Before Pickup',
    detail: 'Zero delivery sit-time. Your food moves straight from cast-iron tawa or copper handi to the express pickup counter.',
  },
  {
    icon: Leaf,
    title: 'Fresh Banana-Leaf Eco Packing',
    detail: 'Meals and tiffins are lined with washed fresh banana leaves inside breathable boxes that preserve aroma without sogginess.',
  },
  {
    icon: Clock,
    title: '15-Minute Slot Precision',
    detail: 'Dedicated Breakfast, Lunch, and Dinner windows keep kitchen pacing crisp so you walk in, collect, and go with zero queue.',
  },
  {
    icon: ShieldCheck,
    title: 'Uncompromising Purity',
    detail: 'Pure clarified cow ghee, cold-pressed gingelly oil, farm-fresh coconut grated every morning, and zero artificial preservatives.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative overflow-hidden">
      {/* HERO & STORY INTRODUCTION */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-3">
              Our Heritage · Mylapore, Chennai
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.06] text-[#1C1917] text-balance">
              Rooted in South Indian Kitchen Craft.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#57534E] leading-relaxed">
              Kaveri Kitchen began with a simple belief: authentic South Indian food loses its soul when packed too early or carried across town in lukewarm bags. From steaming morning idlis to evening seeraga samba biryani, every dish deserves to be eaten at its freshest moment.
            </p>
            <p className="mt-4 text-[15px] text-[#57534E] leading-relaxed">
              That is why we built a dedicated counter pre-order kitchen—honoring timeless Kaveri delta home recipes, brass-vessel tempering, and granite-ground fermentation while respecting your schedule.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/', 'menu')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/pre-order')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#E7DFD1] border border-[#1C1917]/12 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Reserve Pickup Slot</span>
              </button>
            </div>
          </motion.div>

          {/* Editorial Traditional Cooking Photo + Floating Spices */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="pointer-events-none absolute -top-7 -right-4 w-24 z-10 drop-shadow-[0_12px_16px_rgba(28,25,23,0.16)]" aria-hidden="true">
              <CurryLeafSprig />
            </div>
            <div className="pointer-events-none absolute -bottom-5 -left-5 w-20 z-10 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]" aria-hidden="true">
              <DriedRedChilli className="-rotate-12" />
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/12 shadow-[0_24px_48px_-16px_rgba(28,25,23,0.18)] aspect-[4/3] bg-[#F2ECE1]">
              <img
                src="/src/assets/images/about_traditional_cooking_1795842595337.jpg"
                alt="Traditional South Indian mortar, whole spices, and brass tadka tempering"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-[#57534E] text-right">
              Hand-pounded black pepper, mustard seeds, and curry leaves tempered in brass
            </p>
          </motion.div>
        </div>
      </section>

      {/* OUR PASSION & TRADITIONAL COOKING */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1C1917]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 order-2 lg:order-1 relative"
          >
            <div className="pointer-events-none absolute -top-5 -left-5 w-16 z-10 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]" aria-hidden="true">
              <StarAnise />
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-[#1C1917]/12 shadow-[0_24px_48px_-16px_rgba(28,25,23,0.18)] aspect-[4/3] bg-[#F2ECE1]">
              <img
                src="/src/assets/images/about_kitchen_heritage_1795842596157.jpg"
                alt="South Indian kitchen pass with idli steamers, banana leaves, brass sambar vessels, and dosa tawa"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 order-1 lg:order-2"
          >
            <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
              Our Passion & Preparation Philosophy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] text-balance">
              Traditional Vessels, Honest Ingredients, Zero Shortcuts.
            </h2>
            <p className="mt-4 text-[15px] text-[#57534E] leading-relaxed">
              Every morning at 4:30 AM, our kitchen begins soaking tamarind, grating fresh coconuts, and simmering drumstick sambar in heavy brass urulis. Cast-iron tawas are seasoned lightly with gingelly oil so every masala dosa blisters golden-brown without excess grease.
            </p>

            <div className="mt-8 space-y-6">
              {COOKING_PILLARS.map((pillar) => (
                <div key={pillar.number} className="flex gap-4">
                  <span className="font-mono text-xs font-semibold text-[#D95D1E] pt-1 shrink-0 tabular-nums">
                    {pillar.number}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#1C1917]">{pillar.title}</h3>
                    <p className="mt-1 text-sm text-[#57534E] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1C1917]/10">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
            Why Guests Pre-Order With Us
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] text-balance">
            Built Around Freshness, Not Delivery Delays.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_US.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-6 flex flex-col"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F2ECE1] text-[#D95D1E] border border-[#1C1917]/8 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-[#1C1917]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{item.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* SIGNATURE DISHES GALLERY STRIP */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1C1917]/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-1.5">
              Fresh From the Kitchen Pass
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Signature Flavors
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/', 'menu')}
            className="text-sm font-semibold text-[#D95D1E] hover:underline cursor-pointer self-start sm:self-auto"
          >
            View All 9 Dishes →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              img: '/src/assets/images/plate_idli_sambar_1795842041993.jpg',
              title: 'Morning Steamed Idli & Vada',
              note: 'Breakfast · 7:00 AM – 10:30 AM',
            },
            {
              img: '/src/assets/images/plate_south_indian_meals_1795842043554.jpg',
              title: 'Banana Leaf Midday Thali',
              note: 'Lunch · 12:00 PM – 3:00 PM',
            },
            {
              img: '/src/assets/images/dish_filter_coffee_1795842044629.jpg',
              title: 'Brass Davara Filter Coffee',
              note: 'First-Press Chikmagalur Decoction',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 overflow-hidden"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-xs text-[#1E4D33] font-medium">{card.note}</p>
                <h3 className="font-display text-xl font-semibold text-[#1C1917] mt-0.5">
                  {card.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT & RESTAURANT LOCATION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#1C1917]/10">
        <div className="relative bg-[#FBF9F5] rounded-2xl border border-[#1C1917]/10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="pointer-events-none hidden sm:block absolute -top-4 right-8 w-14 opacity-90" aria-hidden="true">
            <CardamomPod />
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
              Visit Our Pickup Counter
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Location & Kitchen Hours
            </h2>
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed max-w-xl">
              Walk straight to our Express Pre-Order Counter beside the main dining courtyard. Parking is available along Cathedral Garden Road for quick 2-minute pickups.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D95D1E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#1C1917]">Restaurant Address</div>
                  <div className="text-[#57534E] mt-0.5">
                    42 Cathedral Garden Road, Mylapore, Chennai, Tamil Nadu 600004
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#D95D1E] shrink-0" aria-hidden="true" />
                  <span className="text-[#1C1917] font-medium tabular-nums">+91 44 2811 4920</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#D95D1E] shrink-0" aria-hidden="true" />
                  <span className="text-[#57534E]">counter@kaverikitchen.in</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F2ECE1] rounded-xl p-6 border border-[#1C1917]/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4D33] mb-4">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Fresh Preparation Service Windows</span>
            </div>
            <dl className="space-y-3 text-sm tabular-nums">
              <div className="flex justify-between pb-2 border-b border-[#1C1917]/10">
                <dt className="font-medium text-[#1C1917]">Breakfast</dt>
                <dd className="text-[#57534E]">7:00 AM – 10:30 AM</dd>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#1C1917]/10">
                <dt className="font-medium text-[#1C1917]">Lunch</dt>
                <dd className="text-[#57534E]">12:00 PM – 3:00 PM</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-[#1C1917]">Dinner</dt>
                <dd className="text-[#57534E]">7:00 PM – 10:00 PM</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => onNavigate('/pre-order')}
              className="mt-6 w-full py-3 px-4 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer"
            >
              Pre-Order for Counter Pickup
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
