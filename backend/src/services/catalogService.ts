import { getDatabase } from '../db/database.js';
import type { SiteSettings, Volume } from '../types/domain.js';

interface VolumeRow {
  id: number;
  volume_number: number;
  slug: string;
  series_title: string;
  tamil_series_title: string;
  title: string;
  description: string;
  price: number;
  delivery_fee: number;
  is_latest_release: number;
  in_stock: number;
  cover_image_url: string | null;
  language: string;
  author: string;
  publisher: string;
  updated_at: string;
}

interface SiteSettingsRow {
  series_title: string;
  tamil_series_title: string;
  eyebrow_tamil: string;
  tagline: string;
  author: string;
  publisher: string;
  language: string;
  bundle_title: string;
  bundle_subtitle: string;
  bundle_price: number;
  bundle_delivery_fee: number;
  whatsapp_number: string;
  support_email: string;
  checkout_notice: string;
  updated_at: string;
}

export function mapVolumeRow(row: VolumeRow): Volume {
  return {
    id: row.id,
    volumeNumber: row.volume_number,
    slug: row.slug,
    seriesTitle: row.series_title,
    tamilSeriesTitle: row.tamil_series_title,
    title: row.title,
    description: row.description,
    price: row.price,
    deliveryFee: row.delivery_fee,
    isLatestRelease: row.is_latest_release === 1,
    inStock: row.in_stock === 1,
    coverImageUrl: row.cover_image_url,
    language: row.language,
    author: row.author,
    publisher: row.publisher,
    updatedAt: row.updated_at
  };
}

export function mapSettingsRow(row: SiteSettingsRow): SiteSettings {
  return {
    seriesTitle: row.series_title,
    tamilSeriesTitle: row.tamil_series_title,
    eyebrowTamil: row.eyebrow_tamil,
    tagline: row.tagline,
    author: row.author,
    publisher: row.publisher,
    language: row.language,
    bundleTitle: row.bundle_title,
    bundleSubtitle: row.bundle_subtitle,
    bundlePrice: row.bundle_price,
    bundleDeliveryFee: row.bundle_delivery_fee,
    whatsappNumber: row.whatsapp_number,
    supportEmail: row.support_email,
    checkoutNotice: row.checkout_notice,
    updatedAt: row.updated_at
  };
}

export function listVolumes(): Volume[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM volumes ORDER BY volume_number ASC')
    .all() as unknown as VolumeRow[];
  return rows.map(mapVolumeRow);
}

export function getVolumeById(id: number): Volume | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM volumes WHERE id = ?')
    .get(id) as VolumeRow | undefined;
  return row ? mapVolumeRow(row) : null;
}

export function getSiteSettings(): SiteSettings {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM site_settings WHERE id = 1')
    .get() as SiteSettingsRow | undefined;
  if (!row) {
    throw new Error('Site settings row missing from database');
  }
  return mapSettingsRow(row);
}

export function getCatalogPayload(): {
  volumes: Volume[];
  settings: SiteSettings;
} {
  return {
    volumes: listVolumes(),
    settings: getSiteSettings()
  };
}
