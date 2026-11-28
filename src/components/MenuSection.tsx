import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { MENU_ITEMS, MenuCategory, MenuItem } from '../data/menuData';
import { DishVisual } from './DishVisual';

interface MenuSectionProps {
  cart: Record<string, number>;
  onAdd: (dishId: string) => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onJumpToPreOrder: () => void;
}

const CATEGORY_TABS: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Dishes' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'beverage', label: 'Filter Coffee' },
];

export function MenuSection({
  cart,
  onAdd,
  onUpdateQty,
  onJumpToPreOrder,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('all');
  const prefersReduced = useReducedMotion();

  const filteredItems =
    selectedCategory === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter(
          (item) =>
            item.category === selectedCategory ||
            (selectedCategory !== 'beverage' &&
              item.mealPeriods.includes(selectedCategory as 'breakfast' | 'lunch' | 'dinner') &&
              item.category !== 'beverage')
        );

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);

  return (
    <section
      id="menu"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-[#1C1917]/10"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
            Stone-Ground Batter · Heirloom Spices
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1C1917] text-balance">
            Authentic South Indian Menu
          </h2>
          <p className="mt-2.5 text-[15px] text-[#57534E] max-w-xl">
            Every dish is prepared fresh for your chosen 15-minute pickup slot. Add items below and continue to Pre-Order.
          </p>
        </div>

        {/* Interactive Category Filter Segmented Bar */}
        <div
          role="tablist"
          aria-label="Filter menu by meal"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2ECE1] rounded-lg border border-[#1C1917]/8 self-start md:self-auto"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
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

      {/* 2-Column Mobile / 3-Column Desktop Product Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-8">
        {filteredItems.map((item, idx) => (
          <MenuCard
            key={item.id}
            item={item}
            index={idx}
            quantity={cart[item.id] ?? 0}
            prefersReduced={Boolean(prefersReduced)}
            onAdd={() => onAdd(item.id)}
            onIncrement={() => onUpdateQty(item.id, 1)}
            onDecrement={() => onUpdateQty(item.id, -1)}
          />
        ))}
      </div>

      {/* Subtle Proceed Prompt when Tray has items */}
      {totalItems > 0 && (
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-[#F2ECE1] rounded-xl border border-[#1C1917]/10">
          <div className="text-sm text-[#1C1917]">
            <span className="font-semibold tabular-nums">{totalItems}</span>{' '}
            {totalItems === 1 ? 'dish' : 'dishes'} ready in your pickup tray. Choose your meal window and 15-minute pickup slot next.
          </div>
          <button
            type="button"
            onClick={onJumpToPreOrder}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            Continue to Pre-Order
          </button>
        </div>
      )}
    </section>
  );
}

interface MenuCardProps {
  item: MenuItem;
  index: number;
  quantity: number;
  prefersReduced: boolean;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}

function MenuCard({
  item,
  index,
  quantity,
  prefersReduced,
  onAdd,
  onIncrement,
  onDecrement,
}: MenuCardProps) {
  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: prefersReduced ? 0 : Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(28,25,23,0.16)]"
    >
      {/* Dish Image: compact 4:3 on mobile, 1:1 on desktop */}
      <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden border-b border-[#1C1917]/8">
        <DishVisual item={item} />
      </div>

      {/* Card Content */}
      <div className="flex-1 flex flex-col p-2.5 sm:p-5">
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#57534E] mb-0.5 sm:mb-1 truncate">
          <span className="capitalize font-medium text-[#1E4D33]">
            {item.category === 'beverage' ? 'All Day' : item.category}
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline">{item.dietary}</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline tabular-nums">{item.prepMinutes}m fresh prep</span>
        </div>

        <div className="flex items-baseline justify-between gap-1.5 sm:gap-2">
          <h3 className="font-display text-[15px] sm:text-2xl font-semibold text-[#1C1917] leading-tight sm:leading-snug truncate sm:whitespace-normal sm:overflow-visible">
            {item.name}
          </h3>
          <span className="text-xs sm:text-base font-semibold text-[#1C1917] tabular-nums shrink-0">
            ₹{item.price}
          </span>
        </div>

        <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-[#57534E] leading-snug sm:leading-relaxed flex-1 line-clamp-1 sm:line-clamp-none">
          {item.description}
        </p>

        <p className="hidden sm:block mt-3 pt-3 border-t border-[#1C1917]/8 text-xs text-[#57534E]">
          {item.accompaniments}
        </p>

        {/* Action Row */}
        <div className="mt-2.5 sm:mt-4 flex items-center justify-between gap-2">
          <span className="hidden sm:inline text-xs text-[#57534E] italic truncate">
            {item.tamilNote}
          </span>

          {quantity === 0 ? (
            <button
              type="button"
              onClick={onAdd}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#D95D1E] hover:text-white rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E]"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add to Order</span>
            </button>
          ) : (
            <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-2 bg-[#1E4D33] text-white rounded-lg px-2 py-0.5 sm:py-1">
              <button
                type="button"
                onClick={onDecrement}
                aria-label={`Decrease quantity of ${item.name}`}
                className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[1.25rem] text-center text-xs font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={onIncrement}
                aria-label={`Increase quantity of ${item.name}`}
                className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
