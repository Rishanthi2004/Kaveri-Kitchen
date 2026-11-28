import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import Razorpay from 'razorpay';
import {
  MEAL_WINDOWS,
  MENU_ITEMS,
  generatePickupSlots,
} from './src/data/menuData.ts';
import type { MealPeriod } from './src/data/menuData.ts';
import { SEED_SAMPLE_ORDERS } from './src/types/order.ts';
import type {
  ConfirmedPreOrder,
  OrderItemLine,
  PaymentMethodKey,
  UpiAppKey,
} from './src/types/order.ts';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');
const PAYMENTS_FILE = path.resolve(DATA_DIR, 'payments.json');

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID?.trim() || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

const ALLOWED_PAYMENT_METHODS: ReadonlySet<PaymentMethodKey> = new Set([
  'upi',
  'card_debit',
  'card_credit',
  'netbanking',
]);

const ALLOWED_UPI_APPS: ReadonlySet<UpiAppKey> = new Set([
  'gpay',
  'phonepe',
  'paytm',
]);

interface PaymentSession {
  razorpayOrderId: string;
  idempotencyKey: string;
  fingerprint: string;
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
  amountPaise: number;
  paymentMethodKey: PaymentMethodKey;
  paymentMethodLabel: string;
  upiApp?: UpiAppKey;
  status: 'created' | 'paid' | 'failed' | 'cancelled';
  razorpayPaymentId?: string;
  failureReason?: string;
  createdAtIso: string;
  updatedAtIso: string;
}

function getRazorpayClient(): Razorpay | null {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
  });
}

function ensureDataStore(): ConfirmedPreOrder[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(SEED_SAMPLE_ORDERS, null, 2), 'utf8');
    return [...SEED_SAMPLE_ORDERS];
  }
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as ConfirmedPreOrder[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hasMigratedSchema = parsed.every(
        (o) =>
          typeof o.paymentTransactionId === 'string' &&
          o.paymentTransactionId.length > 0 &&
          o.paymentStatus === 'Paid'
      );
      if (hasMigratedSchema) {
        return parsed;
      }
    }
  } catch {
    // Re-seed if file is unreadable or outdated
  }
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(SEED_SAMPLE_ORDERS, null, 2), 'utf8');
  return [...SEED_SAMPLE_ORDERS];
}

