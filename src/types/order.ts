import type { MealPeriod } from '../data/menuData';

export type PaymentMethodKey = 'upi' | 'card_debit' | 'card_credit' | 'netbanking';
export type UpiAppKey = 'gpay' | 'phonepe' | 'paytm';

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
  paymentStatus: 'Paid';
  paymentMethod: string;
  paymentTransactionId: string;
  razorpayOrderId: string;
  paidAt: string;
  createdAt: string;
  /**
   * 0: Payment Successful
   * 1: Order Confirmed
   * 2: Preparing Fresh
   * 3: Ready for Pickup
   * 4: Collected
   */
  statusIndex: number;
}

export const ORDER_STATUS_STAGES = [
  {
    key: 'payment_successful',
    title: 'Payment Successful',
    description: 'Online payment verified securely via Razorpay.',
  },
  {
    key: 'confirmed',
    title: 'Order Confirmed',
    description: 'Your paid order is received and your 15-minute pickup slot is locked.',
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
    paymentStatus: 'Paid',
    paymentMethod: 'UPI (Google Pay)',
    paymentTransactionId: 'pay_Q7xK9mN2pL4vR1',
    razorpayOrderId: 'order_Q7xK5aB8cD1eF2',
    paidAt: '08:12 AM',
    createdAt: '08:12 AM',
    statusIndex: 1,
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
    paymentStatus: 'Paid',
    paymentMethod: 'Debit Card',
    paymentTransactionId: 'pay_Q7wJ4zX8nM3qT6',
    razorpayOrderId: 'order_Q7wJ1yV9kP2sW8',
    paidAt: '12:55 PM',
    createdAt: '12:55 PM',
    statusIndex: 3,
  },
];
