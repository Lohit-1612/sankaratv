import fs from 'node:fs';
import path from 'node:path';
import type { z } from 'zod';
import { env } from '../config/env.js';
import { getDatabase } from '../db/database.js';
import type {
  AdminUser,
  DashboardMetrics,
  Inquiry,
  Order,
  OrderStatus,
  SiteSettings,
  Volume
} from '../types/domain.js';
import { NotFoundError, UnauthorizedError } from '../utils/errors.js';
import { signAuthToken, verifyPassword } from '../utils/security.js';
import type {
  updateSettingsSchema,
  updateVolumeSchema
} from '../validators/schemas.js';
import { getSiteSettings, getVolumeById, listVolumes } from './catalogService.js';
import { mapOrderWithItems } from './orderService.js';

interface AdminUserRow {
  id: number;
  email: string;
  password_hash: string;
  role: 'admin';
}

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

interface InquiryRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  created_at: string;
}

export function authenticateAdmin(
  email: string,
  password: string
): { token: string; user: AdminUser } {
  const db = getDatabase();
  const row = db
    .prepare('SELECT id, email, password_hash, role FROM admin_users WHERE LOWER(email) = LOWER(?)')
    .get(email) as AdminUserRow | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = signAuthToken({
    sub: String(row.id),
    email: row.email,
    role: 'admin'
  });

  return {
    token,
    user: {
      id: row.id,
      email: row.email,
      role: row.role
    }
  };
}

export function getDashboardMetrics(): DashboardMetrics {
  const db = getDatabase();

  const orderAgg = db
    .prepare(`
      SELECT
        COUNT(*) AS totalOrders,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS deliveredOrders,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN grand_total ELSE 0 END), 0) AS totalRevenue
      FROM orders
    `)
    .get() as {
      totalOrders: number;
      pendingOrders: number | null;
      deliveredOrders: number | null;
      totalRevenue: number;
    };

  const volAgg = db
    .prepare(`
      SELECT
        COUNT(*) AS totalVolumes,
        SUM(CASE WHEN cover_image_url IS NOT NULL AND cover_image_url != '' THEN 1 ELSE 0 END) AS volumesWithCovers
      FROM volumes
    `)
    .get() as {
      totalVolumes: number;
      volumesWithCovers: number | null;
    };

  const inqAgg = db
    .prepare('SELECT COUNT(*) AS totalInquiries FROM inquiries')
    .get() as { totalInquiries: number };

  return {
    totalOrders: orderAgg.totalOrders,
    pendingOrders: orderAgg.pendingOrders ?? 0,
    deliveredOrders: orderAgg.deliveredOrders ?? 0,
    totalRevenue: orderAgg.totalRevenue,
    totalVolumes: volAgg.totalVolumes,
    volumesWithCovers: volAgg.volumesWithCovers ?? 0,
    totalInquiries: inqAgg.totalInquiries
  };
}

export function updateVolumeById(
  id: number,
  input: z.infer<typeof updateVolumeSchema>
): Volume {
  const existing = getVolumeById(id);
  if (!existing) {
    throw new NotFoundError('Volume not found');
  }

  const db = getDatabase();
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    if (input.isLatestRelease === true) {
      db.prepare('UPDATE volumes SET is_latest_release = 0').run();
    }

    db.prepare(`
      UPDATE volumes
      SET title = ?,
          description = ?,
          price = ?,
          delivery_fee = ?,
          is_latest_release = ?,
          in_stock = ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      input.title ?? existing.title,
      input.description ?? existing.description,
      input.price ?? existing.price,
      input.deliveryFee ?? existing.deliveryFee,
      input.isLatestRelease !== undefined
        ? input.isLatestRelease
          ? 1
          : 0
        : existing.isLatestRelease
          ? 1
          : 0,
      input.inStock !== undefined
        ? input.inStock
          ? 1
          : 0
        : existing.inStock
          ? 1
          : 0,
      now,
      id
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const updated = getVolumeById(id);
  if (!updated) throw new NotFoundError('Volume not found');
  return updated;
}

export function updateVolumeCoverImage(id: number, filename: string): Volume {
  const existing = getVolumeById(id);
  if (!existing) {
    throw new NotFoundError('Volume not found');
  }

  const relativeUrl = `/uploads/covers/${filename}`;
  const db = getDatabase();
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE volumes SET cover_image_url = ?, updated_at = ? WHERE id = ?'
  ).run(relativeUrl, now, id);

  if (
    existing.coverImageUrl &&
    existing.coverImageUrl.startsWith('/uploads/covers/')
  ) {
    const oldFilename = path.basename(existing.coverImageUrl);
    const oldFilePath = path.join(
      env.RESOLVED_PUBLIC_DIR,
      'uploads',
      'covers',
      oldFilename
    );
    if (oldFilename !== filename && fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath);
    }
  }

  const updated = getVolumeById(id);
  if (!updated) throw new NotFoundError('Volume not found');
  return updated;
}

export function listAllOrders(): Order[] {
  const db = getDatabase();
  const orderRows = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200')
    .all() as unknown as OrderRow[];

  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(', ');
  const itemRows = db
    .prepare(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`
    )
    .all(...orderIds) as unknown as OrderItemRow[];

  const itemsByOrderId = new Map<number, OrderItemRow[]>();
  for (const item of itemRows) {
    const list = itemsByOrderId.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrderId.set(item.order_id, list);
  }

  return orderRows.map((row) =>
    mapOrderWithItems(row, itemsByOrderId.get(row.id) ?? [])
  );
}

export function updateOrderStatus(id: number, status: OrderStatus): Order {
  const db = getDatabase();
  const existing = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(id) as OrderRow | undefined;
  if (!existing) {
    throw new NotFoundError('Order not found');
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
    status,
    now,
    id
  );

  const updated = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(id) as unknown as OrderRow;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(id) as unknown as OrderItemRow[];

  return mapOrderWithItems(updated, items);
}

export function updateSiteSettings(
  input: z.infer<typeof updateSettingsSchema>
): SiteSettings {
  const db = getDatabase();
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE site_settings
    SET series_title = ?,
        tamil_series_title = ?,
        eyebrow_tamil = ?,
        tagline = ?,
        author = ?,
        publisher = ?,
        language = ?,
        bundle_title = ?,
        bundle_subtitle = ?,
        bundle_price = ?,
        bundle_delivery_fee = ?,
        whatsapp_number = ?,
        support_email = ?,
        checkout_notice = ?,
        updated_at = ?
    WHERE id = 1
  `).run(
    input.seriesTitle,
    input.tamilSeriesTitle,
    input.eyebrowTamil,
    input.tagline,
    input.author,
    input.publisher,
    input.language,
    input.bundleTitle,
    input.bundleSubtitle,
    input.bundlePrice,
    input.bundleDeliveryFee,
    input.whatsappNumber,
    input.supportEmail,
    input.checkoutNotice,
    now
  );

  return getSiteSettings();
}

export function listAllInquiries(): Inquiry[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 100')
    .all() as unknown as InquiryRow[];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    message: row.message,
    createdAt: row.created_at
  }));
}

export { listVolumes };