function saveOrdersStore(orders: ConfirmedPreOrder[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = path.resolve(DATA_DIR, 'orders.tmp.json');
  fs.writeFileSync(tempFile, JSON.stringify(orders, null, 2), 'utf8');
  fs.renameSync(tempFile, ORDERS_FILE);
}

function ensurePaymentsStore(): PaymentSession[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PAYMENTS_FILE)) {
    fs.writeFileSync(PAYMENTS_FILE, '[]', 'utf8');
    return [];
  }
  try {
    const raw = fs.readFileSync(PAYMENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PaymentSession[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Reset corrupted payment session log
  }
  fs.writeFileSync(PAYMENTS_FILE, '[]', 'utf8');
  return [];
}

function savePaymentsStore(sessions: PaymentSession[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempFile = path.resolve(DATA_DIR, 'payments.tmp.json');
  fs.writeFileSync(tempFile, JSON.stringify(sessions, null, 2), 'utf8');
  fs.renameSync(tempFile, PAYMENTS_FILE);
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function formatPaymentMethodLabel(method: PaymentMethodKey, upiApp?: UpiAppKey): string {
  if (method === 'upi') {
    if (upiApp === 'gpay') return 'UPI (Google Pay)';
    if (upiApp === 'phonepe') return 'UPI (PhonePe)';
    if (upiApp === 'paytm') return 'UPI (Paytm)';
    return 'UPI';
  }
  if (method === 'card_debit') return 'Debit Card';
  if (method === 'card_credit') return 'Credit Card';
  return 'Net Banking';
}

function computeEstimatedReadyTime(pickupSlot: string): string {
  const parts = pickupSlot.trim().split(' ');
  if (parts.length !== 2) return pickupSlot;
  const [timePart, meridiem] = parts;
  const [hStr, mStr] = timePart.split(':');
  let hours24 = Number.parseInt(hStr, 10);
  const mins = Number.parseInt(mStr, 10);
  if (Number.isNaN(hours24) || Number.isNaN(mins)) return pickupSlot;
  if (meridiem === 'PM' && hours24 !== 12) hours24 += 12;
  if (meridiem === 'AM' && hours24 === 12) hours24 = 0;
  const totalMins = Math.max(0, hours24 * 60 + mins - 5);
  const rH24 = Math.floor(totalMins / 60);
  const rM = totalMins % 60;
  const outMeridiem = rH24 >= 12 ? 'PM' : 'AM';
  const rH12 = rH24 % 12 === 0 ? 12 : rH24 % 12;
  return `${rH12}:${rM.toString().padStart(2, '0')} ${outMeridiem}`;
}

function generateOrderNumber(
  existingOrders: ConfirmedPreOrder[],
  existingSessions: PaymentSession[]
): string {
  const used = new Set<string>([
    ...existingOrders.map((o) => o.orderNumber),
    ...existingSessions.map((s) => s.orderNumber),
  ]);
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = `KK-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!used.has(code)) return code;
  }
  return `KK-${Date.now().toString().slice(-4)}`;
}

function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  secret: string
): boolean {
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const actualBuf = Buffer.from(razorpaySignature.trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  let ordersStore = ensureDataStore();
  let paymentSessionsStore = ensurePaymentsStore();

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public payment gateway configuration check (never leaks RAZORPAY_KEY_SECRET)
  app.get('/api/payments/config', (_req, res) => {
    res.json({
      configured: Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET),
      currency: 'INR',
      supportedMethods: ['upi', 'card_debit', 'card_credit', 'netbanking'],
    });
  });

  // List or search confirmed paid orders by Order ID or Phone Number
  app.get('/api/orders', (req, res) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : '';

    if (!rawQuery) {
      res.json({ orders: ordersStore.slice(0, 10) });
      return;
    }

    const qUpper = rawQuery.toUpperCase();
    const qDigits = normalizeDigits(rawQuery);

    const matched = ordersStore.filter((order) => {
      if (order.orderNumber.toUpperCase() === qUpper) return true;
      if (qDigits.length >= 6) {
        const orderDigits = normalizeDigits(order.customerPhone);
        return orderDigits === qDigits || orderDigits.endsWith(qDigits);
      }
      return false;
    });

    res.json({ orders: matched });
  });

  // Get single confirmed paid order by Order ID
  app.get('/api/orders/:orderNumber', (req, res) => {
    const targetId = req.params.orderNumber.trim().toUpperCase();
    const order = ordersStore.find((o) => o.orderNumber.toUpperCase() === targetId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  // Block unpaid direct order creation — all orders must complete verified Razorpay checkout
  app.post('/api/orders', (_req, res) => {
    res.status(403).json({
      error:
        'Online payment verification via Razorpay is required before confirming a pre-order.',
    });
  });

  // Step 1: Create Razorpay Order securely on the backend with server-computed pricing & idempotency
  app.post('/api/payments/create-order', async (req, res) => {
    const razorpay = getRazorpayClient();
    if (!razorpay) {
      res.status(503).json({
        code: 'RAZORPAY_NOT_CONFIGURED',
        error:
          'Razorpay merchant keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured on the server yet.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 80) : '';
    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim().slice(0, 24) : '';
    const mealPeriod = body.mealPeriod as MealPeriod;
    const pickupDateValue =
      typeof body.pickupDateValue === 'string' ? body.pickupDateValue.trim().slice(0, 20) : '';
    const pickupDateLabel =
      typeof body.pickupDateLabel === 'string' ? body.pickupDateLabel.trim().slice(0, 40) : '';
    const pickupSlot =
      typeof body.pickupSlot === 'string' ? body.pickupSlot.trim() : '';
    const freshPrepBeforePickup = Boolean(body.freshPrepBeforePickup);
    const specialInstructions =
      typeof body.specialInstructions === 'string'
        ? body.specialInstructions.trim().slice(0, 300)
        : '';
    const paymentMethodKey = body.paymentMethod as PaymentMethodKey;
    const rawUpiApp = typeof body.upiApp === 'string' ? (body.upiApp as UpiAppKey) : undefined;
    const upiApp =
      paymentMethodKey === 'upi' && rawUpiApp && ALLOWED_UPI_APPS.has(rawUpiApp)
        ? rawUpiApp
        : undefined;
    const idempotencyKey =
      typeof body.idempotencyKey === 'string'
        ? body.idempotencyKey.trim().slice(0, 80)
        : '';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName) {
      res.status(400).json({ error: 'Pickup name is required.' });
      return;
    }
    if (normalizeDigits(customerPhone).length < 8) {
      res.status(400).json({ error: 'A valid mobile number is required.' });
      return;
    }
    if (!mealPeriod || !(mealPeriod in MEAL_WINDOWS)) {
      res.status(400).json({ error: 'Invalid meal type selected.' });
      return;
    }

    const validSlots = generatePickupSlots(mealPeriod);
    if (!validSlots.includes(pickupSlot)) {
      res.status(400).json({ error: 'Invalid 15-minute pickup slot selected.' });
      return;
    }

    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethodKey)) {
      res.status(400).json({ error: 'Please select a valid online payment method.' });
      return;
    }

    if (!idempotencyKey || idempotencyKey.length < 8) {
      res.status(400).json({ error: 'Missing payment idempotency reference.' });
      return;
    }

    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Select at least one dish to pre-order.' });
      return;
    }

    const authoritativeItems: OrderItemLine[] = [];
    let totalAmount = 0;
    let estimatedPrepMinutes = 12;

    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const itemId =
        typeof (entry as { id?: unknown }).id === 'string'
          ? (entry as { id: string }).id
          : '';
      const qtyRaw = Number((entry as { quantity?: unknown }).quantity);
      const quantity = Number.isInteger(qtyRaw) ? qtyRaw : 0;

      const menuDish = MENU_ITEMS.find((m) => m.id === itemId);
      if (!menuDish || quantity < 1 || quantity > 50) {
        res.status(400).json({ error: 'Invalid dish or quantity in order.' });
        return;
      }

      const existingLine = authoritativeItems.find((line) => line.id === menuDish.id);
      if (existingLine) {
        existingLine.quantity += quantity;
      } else {
        authoritativeItems.push({
          id: menuDish.id,
          name: menuDish.name,
          price: menuDish.price,
          quantity,
        });
      }
      totalAmount += menuDish.price * quantity;
      estimatedPrepMinutes = Math.max(estimatedPrepMinutes, menuDish.prepMinutes);
    }

    if (authoritativeItems.length === 0 || totalAmount <= 0) {
      res.status(400).json({ error: 'Select at least one valid dish.' });
      return;
    }

    const amountPaise = Math.round(totalAmount * 100);
    const paymentMethodLabel = formatPaymentMethodLabel(paymentMethodKey, upiApp);
    const resolvedPickupDateValue =
      pickupDateValue || new Date().toISOString().split('T')[0];

    const fingerprint = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          phone: normalizeDigits(customerPhone),
          mealPeriod,
          pickupDateValue: resolvedPickupDateValue,
          pickupSlot,
          paymentMethodKey,
          upiApp: upiApp ?? '',
          items: authoritativeItems.map((i) => `${i.id}:${i.quantity}`).sort(),
        })
      )
      .digest('hex');

    // Duplicate order & duplicate payment prevention via idempotencyKey
    const existingSession = paymentSessionsStore.find(
      (s) => s.idempotencyKey === idempotencyKey
    );

    if (existingSession) {
      if (existingSession.status === 'paid') {
        const existingOrder = ordersStore.find(
          (o) => o.razorpayOrderId === existingSession.razorpayOrderId
        );
        if (existingOrder) {
          res.status(200).json({
            alreadyPaid: true,
            order: existingOrder,
          });
          return;
        }
      }

      if (
        existingSession.status === 'created' &&
        existingSession.fingerprint === fingerprint &&
        existingSession.amountPaise === amountPaise
      ) {
        res.status(200).json({
          keyId: RAZORPAY_KEY_ID,
          razorpayOrderId: existingSession.razorpayOrderId,
          amountPaise: existingSession.amountPaise,
          amountInr: existingSession.totalAmount,
          currency: 'INR',
          orderNumber: existingSession.orderNumber,
          paymentMethodLabel: existingSession.paymentMethodLabel,
        });
        return;
      }
    }

    const orderNumber = generateOrderNumber(ordersStore, paymentSessionsStore);

    try {
      const rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          orderNumber,
          mealPeriod,
          pickupDate: resolvedPickupDateValue,
          pickupSlot,
          paymentMethod: paymentMethodLabel,
        },
      });

      const nowIso = new Date().toISOString();
      const newSession: PaymentSession = {
        razorpayOrderId: rzpOrder.id,
        idempotencyKey,
        fingerprint,
        orderNumber,
        customerName,
        customerPhone,
        mealPeriod,
        pickupDateLabel: pickupDateLabel || resolvedPickupDateValue || 'Today',
        pickupDateValue: resolvedPickupDateValue,
        pickupSlot,
        estimatedPrepMinutes,
        estimatedReadyTime: computeEstimatedReadyTime(pickupSlot),
        freshPrepBeforePickup,
        specialInstructions,
        items: authoritativeItems,
        totalAmount,
        amountPaise,
        paymentMethodKey,
        paymentMethodLabel,
        upiApp,
        status: 'created',
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      paymentSessionsStore = [newSession, ...paymentSessionsStore].slice(0, 300);
      savePaymentsStore(paymentSessionsStore);

      res.status(201).json({
        keyId: RAZORPAY_KEY_ID,
        razorpayOrderId: rzpOrder.id,
        amountPaise,
        amountInr: totalAmount,
        currency: 'INR',
        orderNumber,
        paymentMethodLabel,
      });
    } catch (err) {
      console.error('Razorpay order creation failed:', err);
      res.status(502).json({
        error:
          'Unable to initiate payment with Razorpay right now. Please verify merchant keys and try again.',
      });
    }
  });

  // Step 2: Verify Razorpay signature and payment capture strictly on the server before confirming order
  app.post('/api/payments/verify', async (req, res) => {
    const razorpay = getRazorpayClient();
    if (!razorpay || !RAZORPAY_KEY_SECRET) {
      res.status(503).json({
        error: 'Razorpay verification keys are not configured on the server.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const razorpayOrderId =
      typeof body?.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
    const razorpayPaymentId =
      typeof body?.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const razorpaySignature =
      typeof body?.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({
        error: 'Missing Razorpay payment verification parameters.',
      });
      return;
    }

    // Prevent duplicate orders / duplicate verification for the same Razorpay order or payment ID
    const alreadyConfirmed = ordersStore.find(
      (o) =>
        o.razorpayOrderId === razorpayOrderId ||
        o.paymentTransactionId === razorpayPaymentId
    );
    if (alreadyConfirmed) {
      res.status(200).json({
        order: alreadyConfirmed,
        duplicatePrevented: true,
      });
      return;
    }

    const sessionIdx = paymentSessionsStore.findIndex(
      (s) => s.razorpayOrderId === razorpayOrderId
    );
    if (sessionIdx === -1) {
      res.status(404).json({
        error: 'Payment order session not found. Please start a fresh checkout.',
      });
      return;
    }

    const session = paymentSessionsStore[sessionIdx];

    if (session.status === 'paid') {
      const existing = ordersStore.find(
        (o) => o.razorpayOrderId === razorpayOrderId
      );
      if (existing) {
        res.status(200).json({ order: existing, duplicatePrevented: true });
        return;
      }
    }

    // 1. Cryptographic HMAC-SHA256 signature verification
    const signatureValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      RAZORPAY_KEY_SECRET
    );

    if (!signatureValid) {
      paymentSessionsStore[sessionIdx] = {
        ...session,
        status: 'failed',
        razorpayPaymentId,
        failureReason: 'Signature verification failed',
        updatedAtIso: new Date().toISOString(),
      };
      savePaymentsStore(paymentSessionsStore);
      res.status(400).json({
        error: 'Payment signature verification failed. Order was not marked as paid.',
      });
      return;
    }

    // 2. Server-to-server verification of payment status and exact amount with Razorpay API
    try {
      const payment = await razorpay.payments.fetch(razorpayPaymentId);
      const paymentOrderId = typeof payment.order_id === 'string' ? payment.order_id : '';
      const paymentAmount = Number(payment.amount);
      const paymentCurrency = typeof payment.currency === 'string' ? payment.currency : '';
      const paymentStatus = typeof payment.status === 'string' ? payment.status : '';

      const amountMatches = paymentAmount === session.amountPaise;
      const orderMatches = paymentOrderId === razorpayOrderId;
      const currencyMatches = paymentCurrency === 'INR';
      const statusValid = paymentStatus === 'captured' || paymentStatus === 'authorized';

      if (!amountMatches || !orderMatches || !currencyMatches || !statusValid) {
        paymentSessionsStore[sessionIdx] = {
          ...session,
          status: 'failed',
          razorpayPaymentId,
          failureReason: `Gateway status mismatch (${paymentStatus || 'unknown'})`,
          updatedAtIso: new Date().toISOString(),
        };
        savePaymentsStore(paymentSessionsStore);
        res.status(400).json({
          error:
            'Payment could not be confirmed by the gateway. No order was placed.',
        });
        return;
      }
    } catch (err) {
      console.error('Razorpay payment fetch verification failed:', err);
      res.status(502).json({
        error:
          'Unable to verify payment status with Razorpay right now. Please contact counter support if debited.',
      });
      return;
    }

    // 3. Only now persist the session as paid and create the confirmed paid pre-order
    const nowTimeStr = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    paymentSessionsStore[sessionIdx] = {
      ...session,
      status: 'paid',
      razorpayPaymentId,
      updatedAtIso: new Date().toISOString(),
    };
    savePaymentsStore(paymentSessionsStore);

    const confirmedOrder: ConfirmedPreOrder = {
      orderNumber: session.orderNumber,
      customerName: session.customerName,
      customerPhone: session.customerPhone,
      mealPeriod: session.mealPeriod,
      pickupDateLabel: session.pickupDateLabel,
      pickupDateValue: session.pickupDateValue,
      pickupSlot: session.pickupSlot,
      estimatedPrepMinutes: session.estimatedPrepMinutes,
      estimatedReadyTime: session.estimatedReadyTime,
      freshPrepBeforePickup: session.freshPrepBeforePickup,
      specialInstructions: session.specialInstructions,
      items: session.items,
      totalAmount: session.totalAmount,
      paymentStatus: 'Paid',
      paymentMethod: session.paymentMethodLabel,
      paymentTransactionId: razorpayPaymentId,
      razorpayOrderId,
      paidAt: nowTimeStr,
      createdAt: nowTimeStr,
      // Stage 0 ("Payment Successful") is complete; Stage 1 ("Order Confirmed") is active immediately
      statusIndex: 1,
    };

    ordersStore = [confirmedOrder, ...ordersStore].slice(0, 200);
    saveOrdersStore(ordersStore);

    res.status(201).json({ order: confirmedOrder });
  });

  // Record failed payment attempt cleanly without creating any confirmed order
  app.post('/api/payments/fail', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const razorpayOrderId =
      typeof body?.razorpayOrderId === 'string' ? body.razorpayOrderId.trim() : '';
    const razorpayPaymentId =
      typeof body?.razorpayPaymentId === 'string' ? body.razorpayPaymentId.trim() : '';
    const reason =
      typeof body?.reason === 'string'
        ? body.reason.trim().slice(0, 200)
        : 'Payment failed at gateway';

    if (razorpayOrderId) {
      const idx = paymentSessionsStore.findIndex(
        (s) => s.razorpayOrderId === razorpayOrderId
      );
      if (idx !== -1 && paymentSessionsStore[idx].status !== 'paid') {
        paymentSessionsStore[idx] = {
          ...paymentSessionsStore[idx],
          status: 'failed',
          razorpayPaymentId: razorpayPaymentId || paymentSessionsStore[idx].razorpayPaymentId,
          failureReason: reason,
          updatedAtIso: new Date().toISOString(),
        };
        savePaymentsStore(paymentSessionsStore);
      }
    }

    res.json({ ok: true });
  });

  // Record cancelled checkout modal cleanly without creating any confirmed order
  app.post('/api/payments/cancel', (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const razorpayOrderId =
      typeof body?.razorpayOrderId === 'string' ? body.razorpayOrderId.trim() : '';

    if (razorpayOrderId) {
      const idx = paymentSessionsStore.findIndex(
        (s) => s.razorpayOrderId === razorpayOrderId
      );
      if (idx !== -1 && paymentSessionsStore[idx].status === 'created') {
        paymentSessionsStore[idx] = {
          ...paymentSessionsStore[idx],
          status: 'cancelled',
          failureReason: 'Cancelled by customer',
          updatedAtIso: new Date().toISOString(),
        };
        savePaymentsStore(paymentSessionsStore);
      }
    }

    res.json({ ok: true });
  });

  // Advance or reset kitchen preparation status for a confirmed paid order (5 stages: 0..4)
  app.patch('/api/orders/:orderNumber/status', (req, res) => {
    const targetId = req.params.orderNumber.trim().toUpperCase();
    const action = (req.body as { action?: unknown } | undefined)?.action;

    if (action !== 'advance' && action !== 'reset') {
      res.status(400).json({ error: 'Action must be "advance" or "reset".' });
      return;
    }

    const idx = ordersStore.findIndex((o) => o.orderNumber.toUpperCase() === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const current = ordersStore[idx];
    const nextStatusIndex =
      action === 'reset' ? 1 : Math.min(4, current.statusIndex + 1);
    const updated: ConfirmedPreOrder = {
      ...current,
      statusIndex: nextStatusIndex,
      paymentStatus: 'Paid',
    };

    ordersStore[idx] = updated;
    saveOrdersStore(ordersStore);

    res.json({ order: updated });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kaveri Kitchen server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
