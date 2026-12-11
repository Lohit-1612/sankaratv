import crypto from 'node:crypto';
import type { z } from 'zod';
import { getDatabase } from '../db/database.js';
import type { Order, OrderItem, OrderStatus } from '../types/domain.js';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors.js';
import { sha256Hex } from '../utils/security.js';
import type { createInquirySchema, createOrderSchema } from '../validators/schemas.js';
import { getSiteSettings, getVolumeById } from './catalogService.js';

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateInquiryInput = z.infer<typeof createInquirySchema>;

interface OrderRow {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: Order['paymentMethod'];
  status: OrderStatus;
  subtotal: number;
  delivery_total: number;
  grand_total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  item_type: 'volume' | 'bundle';
  volume_id: number | null;
  item_title: string;
  unit_price: number;
  delivery_fee_per_unit: number;
  quantity: number;
  line_subtotal: number;
  line_delivery: number;
}

interface IdempotencyRow {
  key: string;
  request_hash: string;
  response_status: number;
  response_body: string;
}

function mapOrderItemRow(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    itemType: row.item_type,
    volumeId: row.volume_id,
    itemTitle: row.item_title,
    unitPrice: row.unit_price,
    deliveryFeePerUnit: row.delivery_fee_per_unit,
    quantity: row.quantity,
    lineSubtotal: row.line_subtotal,
    lineDelivery: row.line_delivery
  };
}

export function mapOrderWithItems(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    shippingAddress: row.shipping_address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    status: row.status,
    subtotal: row.subtotal,
    deliveryTotal: row.delivery_total,
    grandTotal: row.grand_total,
    notes: row.notes,
    items: items.map(mapOrderItemRow),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function generateOrderCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SSTV-${datePart}-${randomPart}`;
}

export function createOrder(
  input: CreateOrderInput,
  idempotencyKey?: string
): { order: Order; fromIdempotencyCache: boolean } {
  const db = getDatabase();
  const requestHash = sha256Hex(JSON.stringify(input));

  if (idempotencyKey) {
    const existing = db
      .prepare('SELECT * FROM idempotency_keys WHERE key = ?')
      .get(idempotencyKey) as IdempotencyRow | undefined;

    if (existing) {
      if (existing.request_hash !== requestHash) {
        throw new ConflictError(
          'IDEMPOTENCY_CONFLICT',
          'Idempotency-Key reused with a different request payload'
        );
      }
      const parsed = JSON.parse(existing.response_body) as { order: Order };
      return { order: parsed.order, fromIdempotencyCache: true };
    }
  }

  const settings = getSiteSettings();
  let subtotal = 0;
  let deliveryTotal = 0;

  const computedItems: Array<{
    itemType: 'volume' | 'bundle';
    volumeId: number | null;
    itemTitle: string;
    unitPrice: number;
    deliveryFeePerUnit: number;
    quantity: number;
    lineSubtotal: number;
    lineDelivery: number;
  }> = [];

  for (const item of input.items) {
    if (item.itemType === 'bundle') {
      const unitPrice = settings.bundlePrice;
      const deliveryFeePerUnit = settings.bundleDeliveryFee;
      const lineSubtotal = unitPrice * item.quantity;
      const lineDelivery = deliveryFeePerUnit * item.quantity;
      subtotal += lineSubtotal;
      deliveryTotal += lineDelivery;

      computedItems.push({
        itemType: 'bundle',
        volumeId: null,
        itemTitle: `${settings.bundleTitle} (${settings.bundleSubtitle})`,
        unitPrice,
        deliveryFeePerUnit,
        quantity: item.quantity,
        lineSubtotal,
        lineDelivery
      });
    } else {
      const volume = item.volumeId ? getVolumeById(item.volumeId) : null;
      if (!volume) {
        throw new ValidationError(`Volume ${String(item.volumeId)} not found`);
      }
      if (!volume.inStock) {
        throw new ConflictError(
          'OUT_OF_STOCK',
          `${volume.title} is currently out of stock`
        );
      }

      const lineSubtotal = volume.price * item.quantity;
      const lineDelivery = volume.deliveryFee * item.quantity;
      subtotal += lineSubtotal;
      deliveryTotal += lineDelivery;

      computedItems.push({
        itemType: 'volume',
        volumeId: volume.id,
        itemTitle: `${volume.seriesTitle} – ${volume.title}`,
        unitPrice: volume.price,
        deliveryFeePerUnit: volume.deliveryFee,
        quantity: item.quantity,
        lineSubtotal,
        lineDelivery
      });
    }
  }

  const grandTotal = subtotal + deliveryTotal;
  const now = new Date().toISOString();
  const orderCode = generateOrderCode();

  db.exec('BEGIN IMMEDIATE');
  try {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_code, customer_name, customer_phone, customer_email,
        shipping_address, city, state, pincode, payment_method, status,
        subtotal, delivery_total, grand_total, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertOrder.run(
      orderCode,
      input.customerName,
      input.customerPhone,
      input.customerEmail || null,
      input.shippingAddress,
      input.city,
      input.state,
      input.pincode,
      input.paymentMethod,
      'pending',
      subtotal,
      deliveryTotal,
      grandTotal,
      input.notes || null,
      now,
      now
    );

    const orderId = Number(result.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, item_type, volume_id, item_title,
        unit_price, delivery_fee_per_unit, quantity, line_subtotal, line_delivery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const line of computedItems) {
      insertItem.run(
        orderId,
        line.itemType,
        line.volumeId,
        line.itemTitle,
        line.unitPrice,
        line.deliveryFeePerUnit,
        line.quantity,
        line.lineSubtotal,
        line.lineDelivery
      );
    }

    const orderRow = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(orderId) as unknown as OrderRow;
    const itemRows = db
      .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
      .all(orderId) as unknown as OrderItemRow[];

    const order = mapOrderWithItems(orderRow, itemRows);

    if (idempotencyKey) {
      db.prepare(`
        INSERT INTO idempotency_keys (key, request_hash, response_status, response_body, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(idempotencyKey, requestHash, 201, JSON.stringify({ order }), now);
    }

    db.exec('COMMIT');
    return { order, fromIdempotencyCache: false };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function findOrderByCodeAndPhone(
  orderCode: string,
  phone: string
): Order {
  const db = getDatabase();
  const normalizedPhone = phone.replace(/\D/g, '').slice(-10);

  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_code) = UPPER(?)')
    .get(orderCode.trim()) as OrderRow | undefined;

  if (!row) {
    throw new NotFoundError('Order not found');
  }

  const rowPhone = row.customer_phone.replace(/\D/g, '').slice(-10);
  if (normalizedPhone && rowPhone !== normalizedPhone) {
    throw new NotFoundError('Order not found for the provided phone number');
  }

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(row.id) as unknown as OrderItemRow[];

  return mapOrderWithItems(row, items);
}

export function createInquiry(input: CreateInquiryInput): { id: number; createdAt: string } {
  const db = getDatabase();
  const now = new Date().toISOString();
  const res = db
    .prepare(
      'INSERT INTO inquiries (name, phone, email, message, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(input.name, input.phone, input.email || null, input.message, now);

  return {
    id: Number(res.lastInsertRowid),
    createdAt: now
  };
}
