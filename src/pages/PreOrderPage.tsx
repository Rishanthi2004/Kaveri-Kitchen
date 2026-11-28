import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Minus,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import {
  MEAL_WINDOWS,
  MENU_ITEMS,
  MealPeriod,
  MenuCategory,
  generatePickupSlots,
  getUpcomingPickupDates,
} from '../data/menuData';
import { ConfirmedPreOrder } from '../types/order';
import {
  CardamomPod,
  CurryLeafSprig,
  DriedRedChilli,
} from '../components/FloatingIngredients';

interface PreOrderPageProps {
  cart: Record<string, number>;
  onAdd: (dishId: string) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onOrderConfirmed: (order: ConfirmedPreOrder) => void;
}

const FILTER_TABS: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'beverage', label: 'Coffee' },
];

function getSlotPrepLeadTime(slotStr: string): string {
  const [timePart, meridiem] = slotStr.split(' ');
  const [hStr, mStr] = timePart.split(':');
  let hours24 = parseInt(hStr, 10);
  if (meridiem === 'PM' && hours24 !== 12) hours24 += 12;
  if (meridiem === 'AM' && hours24 === 12) hours24 = 0;
  const totalMins = hours24 * 60 + parseInt(mStr, 10) - 15;
  const prepH24 = Math.floor(totalMins / 60);
  const prepM = totalMins % 60;
  const nextMeridiem = prepH24 >= 12 ? 'PM' : 'AM';
  const h12 = prepH24 % 12 === 0 ? 12 : prepH24 % 12;
  return `${h12}:${prepM.toString().padStart(2, '0')} ${nextMeridiem}`;
}

