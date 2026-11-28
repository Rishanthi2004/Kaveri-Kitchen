import type { MealPeriod } from '../data/menuData';

export interface OrderItemLine {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface ConfirmedPreOrder {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  mealPeriod: MealPeriod;
  pickupDateLabel: string;
  pickupDateValue: string;
  pickupSlot: string;
  estimatedPrepMinutes: number;
  estimatedReadyTime: string;
  freshPrepBeforePickup: boolean;
  specialInstructions: string;
  items: OrderItemLine[];
  totalAmount: number;
  paymentStatus: 'Due at Counter' | 'Paid at Counter';
  createdAt: string;
  /** 0: Order Confirmed, 1: Preparing Fresh, 2: Ready for Pickup, 3: Collected */
  statusIndex: number;
}

export const ORDER_STATUS_STAGES = [
  {
    key: 'confirmed',
    title: 'Order Confirmed',
    description: 'Your 15-minute pickup slot is reserved at our counter.',
  },
  {
    key: 'preparing',
    title: 'Preparing Fresh',
    description: 'Chefs are cooking your dishes fresh and tempering chutneys.',
  },
  {
    key: 'ready',
    title: 'Ready for Pickup',
    description: 'Packed hot in eco-leaf containers at the Express Counter.',
  },
  {
    key: 'collected',
    title: 'Collected',
    description: 'Collected fresh at the counter. Thank you for dining with us!',
  },
] as const;

export const SEED_SAMPLE_ORDERS: ConfirmedPreOrder[] = [
  {
    orderNumber: 'KK-2048',
    customerName: 'Ananya Krishnan',
    customerPhone: '+91 98400 12345',
    mealPeriod: 'breakfast',
    pickupDateLabel: 'Today',
    pickupDateValue: new Date().toISOString().split('T')[0],
    pickupSlot: '8:30 AM',
    estimatedPrepMinutes: 14,
    estimatedReadyTime: '8:25 AM',
    freshPrepBeforePickup: true,
    specialInstructions: 'Extra coconut chutney, crisp ghee roast dosa',
    items: [
      { id: 'idli-sambar', name: 'Idli and Sambar', price: 140, quantity: 2 },
      { id: 'masala-dosa', name: 'Masala Dosa', price: 185, quantity: 1 },
      { id: 'filter-coffee', name: 'Filter Coffee', price: 85, quantity: 2 },
    ],
    totalAmount: 635,
    paymentStatus: 'Due at Counter',
    createdAt: '08:12 AM',
    statusIndex: 0,
  },
  {
    orderNumber: 'KK-1904',
    customerName: 'Karthik Subramanian',
    customerPhone: '+91 98401 55110',
    mealPeriod: 'lunch',
    pickupDateLabel: 'Today',
    pickupDateValue: new Date().toISOString().split('T')[0],
    pickupSlot: '1:15 PM',
    estimatedPrepMinutes: 18,
    estimatedReadyTime: '1:10 PM',
    freshPrepBeforePickup: true,
    specialInstructions: 'Pack payasam separately',
    items: [
      { id: 'south-indian-meals', name: 'South Indian Meals', price: 290, quantity: 2 },
      { id: 'veg-biryani', name: 'Veg Biryani', price: 250, quantity: 1 },
    ],
    totalAmount: 830,
    paymentStatus: 'Due at Counter',
    createdAt: '12:55 PM',
    statusIndex: 2,
  },
];
