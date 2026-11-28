export type MealPeriod = 'breakfast' | 'lunch' | 'dinner';
export type MenuCategory = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'beverage';

export interface MenuItem {
  id: string;
  name: string;
  tamilNote: string;
  category: Exclude<MenuCategory, 'all'>;
  mealPeriods: MealPeriod[];
  price: number;
  dietary: 'Vegetarian' | 'Non-Veg';
  prepMinutes: number;
  description: string;
  accompaniments: string;
  image: string;
  /** Framing calibration when shown on the circular 3D showcase plate */
  plateZoom?: number;
  platePosition?: string;
}

export interface ShowcaseStage {
  id: string;
  chapterNumber: string;
  kicker: string;
  title: string;
  subtitle: string;
  mealTiming: string;
  description: string;
  dishId: string;
  image: string;
  plateZoom: number;
  platePosition: string;
  highlightNotes: string[];
}

export interface MealWindowConfig {
  id: MealPeriod;
  label: string;
  hoursLabel: string;
  startMinutes: number; // minutes from midnight
  endMinutes: number;
  kitchenNote: string;
}

export const MEAL_WINDOWS: Record<MealPeriod, MealWindowConfig> = {
  breakfast: {
    id: 'breakfast',
    label: 'Breakfast',
    hoursLabel: '7:00 AM – 10:30 AM',
    startMinutes: 7 * 60,
    endMinutes: 10 * 60 + 30,
    kitchenNote: 'Steamed idlis, stone-ground dosas & fresh brass filter coffee.',
  },
  lunch: {
    id: 'lunch',
    label: 'Lunch',
    hoursLabel: '12:00 PM – 3:00 PM',
    startMinutes: 12 * 60,
    endMinutes: 15 * 60,
    kitchenNote: 'Banana-leaf meals, slow-cooked sambar & fragrant biryanis.',
  },
  dinner: {
    id: 'dinner',
    label: 'Dinner',
    hoursLabel: '7:00 PM – 10:00 PM',
    startMinutes: 19 * 60,
    endMinutes: 22 * 60,
    kitchenNote: 'Flaky parottas, rich salna, dosas & evening biryani batches.',
  },
};

export function formatMinutesTo12Hour(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedMin = mins.toString().padStart(2, '0');
  return `${hours12}:${paddedMin} ${period}`;
}

export function generatePickupSlots(mealPeriod: MealPeriod): string[] {
  const { startMinutes, endMinutes } = MEAL_WINDOWS[mealPeriod];
  const slots: string[] = [];
  for (let m = startMinutes; m <= endMinutes; m += 15) {
    slots.push(formatMinutesTo12Hour(m));
  }
  return slots;
}

export interface PickupDateOption {
  value: string;
  label: string;
  sublabel: string;
}