export function PreOrderPage({
  cart,
  onAdd,
  onUpdateQty,
  onOrderConfirmed,
}: PreOrderPageProps) {
  const prefersReduced = useReducedMotion();
  const dateOptions = useMemo(() => getUpcomingPickupDates(), []);

  const [menuFilter, setMenuFilter] = useState<MenuCategory>('all');
  const [mealPeriod, setMealPeriod] = useState<MealPeriod>('breakfast');
  const [pickupDate, setPickupDate] = useState<string>(dateOptions[0].value);
  const slots = useMemo(() => generatePickupSlots(mealPeriod), [mealPeriod]);
  const [pickupSlot, setPickupSlot] = useState<string>(() => generatePickupSlots('breakfast')[2]);
  const [freshPrep, setFreshPrep] = useState<boolean>(true);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleMealPeriodChange = (period: MealPeriod) => {
    setMealPeriod(period);
    const nextSlots = generatePickupSlots(period);
    setPickupSlot(nextSlots[2] ?? nextSlots[0]);
  };

  const visibleDishes =
    menuFilter === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter(
          (item) =>
            item.category === menuFilter ||
            (menuFilter !== 'beverage' &&
              item.mealPeriods.includes(menuFilter as MealPeriod) &&
              item.category !== 'beverage')
        );

  const cartItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({
      ...item,
      quantity: cart[item.id],
    }));
  }, [cart]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg('Please select at least one South Indian dish to pre-order.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name for counter pickup identification.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid mobile number for pickup updates.');
      return;
    }

    const chosenDate = dateOptions.find((d) => d.value === pickupDate) ?? dateOptions[0];
    setSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          mealPeriod,
          pickupDateValue: chosenDate.value,
          pickupDateLabel: `${chosenDate.label} (${chosenDate.sublabel})`,
          pickupSlot,
          freshPrepBeforePickup: freshPrep,
          specialInstructions: specialInstructions.trim(),
          items: cartItems.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });

      const data = (await response.json()) as { order?: ConfirmedPreOrder; error?: string };
      if (!response.ok || !data.order) {
        setErrorMsg(data.error || 'Could not confirm your order. Please try again.');
        setSubmitting(false);
        return;
      }

      onOrderConfirmed(data.order);
    } catch {
      setErrorMsg('Network error while saving your pre-order. Please try again.');
      setSubmitting(false);
    }
  };

  const selectedWindow = MEAL_WINDOWS[mealPeriod];

  return (
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="pointer-events-none hidden lg:block absolute top-8 -left-10 w-24 opacity-85 drop-shadow-[0_12px_16px_rgba(28,25,23,0.16)]" aria-hidden="true">
        <CurryLeafSprig />
      </div>
      <div className="pointer-events-none hidden lg:block absolute top-20 -right-8 w-20 opacity-85 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]" aria-hidden="true">
        <DriedRedChilli className="rotate-12" />
      </div>
      <div className="pointer-events-none hidden lg:block bottom-12 -left-6 w-14 opacity-80 absolute" aria-hidden="true">
        <CardamomPod />
      </div>

      {/* Page Header */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
      >
        <div>
          <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
            Counter Pickup Only · Fresh Preparation
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1C1917] text-balance">
            Pre-Order Your Fresh Pickup
          </h1>
          <p className="mt-2.5 text-[15px] text-[#57534E] max-w-2xl">
            Select your dishes, choose Breakfast, Lunch, or Dinner, pick an available 15-minute slot, and we will prepare everything fresh right before you arrive.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1E4D33] shrink-0">
          <Store className="w-4 h-4" aria-hidden="true" />
          <span>42 Cathedral Garden Rd · Express Counter</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Food Selection + Cart Summary */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1C1917]/10">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Select Dishes
              </h2>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE1] rounded-lg border border-[#1C1917]/8">
                {FILTER_TABS.map((tab) => {
                  const active = menuFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMenuFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="divide-y divide-[#1C1917]/8 mt-2">
              {visibleDishes.map((dish) => {
                const qty = cart[dish.id] ?? 0;
                return (
                  <li key={dish.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover border border-[#1C1917]/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#1C1917] truncate">
                          {dish.name}
                        </h3>
                        <p className="text-xs text-[#57534E] tabular-nums">
                          <span className="text-[#1C1917] font-semibold">₹{dish.price}</span> · {dish.dietary} · {dish.prepMinutes}m prep
                        </p>
                      </div>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAdd(dish.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#D95D1E] hover:text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 bg-[#1E4D33] text-white rounded-lg px-2 py-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(dish.id, -1)}
                          aria-label={`Decrease quantity of ${dish.name}`}
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/15 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(dish.id, 1)}
                          aria-label={`Increase quantity of ${dish.name}`}
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/15 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Cart Summary */}
          <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C1917]/10">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Cart Summary
              </h2>
              <span className="text-xs text-[#57534E] tabular-nums">
                {totalCount} {totalCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            {cartItems.length === 0 ? (
              <p className="py-5 text-sm text-[#57534E]">
                No dishes selected yet. Tap <strong className="text-[#1C1917]">Add</strong> beside any dish above to start your pre-order.
              </p>
            ) : (
              <ul className="divide-y divide-[#1C1917]/8 mt-2">
                {cartItems.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium text-[#1C1917]">{item.name}</span>
                      <span className="text-xs text-[#57534E] ml-2 tabular-nums">
                        × {item.quantity}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-semibold text-[#1C1917] tabular-nums">
                        ₹{item.price * item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -item.quantity)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="text-[#57534E] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 pt-4 border-t border-[#1C1917]/10 space-y-2 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Eco Banana-Leaf Packaging</span>
                <span>Included</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1917] pt-1">
                <span>Total (Pay at Counter)</span>
                <span className="text-[#D95D1E] tabular-nums">₹{subtotal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pickup Schedule, Meal Type, Instructions & Confirm Order */}
        <form
          onSubmit={handleConfirmOrder}
          className="lg:col-span-6 bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-6 sm:p-8 space-y-7"
        >
          {/* 1. Meal Type */}
          <div>
            <label className="block text-xs font-semibold tracking-wide text-[#1E4D33] mb-3">
              01. Meal Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['breakfast', 'lunch', 'dinner'] as MealPeriod[]).map((period) => {
                const cfg = MEAL_WINDOWS[period];
                const active = mealPeriod === period;
                return (
                  <button
                    key={period}
                    type="button"
                    onClick={() => handleMealPeriodChange(period)}
                    className={`text-left p-3.5 rounded-lg border transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#1E4D33] text-white border-[#1E4D33] shadow-sm'
                        : 'bg-white text-[#1C1917] border-[#1C1917]/12 hover:border-[#D95D1E]/50'
                    }`}
                  >
                    <div className="text-sm font-semibold">{cfg.label}</div>
                    <div
                      className={`text-xs mt-0.5 tabular-nums ${
                        active ? 'text-white/90' : 'text-[#57534E]'
                      }`}
                    >
                      {cfg.hoursLabel}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[#57534E]">{selectedWindow.kitchenNote}</p>
          </div>

          {/* 2. Pickup Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4D33] mb-3">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>02. Pickup Date</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {dateOptions.map((d) => {
                const active = pickupDate === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setPickupDate(d.value)}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#F2ECE1] border-[#D95D1E] ring-1 ring-[#D95D1E] text-[#1C1917]'
                        : 'bg-white border-[#1C1917]/12 text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#1C1917]">{d.label}</div>
                    <div className="text-[11px] tabular-nums">{d.sublabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Available 15-Minute Slots */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4D33]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>03. Available 15-Minute Pickup Slots</span>
              </label>
              <span className="text-xs text-[#57534E] tabular-nums">
                {slots.length} slots · {selectedWindow.label}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {slots.map((slot) => {
                const active = pickupSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPickupSlot(slot)}
                    className={`px-2 py-2 text-xs font-medium rounded-md border tabular-nums transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#D95D1E] text-white border-[#D95D1E]'
                        : 'bg-white text-[#1C1917] border-[#1C1917]/15 hover:border-[#D95D1E]/60'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Fresh Preparation Before Pickup */}
          <div className="p-4 rounded-lg bg-[#F2ECE1] border border-[#1C1917]/10 flex items-start gap-3">
            <input
              id="page-fresh-prep-toggle"
              type="checkbox"
              checked={freshPrep}
              onChange={(e) => setFreshPrep(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#1C1917]/30 accent-[#1E4D33] cursor-pointer"
            />
            <label htmlFor="page-fresh-prep-toggle" className="cursor-pointer flex-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                <Flame className="w-4 h-4 text-[#D95D1E]" aria-hidden="true" />
                <span>Fresh Preparation Before Pickup</span>
              </div>
              <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                {freshPrep
                  ? `Kitchen starts preparing your food fresh at ${getSlotPrepLeadTime(
                      pickupSlot
                    )} so it is piping hot at ${pickupSlot}.`
                  : 'Standard batch preparation for your chosen pickup slot.'}
              </p>
            </label>
          </div>

          {/* 5. Special Instructions & Guest Details */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="page-special-instructions"
                className="block text-xs font-medium text-[#1C1917] mb-1.5"
              >
                Special Instructions (Optional)
              </label>
              <textarea
                id="page-special-instructions"
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g., Less spice in salna, extra coconut chutney, crisp ghee roast dosa"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="page-guest-name"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Pickup Name
                </label>
                <input
                  id="page-guest-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Krishnan"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
                />
              </div>

              <div>
                <label
                  htmlFor="page-guest-phone"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  Mobile Number
                </label>
                <input
                  id="page-guest-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98400 12345"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {errorMsg}
            </p>
          )}

          {/* Confirm Order */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#57534E]">
              Pickup at <strong className="text-[#1C1917] tabular-nums">{pickupSlot}</strong> ·{' '}
              <span className="text-[#D95D1E] font-semibold tabular-nums">₹{subtotal}</span> total
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] disabled:opacity-60 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F5]"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{submitting ? 'Saving Order...' : 'Confirm Order'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
