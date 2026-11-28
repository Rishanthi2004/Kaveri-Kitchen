import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { MEAL_WINDOWS } from '../data/menuData';
import { ConfirmedPreOrder, ORDER_STATUS_STAGES } from '../types/order';
import { AppRoute } from '../components/Navbar';
import {
  CardamomPod,
  CurryLeafSprig,
  DriedRedChilli,
} from '../components/FloatingIngredients';

interface OrderStatusPageProps {
  initialOrder: ConfirmedPreOrder | null;
  orderIdFromUrl: string | null;
  onOrderUpdated: (order: ConfirmedPreOrder) => void;
  onNavigate: (route: AppRoute, hash?: string) => void;
}

const STAGE_ICONS = [
  ShieldCheck,
  ClipboardCheck,
  ChefHat,
  ShoppingBag,
  PackageCheck,
];

export function OrderStatusPage({
  initialOrder,
  orderIdFromUrl,
  onOrderUpdated,
  onNavigate,
}: OrderStatusPageProps) {
  const prefersReduced = useReducedMotion();

  const [activeOrder, setActiveOrder] = useState<ConfirmedPreOrder | null>(initialOrder);
  const [recentOrders, setRecentOrders] = useState<ConfirmedPreOrder[]>([]);
  const [query, setQuery] = useState<string>(
    orderIdFromUrl ?? initialOrder?.orderNumber ?? ''
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function loadFromBackend() {
      setLoading(true);
      try {
        const listRes = await fetch('/api/orders');
        if (listRes.ok) {
          const listData = (await listRes.json()) as { orders?: ConfirmedPreOrder[] };
          if (!cancelled && Array.isArray(listData.orders)) {
            setRecentOrders(listData.orders);
            if (!orderIdFromUrl && !initialOrder && listData.orders.length > 0) {
              setActiveOrder(listData.orders[0]);
              setQuery(listData.orders[0].orderNumber);
            }
          }
        }

        const targetId = orderIdFromUrl || initialOrder?.orderNumber;
        if (targetId) {
          const res = await fetch(`/api/orders/${encodeURIComponent(targetId)}`);
          if (res.ok) {
            const data = (await res.json()) as { order?: ConfirmedPreOrder };
            if (!cancelled && data.order) {
              setActiveOrder(data.order);
              setQuery(data.order.orderNumber);
              onOrderUpdated(data.order);
            }
          }
        }
      } catch {
        // Fallback to initialOrder
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadFromBackend();
    return () => {
      cancelled = true;
    };
  }, [orderIdFromUrl]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchError('Please enter your Order ID (e.g. KK-2048) or mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/orders?query=${encodeURIComponent(trimmed)}`);
      const data = (await res.json()) as { orders?: ConfirmedPreOrder[] };
      const matched = data.orders?.[0];
      if (!matched) {
        setSearchError(
          `No paid pre-order found matching "${trimmed}". Check your Order ID or try sample order KK-2048.`
        );
      } else {
        setActiveOrder(matched);
        onOrderUpdated(matched);
      }
    } catch {
      setSearchError('Unable to reach the kitchen server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusMutation = async (action: 'advance' | 'reset') => {
    if (!activeOrder) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(activeOrder.orderNumber)}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { order?: ConfirmedPreOrder };
        if (data.order) {
          setActiveOrder(data.order);
          onOrderUpdated(data.order);
          setRecentOrders((prev) =>
            prev.map((o) => (o.orderNumber === data.order!.orderNumber ? data.order! : o))
          );
        }
      }
    } finally {
      setUpdatingStatus(false);
    }
  };

  const currentStage = activeOrder
    ? Math.min(ORDER_STATUS_STAGES.length - 1, Math.max(0, activeOrder.statusIndex))
    : 0;
  const progressPercent = (currentStage / (ORDER_STATUS_STAGES.length - 1)) * 100;

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div
        className="pointer-events-none hidden lg:block absolute top-8 -left-16 w-24 opacity-85 drop-shadow-[0_10px_14px_rgba(28,25,23,0.14)]"
        aria-hidden="true"
      >
        <CurryLeafSprig />
      </div>
      <div
        className="pointer-events-none hidden lg:block absolute top-24 -right-12 w-20 opacity-85 drop-shadow-[0_10px_14px_rgba(28,25,23,0.14)]"
        aria-hidden="true"
      >
        <DriedRedChilli className="rotate-12" />
      </div>
      <div
        className="pointer-events-none hidden lg:block absolute bottom-12 -left-10 w-14 opacity-80"
        aria-hidden="true"
      >
        <CardamomPod />
      </div>

      {/* Page Heading */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8"
      >
        <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
          Express Counter Pickup · Verified Online Pre-Order
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1C1917] text-balance">
          Order Confirmation &amp; Status
        </h1>
        <p className="mt-2.5 text-[15px] text-[#57534E] max-w-2xl">
          Track your paid pre-order from payment confirmation through fresh kitchen preparation and pickup.
        </p>
      </motion.div>

      {/* Lookup Bar */}
      <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-5 sm:p-6 mb-8">
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Enter Order ID or phone number"
              placeholder="Enter Order ID (e.g. KK-2048) or Phone Number"
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>Track Order</span>
          </button>
        </form>

        {searchError && (
          <p role="alert" className="mt-3 text-xs font-medium text-[#B91C1C]">
            {searchError}
          </p>
        )}

        {recentOrders.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[#1C1917]/8 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#57534E]">Confirmed Orders:</span>
            {recentOrders.slice(0, 4).map((o) => {
              const isSelected = activeOrder?.orderNumber === o.orderNumber;
              return (
                <button
                  key={o.orderNumber}
                  type="button"
                  onClick={() => {
                    setQuery(o.orderNumber);
                    setSearchError('');
                    setActiveOrder(o);
                    onOrderUpdated(o);
                  }}
                  className={`px-2.5 py-1 rounded-md font-mono transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#D95D1E] text-white'
                      : 'bg-[#F2ECE1] text-[#1C1917] hover:bg-[#E7DFD1]'
                  }`}
                >
                  {o.orderNumber} · {o.customerName.split(' ')[0]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Order Display */}
      {activeOrder && (
        <motion.div
          key={activeOrder.orderNumber}
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Confirmed Paid Banner (Stages 0, 1, 2) */}
          {currentStage < 3 && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="rounded-xl bg-[#F2ECE1] border border-[#1E4D33]/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#1E4D33] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug">
                    Payment successful! Your order is confirmed and we are preparing your food fresh.
                  </p>
                  <p className="text-xs sm:text-sm text-[#57534E] mt-1 tabular-nums">
                    Estimated ready time:{' '}
                    <strong className="text-[#1E4D33]">{activeOrder.estimatedReadyTime}</strong> · Pickup slot{' '}
                    {activeOrder.pickupSlot}
                  </p>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-white text-[#1E4D33] border border-[#1E4D33]/20 self-start sm:self-center shrink-0 tabular-nums">
                {activeOrder.orderNumber}
              </span>
            </motion.div>
          )}

          {/* Ready for Pickup Banner (Stage 3) */}
          {currentStage === 3 && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="rounded-xl bg-[#1E4D33] text-white p-5 sm:p-6 shadow-[0_18px_36px_-14px_rgba(30,77,51,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <ShoppingBag className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-semibold leading-snug">
                    Your food is freshly prepared! Please visit the restaurant and collect your order.
                  </p>
                  <p className="text-xs sm:text-sm text-white/90 mt-1">
                    Present Order ID{' '}
                    <span className="font-mono font-semibold">{activeOrder.orderNumber}</span> at the Express Pickup Counter · 42 Cathedral Garden Road.
                  </p>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-white text-[#1E4D33] self-start sm:self-center shrink-0 tabular-nums">
                {activeOrder.orderNumber}
              </span>
            </motion.div>
          )}

          {/* Collected Banner (Stage 4) */}
          {currentStage === 4 && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="rounded-xl bg-[#F2ECE1] border border-[#1E4D33]/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#1E4D33] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <PackageCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug">
                    Order collected! Enjoy every bite of your fresh South Indian meal.
                  </p>
                  <p className="text-xs sm:text-sm text-[#57534E] mt-1 tabular-nums">
                    Order ID <span className="font-mono font-semibold">{activeOrder.orderNumber}</span> · Paid online via {activeOrder.paymentMethod}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Main Order Card */}
          <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#1C1917]/10">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#57534E] mb-2">
                  <span className="font-mono font-semibold text-[#D95D1E] tabular-nums">
                    Order ID: {activeOrder.orderNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeOrder.customerName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeOrder.customerPhone}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                  {ORDER_STATUS_STAGES[currentStage].title}
                </h2>
                <p className="mt-1.5 text-sm text-[#57534E]">
                  {ORDER_STATUS_STAGES[currentStage].description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={updatingStatus || currentStage >= ORDER_STATUS_STAGES.length - 1}
                  onClick={() => handleStatusMutation('advance')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1E4D33] hover:bg-[#173D28] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {currentStage >= ORDER_STATUS_STAGES.length - 1
                    ? 'Collected'
                    : 'Advance Kitchen Stage'}
                </button>
                {currentStage > 1 && (
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleStatusMutation('reset')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] bg-[#F2ECE1] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Key Receipt & Schedule Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 py-6 border-b border-[#1C1917]/10">
              <div>
                <div className="text-xs text-[#57534E] mb-1">Payment Status &amp; Method</div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded bg-[#1E4D33] text-white">
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>{activeOrder.paymentStatus}</span>
                  </span>
                  <span className="text-sm font-semibold text-[#1C1917]">
                    {activeOrder.paymentMethod}
                  </span>
                </div>
                <div className="text-xs text-[#57534E] mt-1 font-mono tabular-nums truncate">
                  Txn: {activeOrder.paymentTransactionId}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#57534E] mb-1">Total Amount Paid</div>
                <div className="text-lg font-semibold text-[#1C1917] tabular-nums flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#D95D1E]" aria-hidden="true" />
                  <span>₹{activeOrder.totalAmount}</span>
                </div>
                <div className="text-xs text-[#1E4D33] mt-0.5 tabular-nums">
                  Verified online at {activeOrder.paidAt}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#57534E] mb-1">Pickup Date &amp; Time</div>
                <div className="text-sm font-semibold text-[#1C1917] tabular-nums flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D95D1E]" aria-hidden="true" />
                  <span>
                    {activeOrder.pickupDateLabel} · {activeOrder.pickupSlot}
                  </span>
                </div>
                <div className="text-xs text-[#1E4D33] mt-0.5">
                  {MEAL_WINDOWS[activeOrder.mealPeriod].label} · Counter Pickup
                </div>
              </div>

              <div>
                <div className="text-xs text-[#57534E] mb-1">Estimated Ready Time</div>
                <div className="text-sm font-semibold text-[#1C1917] tabular-nums">
                  {activeOrder.estimatedReadyTime}
                </div>
                <div className="text-xs text-[#57534E] mt-0.5 tabular-nums">
                  ~{activeOrder.estimatedPrepMinutes} mins fresh prep
                </div>
              </div>
            </div>

            {/* Animated 5-Stage Progress Tracker */}
            <div className="py-8 border-b border-[#1C1917]/10">
              <div className="hidden md:block relative mb-6">
                <div className="h-1.5 bg-[#E7DFD1] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full bg-gradient-to-r from-[#1E4D33] to-[#D95D1E] rounded-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
                {ORDER_STATUS_STAGES.map((stage, idx) => {
                  const Icon = STAGE_ICONS[idx];
                  const isCompleted = idx < currentStage;
                  const isCurrent = idx === currentStage;
                  const isHighlighted = isCompleted || isCurrent;

                  return (
                    <motion.div
                      key={stage.key}
                      initial={false}
                      animate={{
                        opacity: isHighlighted ? 1 : 0.45,
                        y: isCurrent && !prefersReduced ? -2 : 0,
                      }}
                      transition={{ duration: 0.25 }}
                      className="flex md:flex-col items-start gap-3"
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isCompleted
                            ? 'bg-[#1E4D33] text-white'
                            : isCurrent
                            ? 'bg-[#D95D1E] text-white ring-4 ring-[#D95D1E]/20'
                            : 'bg-[#F2ECE1] text-[#57534E] border border-[#1C1917]/10'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-[#57534E] tabular-nums">
                          0{idx + 1}. {isCurrent ? 'In Progress' : isCompleted ? 'Completed' : 'Upcoming'}
                        </div>
                        <h3 className="text-sm font-semibold text-[#1C1917] mt-0.5">
                          {stage.title}
                        </h3>
                        <p className="text-xs text-[#57534E] leading-relaxed mt-1">
                          {stage.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Ordered Food Items & Quantities */}
            <div className="pt-6">
              <h3 className="text-xs font-semibold tracking-wide text-[#1E4D33] mb-4">
                Ordered Food Items &amp; Quantities
              </h3>
              <ul className="divide-y divide-[#1C1917]/8">
                {activeOrder.items.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-[#F2ECE1] text-[#1C1917] text-xs font-semibold flex items-center justify-center tabular-nums">
                        {item.quantity}×
                      </span>
                      <span className="font-medium text-[#1C1917]">{item.name}</span>
                    </div>
                    <span className="font-semibold text-[#1C1917] tabular-nums">
                      ₹{item.price * item.quantity}
                    </span>
                  </li>
                ))}
              </ul>

              {activeOrder.specialInstructions && (
                <div className="mt-4 p-3.5 rounded-lg bg-[#F2ECE1] text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1C1917]">Special Instructions: </span>
                  {activeOrder.specialInstructions}
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-[#1C1917]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <MapPin className="w-4 h-4 text-[#D95D1E] shrink-0" aria-hidden="true" />
                  <span>Pickup Counter: 42 Cathedral Garden Road, Mylapore, Chennai</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/', 'menu')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#E7DFD1] border border-[#1C1917]/12 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back to Menu</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/pre-order')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
                    <span>Pre-Order Again</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