export function getUpcomingPickupDates(baseDate = new Date()): PickupDateOption[] {
  const options: PickupDateOption[] = [];
  for (let offset = 0; offset < 4; offset += 1) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + offset);
    const iso = d.toISOString().split('T')[0];
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    options.push({
      value: iso,
      label: offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : weekday,
      sublabel: monthDay,
    });
  }
  return options;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'idli-sambar',
    name: 'Idli and Sambar',
    tamilNote: 'Steamed Rice Cakes',
    category: 'breakfast',
    mealPeriods: ['breakfast', 'dinner'],
    price: 140,
    dietary: 'Vegetarian',
    prepMinutes: 12,
    description:
      'Three pillowy stone-ground rice and lentil idlis with crispy medu vada, drumstick sambar, and dual chutneys.',
    accompaniments: 'Coconut Chutney · Tomato Chutney · Tiffin Sambar',
    image: '/src/assets/images/plate_idli_sambar_1795842041993.jpg',
    plateZoom: 1.24,
    platePosition: '52% 54%',
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    tamilNote: 'Ghee Crisp Crepe',
    category: 'breakfast',
    mealPeriods: ['breakfast', 'dinner'],
    price: 185,
    dietary: 'Vegetarian',
    prepMinutes: 14,
    description:
      'Golden fermented crepe roasted in pure cow ghee and folded around spiced turmeric potato masala.',
    accompaniments: 'Fresh Coconut Chutney · Red Garlic Chutney · Sambar',
    image: '/src/assets/images/plate_masala_dosa_1795842042312.jpg',
    plateZoom: 1.54,
    platePosition: '50% 50%',
  },
  {
    id: 'pongal',
    name: 'Pongal',
    tamilNote: 'Ven Pongal',
    category: 'breakfast',
    mealPeriods: ['breakfast'],
    price: 150,
    dietary: 'Vegetarian',
    prepMinutes: 15,
    description:
      'Velvety short-grain rice and split yellow moong dal tempered with crushed black pepper, cumin, curry leaves, and roasted cashews in ghee.',
    accompaniments: 'Brinjal Gothsu · Coconut Chutney · Sambar',
    image: '/src/assets/images/dish_ven_pongal_1795842462715.jpg',
  },
  {
    id: 'poori-masala',
    name: 'Poori Masala',
    tamilNote: 'Puffed Wheat Bread',
    category: 'breakfast',
    mealPeriods: ['breakfast'],
    price: 165,
    dietary: 'Vegetarian',
    prepMinutes: 12,
    description:
      'Three golden puffed whole-wheat pooris fried to order just before your pickup, paired with comforting potato-onion masala.',
    accompaniments: 'Potato Masala · Spiced Onion Gravy',
    image: '/src/assets/images/dish_poori_masala_1795842463049.jpg',
  },
  {
    id: 'south-indian-meals',
    name: 'South Indian Meals',
    tamilNote: 'Banana Leaf Thali',
    category: 'lunch',
    mealPeriods: ['lunch'],
    price: 290,
    dietary: 'Vegetarian',
    prepMinutes: 15,
    description:
      'Complete midday feast featuring steamed ponni rice, arachuvitta sambar, pepper rasam, beans poriyal, avial, curd, pickle, crisp appalam, and warm payasam.',
    accompaniments: '9 Traditional Courses · Fresh Banana Leaf Liner',
    image: '/src/assets/images/plate_south_indian_meals_1795842043554.jpg',
    plateZoom: 1.2,
    platePosition: '50% 51%',
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    tamilNote: 'Seeraga Samba Rice',
    category: 'lunch',
    mealPeriods: ['lunch', 'dinner'],
    price: 250,
    dietary: 'Vegetarian',
    prepMinutes: 18,
    description:
      'Fragrant heirloom seeraga samba rice slow-cooked in dum with garden vegetables, mint, whole star anise, cardamom, and saffron.',
    accompaniments: 'Onion Raita · Brinjal Ennai Kathirikai',
    image: '/src/assets/images/dish_veg_biryani_1795842463162.jpg',
  },
  {
    id: 'chicken-biryani',
    name: 'Chicken Biryani',
    tamilNote: 'Dindigul Style',
    category: 'dinner',
    mealPeriods: ['lunch', 'dinner'],
    price: 340,
    dietary: 'Non-Veg',
    prepMinutes: 18,
    description:
      'Aromatic seeraga samba chicken biryani slow-steamed with freshly ground spices, caramelized shallots, mint, and boiled egg.',
    accompaniments: 'Cooling Onion Raita · Spiced Salna Gravy',
    image: '/src/assets/images/plate_chicken_biryani_1795842042776.jpg',
    plateZoom: 1.6,
    platePosition: '49% 49%',
  },
  {
    id: 'parotta-salna',
    name: 'Parotta and Salna',
    tamilNote: 'Flaky Layered Flatbread',
    category: 'dinner',
    mealPeriods: ['dinner'],
    price: 210,
    dietary: 'Vegetarian',
    prepMinutes: 15,
    description:
      'Two hand-stretched, flaky Madurai-style layered parottas griddled crisp and served hot with aromatic peppered salna curry.',
    accompaniments: '24-Spice Salna · Crisp Shallot Rings · Lime',
    image: '/src/assets/images/dish_parotta_salna_1795842043571.jpg',
    plateZoom: 1.35,
    platePosition: '42% 50%',
  },
  {
    id: 'filter-coffee',
    name: 'Filter Coffee',
    tamilNote: 'Madras Degree Kaapi',
    category: 'beverage',
    mealPeriods: ['breakfast', 'lunch', 'dinner'],
    price: 85,
    dietary: 'Vegetarian',
    prepMinutes: 5,
    description:
      'First-press Chikmagalur Arabica decoction frothed high with farm-fresh boiled milk and poured piping hot into an insulated pickup cup.',
    accompaniments: '80:20 Coffee Chicory Blend · Fresh Froth',
    image: '/src/assets/images/dish_filter_coffee_1795842044629.jpg',
  },
];

