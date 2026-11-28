import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  MEAL_WINDOWS,
  MENU_ITEMS,
  generatePickupSlots,
} from './src/data/menuData.ts';
import type { MealPeriod } from './src/data/menuData.ts';
import { SEED_SAMPLE_ORDERS } from './src/types/order.ts';
import type { ConfirmedPreOrder, OrderItemLine } from './src/types/order.ts';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ORDERS_FILE = path.resolve(DATA_DIR, 'orders.json');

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
      return parsed;
    }
  } catch {
    // Re-seed if file was corrupted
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

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function computeEstimatedReadyTime(pickupSlot: string): string {
  // Ready 5 minutes before the selected 15-minute pickup window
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

function generateOrderNumber(existing: ConfirmedPreOrder[]): string {
  const used = new Set(existing.map((o) => o.orderNumber));
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const code = `KK-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!used.has(code)) return code;
  }
  return `KK-${Date.now().toString().slice(-4)}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Initialize persistent backend store
  let ordersStore = ensureDataStore();

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // List or search orders by Order ID or Phone Number
  app.get('/api/orders', (req, res) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : '';

    if (!rawQuery) {
      // Return recent orders (newest first)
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

  // Get single order by Order ID
  app.get('/api/orders/:orderNumber', (req, res) => {
    const targetId = req.params.orderNumber.trim().toUpperCase();
    const order = ordersStore.find((o) => o.orderNumber.toUpperCase() === targetId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  // Create a new pre-order with server-side validation and authoritative pricing
  app.post('/api/orders', (req, res) => {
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
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName) {
      res.status(400).json({ error: 'Customer name is required.' });
      return;
    }
    if (normalizeDigits(customerPhone).length < 8) {
      res.status(400).json({ error: 'A valid phone number is required.' });
      return;
    }
    if (!mealPeriod || !(mealPeriod in MEAL_WINDOWS)) {
      res.status(400).json({ error: 'Invalid meal period selected.' });
      return;
    }

    const validSlots = generatePickupSlots(mealPeriod);
    if (!validSlots.includes(pickupSlot)) {
      res.status(400).json({ error: 'Invalid 15-minute pickup slot selected.' });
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
      const itemId = typeof (entry as { id?: unknown }).id === 'string'
        ? (entry as { id: string }).id
        : '';
      const qtyRaw = Number((entry as { quantity?: unknown }).quantity);
      const quantity = Number.isInteger(qtyRaw) ? qtyRaw : 0;

      const menuDish = MENU_ITEMS.find((m) => m.id === itemId);
      if (!menuDish || quantity < 1 || quantity > 50) {
        res.status(400).json({ error: 'Invalid dish or quantity in order.' });
        return;
      }

      authoritativeItems.push({
        id: menuDish.id,
        name: menuDish.name,
        price: menuDish.price,
        quantity,
      });
      totalAmount += menuDish.price * quantity;
      estimatedPrepMinutes = Math.max(estimatedPrepMinutes, menuDish.prepMinutes);
    }

    if (authoritativeItems.length === 0) {
      res.status(400).json({ error: 'Select at least one valid dish.' });
      return;
    }

    const newOrder: ConfirmedPreOrder = {
      orderNumber: generateOrderNumber(ordersStore),
      customerName,
      customerPhone,
      mealPeriod,
      pickupDateLabel: pickupDateLabel || pickupDateValue || 'Today',
      pickupDateValue: pickupDateValue || new Date().toISOString().split('T')[0],
      pickupSlot,
      estimatedPrepMinutes,
      estimatedReadyTime: computeEstimatedReadyTime(pickupSlot),
      freshPrepBeforePickup,
      specialInstructions,
      items: authoritativeItems,
      totalAmount,
      paymentStatus: 'Due at Counter',
      createdAt: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      statusIndex: 0,
    };

    ordersStore = [newOrder, ...ordersStore].slice(0, 200);
    saveOrdersStore(ordersStore);

    res.status(201).json({ order: newOrder });
  });

  // Advance or reset kitchen preparation status for an order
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
      action === 'reset' ? 0 : Math.min(3, current.statusIndex + 1);
    const updated: ConfirmedPreOrder = {
      ...current,
      statusIndex: nextStatusIndex,
      paymentStatus: nextStatusIndex === 3 ? 'Paid at Counter' : 'Due at Counter',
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
