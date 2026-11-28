import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  Info,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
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
import {
  ConfirmedPreOrder,
  PaymentMethodKey,
  UpiAppKey,
} from '../types/order';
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

const PAYMENT_OPTIONS: {
  id: PaymentMethodKey;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'upi',
    label: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm',
    icon: Smartphone,
  },
  {
    id: 'card_debit',
    label: 'Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: CreditCard,
  },
  {
    id: 'card_credit',
    label: 'Credit Card',
    subtitle: 'Visa, Mastercard, Amex',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    subtitle: 'All major Indian banks',
    icon: Building2,
  },
];

const UPI_APPS: { id: UpiAppKey; label: string }[] = [
  { id: 'gpay', label: 'Google Pay' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytm', label: 'Paytm' },
];

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `kk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function ensureRazorpayCheckoutLoaded(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return true;
  }
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      setTimeout(() => resolve(Boolean(window.Razorpay)), 3500);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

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
  const [pickupSlot, setPickupSlot] = useState<string>(
    () => generatePickupSlots('breakfast')[2]
  );
  const [freshPrep, setFreshPrep] = useState<boolean>(true);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('upi');
  const [upiApp, setUpiApp] = useState<UpiAppKey>('gpay');
  const [gatewayConfigured, setGatewayConfigured] = useState<boolean | null>(null);

  const [paymentStage, setPaymentStage] = useState<
    'idle' | 'creating' | 'checkout_open' | 'verifying'
  >('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [cancelledNotice, setCancelledNotice] = useState<string>('');

  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const paymentCompletedRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && data && typeof data.configured === 'boolean') {
          setGatewayConfigured(data.configured);
        }
      })
      .catch(() => {
        // Ignore network failure on config precheck
      });
    return () => {
      active = false;
    };
  }, []);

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
  const chosenDate = dateOptions.find((d) => d.value === pickupDate) ?? dateOptions[0];
  const selectedWindow = MEAL_WINDOWS[mealPeriod];
  const isBusy = paymentStage !== 'idle';

  const handlePayAndConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    setErrorMsg('');
    setCancelledNotice('');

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

    setPaymentStage('creating');
    paymentCompletedRef.current = false;

    try {
      const sdkReady = await ensureRazorpayCheckoutLoaded();
      if (!sdkReady || !window.Razorpay) {
        setErrorMsg(
          'Unable to load Razorpay Checkout. Please check your internet connection and retry.'
        );
        setPaymentStage('idle');
        return;
      }

      const createRes = await fetch('/api/payments/create-order', {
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
          paymentMethod,
          upiApp: paymentMethod === 'upi' ? upiApp : undefined,
          idempotencyKey: idempotencyKeyRef.current,
          items: cartItems.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });

      const createData = (await createRes.json()) as {
        alreadyPaid?: boolean;
        order?: ConfirmedPreOrder;
        keyId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        orderNumber?: string;
        paymentMethodLabel?: string;
        error?: string;
        code?: string;
      };

      if (createData.alreadyPaid && createData.order) {
        onOrderConfirmed(createData.order);
        return;
      }

      if (!createRes.ok || !createData.razorpayOrderId || !createData.keyId) {
        if (createData.code === 'RAZORPAY_NOT_CONFIGURED') {
          setGatewayConfigured(false);
        }
        setErrorMsg(
          createData.error || 'Could not initiate online payment. Please try again.'
        );
        setPaymentStage('idle');
        return;
      }

      const currentRazorpayOrderId = createData.razorpayOrderId;
      setPaymentStage('checkout_open');

      const preferredMethodFlag =
        paymentMethod === 'upi'
          ? { upi: true, card: true, netbanking: true, wallet: false }
          : paymentMethod === 'netbanking'
          ? { netbanking: true, upi: true, card: true, wallet: false }
          : { card: true, upi: true, netbanking: true, wallet: false };

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise ?? subtotal * 100,
        currency: createData.currency ?? 'INR',
        name: 'Kaveri Kitchen',
        description: `Pre-Order ${createData.orderNumber ?? ''} · Counter Pickup ${pickupSlot}`,
        order_id: currentRazorpayOrderId,
        prefill: {
          name: customerName.trim(),
          contact: customerPhone.trim(),
        },
        notes: {
          orderNumber: createData.orderNumber ?? '',
          pickupSlot,
          mealPeriod,
          preferredMethod: createData.paymentMethodLabel ?? paymentMethod,
        },
        method: preferredMethodFlag,
        theme: {
          color: '#D95D1E',
        },
        modal: {
          escape: true,
          backdropclose: false,
          ondismiss: () => {
            if (paymentCompletedRef.current) return;
            fetch('/api/payments/cancel', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ razorpayOrderId: currentRazorpayOrderId }),
            }).catch(() => {});
            idempotencyKeyRef.current = createIdempotencyKey();
            setPaymentStage('idle');
            setCancelledNotice(
              'Payment was cancelled before completion. No order was placed and your tray is still saved—click Pay & Confirm Order to retry.'
            );
          },
        },
        handler: async (response) => {
          paymentCompletedRef.current = true;
          setPaymentStage('verifying');
          setErrorMsg('');
          setCancelledNotice('');

          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              order?: ConfirmedPreOrder;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.order) {
              idempotencyKeyRef.current = createIdempotencyKey();
              setErrorMsg(
                verifyData.error ||
                  'Payment signature could not be verified. Order was not confirmed.'
              );
              setPaymentStage('idle');
              return;
            }

            onOrderConfirmed(verifyData.order);
          } catch {
            setErrorMsg(
              'Network error while verifying payment signature with our server. Please check Order Status or try again.'
            );
            setPaymentStage('idle');
          }
        },
      });

      rzp.on('payment.failed', (failure) => {
        paymentCompletedRef.current = true;
        const reason =
          failure?.error?.description ||
          failure?.error?.reason ||
          'Transaction was declined by the bank or UPI app.';
        const failedPaymentId = failure?.error?.metadata?.payment_id ?? '';

        fetch('/api/payments/fail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpayOrderId: currentRazorpayOrderId,
            razorpayPaymentId: failedPaymentId,
            reason,
          }),
        }).catch(() => {});

        idempotencyKeyRef.current = createIdempotencyKey();
        setPaymentStage('idle');
        setErrorMsg(
          `Payment failed: ${reason} No order was placed—you can retry or choose a different payment method.`
        );
      });

      rzp.open();
    } catch {
      setErrorMsg('Network error while connecting to payment service. Please try again.');
      setPaymentStage('idle');
    }
  };

  return (
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div
        className="pointer-events-none hidden lg:block absolute top-8 -left-10 w-24 opacity-85 drop-shadow-[0_12px_16px_rgba(28,25,23,0.16)]"
        aria-hidden="true"
      >
        <CurryLeafSprig />
      </div>
      <div
        className="pointer-events-none hidden lg:block absolute top-20 -right-8 w-20 opacity-85 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]"
        aria-hidden="true"
      >
        <DriedRedChilli className="rotate-12" />
      </div>
      <div
        className="pointer-events-none hidden lg:block bottom-12 -left-6 w-14 opacity-80 absolute"
        aria-hidden="true"
      >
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
            Counter Pickup Only · Pay Online Before Pickup
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1C1917] text-balance">
            Pre-Order &amp; Online Payment
          </h1>
          <p className="mt-2.5 text-[15px] text-[#57534E] max-w-2xl">
            Select your South Indian dishes, pick your 15-minute pickup window, and complete payment online so our kitchen starts cooking fresh for your arrival.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1E4D33] shrink-0">
          <Store className="w-4 h-4" aria-hidden="true" />
          <span>42 Cathedral Garden Rd · Express Counter</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Food Selection + Order Summary */}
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

          {/* Order Summary */}
          <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-5 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C1917]/10">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Order Summary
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
                <span>Pickup Window</span>
                <span className="font-medium text-[#1C1917] tabular-nums">
                  {chosenDate.label} · {pickupSlot}
                </span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Eco Banana-Leaf Packaging</span>
                <span>Included</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1917] pt-1">
                <span>Total to Pay Online</span>
                <span className="text-[#D95D1E] tabular-nums">₹{subtotal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pickup Schedule, Guest Info, Payment Options & Razorpay Pay CTA */}
        <form
          onSubmit={handlePayAndConfirm}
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

          {/* 4. Fresh Preparation & Guest Details */}
          <div className="space-y-4">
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

          {/* 5. Online Payment Method Selection (Razorpay) */}
          <div className="pt-2 border-t border-[#1C1917]/10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E4D33]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>04. Select Online Payment Method</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#57534E]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1E4D33]" aria-hidden="true" />
                <span>Powered by Razorpay</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPaymentMethod(option.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#F2ECE1] border-[#D95D1E] ring-1 ring-[#D95D1E] text-[#1C1917]'
                        : 'bg-white border-[#1C1917]/12 text-[#1C1917] hover:border-[#D95D1E]/50'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#D95D1E] text-white'
                          : 'bg-[#F2ECE1] text-[#57534E]'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1C1917]">{option.label}</div>
                      <div className="text-[11px] text-[#57534E] leading-snug">
                        {option.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="mt-3 p-3 rounded-lg bg-[#F2ECE1] border border-[#1C1917]/8">
                <div className="text-[11px] font-medium text-[#57534E] mb-2">
                  Preferred UPI App
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {UPI_APPS.map((app) => {
                    const active = upiApp === app.id;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setUpiApp(app.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1E4D33] text-white border-[#1E4D33]'
                            : 'bg-white text-[#1C1917] border-[#1C1917]/12 hover:border-[#1E4D33]/40'
                        }`}
                      >
                        {app.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="mt-3 text-[11px] text-[#57534E] leading-relaxed">
              Payment is completed securely inside Razorpay&apos;s official encrypted checkout. Card details and bank credentials are never collected or stored by Kaveri Kitchen.
            </p>
          </div>

          {gatewayConfigured === false && (
            <div className="p-3.5 rounded-lg bg-[#F2ECE1] border border-[#D95D1E]/30 flex items-start gap-2.5 text-xs text-[#1C1917]">
              <Info className="w-4 h-4 text-[#D95D1E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Razorpay keys (<code className="font-mono">RAZORPAY_KEY_ID</code> and{' '}
                <code className="font-mono">RAZORPAY_KEY_SECRET</code>) are not configured on the server yet. Add them in your environment secrets to complete live Razorpay checkout.
              </span>
            </div>
          )}

          {cancelledNotice && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-[#F2ECE1] border border-[#D95D1E]/35 flex items-start gap-2.5 text-xs text-[#1C1917]"
            >
              <AlertCircle className="w-4 h-4 text-[#D95D1E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{cancelledNotice}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#B91C1C]/25 flex items-start gap-2.5 text-xs font-medium text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Pay & Confirm Order */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#57534E]">
              Pickup at <strong className="text-[#1C1917] tabular-nums">{pickupSlot}</strong> ·{' '}
              <span className="text-[#D95D1E] font-semibold tabular-nums">₹{subtotal}</span> online
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] disabled:opacity-60 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F5]"
            >
              {isBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {paymentStage === 'creating'
                  ? 'Creating Payment Order...'
                  : paymentStage === 'checkout_open'
                  ? 'Complete Payment in Razorpay...'
                  : paymentStage === 'verifying'
                  ? 'Verifying Payment...'
                  : `Pay ₹${subtotal} & Confirm Order`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