export const SHOWCASE_STAGES: ShowcaseStage[] = [
  {
    id: 'stage-hero',
    chapterNumber: '01',
    kicker: 'Morning Steam · 7:00 AM – 10:30 AM',
    title: 'Idli, Vada & Sambar',
    subtitle: 'Stone-ground fermentation, steamed minutes before arrival.',
    mealTiming: 'Breakfast Slot',
    description:
      'Our batter rests overnight in cool granite vats. When your pickup window approaches, fresh batches hit the steam cloth so every idli arrives airy and warm at the counter.',
    dishId: 'idli-sambar',
    image: '/src/assets/images/plate_idli_sambar_1795842041993.jpg',
    plateZoom: 1.24,
    platePosition: '52% 54%',
    highlightNotes: ['14-hour stone-ground batter', 'Tempered drumstick sambar', 'Freshly grated coconut chutney'],
  },
  {
    id: 'stage-dosa',
    chapterNumber: '02',
    kicker: 'Cast-Iron Craft · Crisp to Order',
    title: 'Golden Ghee Masala Dosa',
    subtitle: 'Lacy caramelised edges poured fresh 10 minutes before pickup.',
    mealTiming: 'Breakfast & Dinner',
    description:
      'Never steamed soggy in advance. Your dosa hits the seasoned iron tawa right before your 15-minute slot, finished with clarified cow ghee and spiced potato palya.',
    dishId: 'masala-dosa',
    image: '/src/assets/images/plate_masala_dosa_1795842042312.jpg',
    plateZoom: 1.54,
    platePosition: '50% 50%',
    highlightNotes: ['Pure clarified cow ghee', 'Heirloom red chilli chutney', 'Ventilated crisp-wrap box'],
  },
  {
    id: 'stage-meals',
    chapterNumber: '03',
    kicker: 'Midday Ritual · 12:00 PM – 3:00 PM',
    title: 'Banana Leaf South Indian Meals',
    subtitle: 'Nine balanced seasonal courses packed hot for the table.',
    mealTiming: 'Lunch Slot',
    description:
      'From roasted coriander sambar and tangy tomato rasam to seasonal poriyal and cardamom payasam, each course is portioned fresh at peak lunch service.',
    dishId: 'south-indian-meals',
    image: '/src/assets/images/plate_south_indian_meals_1795842043554.jpg',
    plateZoom: 1.2,
    platePosition: '50% 51%',
    highlightNotes: ['Nine traditional courses', 'Fresh-cut banana leaf mat', 'Warm vermicelli payasam'],
  },
  {
    id: 'stage-biryani',
    chapterNumber: '04',
    kicker: 'Evening Dum · 7:00 PM – 10:00 PM',
    title: 'Seeraga Samba Chicken Biryani',
    subtitle: 'Unsealed from the copper handi right before your pickup.',
    mealTiming: 'Lunch & Dinner',
    description:
      'Short-grain seeraga samba rice absorbs roasted star anise, kalpasi, mint, and tender spiced chicken under slow charcoal dum, served with cooling onion raita.',
    dishId: 'chicken-biryani',
    image: '/src/assets/images/plate_chicken_biryani_1795842042776.jpg',
    plateZoom: 1.6,
    platePosition: '49% 49%',
    highlightNotes: ['Heirloom seeraga samba rice', 'Whole toasted spice infusion', 'House onion raita & salna'],
  },
];
