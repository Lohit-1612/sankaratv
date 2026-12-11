import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/security.js';
import { logEvent } from '../utils/logger.js';

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (!dbInstance) {
    throw new Error('Database has not been initialized');
  }
  return dbInstance;
}

export function initDatabase(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbDir = path.dirname(env.RESOLVED_DATABASE_PATH);
  fs.mkdirSync(dbDir, { recursive: true });

  const db = new DatabaseSync(env.RESOLVED_DATABASE_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  const schemaSql = fs.readFileSync(env.RESOLVED_SCHEMA_PATH, 'utf8');
  db.exec(schemaSql);

  seedDefaults(db);
  dbInstance = db;
  logEvent('info', 'SQLite database initialized', {
    databasePath: env.RESOLVED_DATABASE_PATH
  });

  return db;
}

function seedDefaults(db: DatabaseSync): void {
  const now = new Date().toISOString();

  const settingsCount = db
    .prepare('SELECT COUNT(*) AS count FROM site_settings')
    .get() as { count: number };

  if (settingsCount.count === 0) {
    db.prepare(`
      INSERT INTO site_settings (
        id, series_title, tamil_series_title, eyebrow_tamil, tagline,
        author, publisher, language, bundle_title, bundle_subtitle,
        bundle_price, bundle_delivery_fee, whatsapp_number, support_email,
        checkout_notice, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      '1000 Namangal 1000 Kathaigal',
      '1000 நாமங்கள் 1000 கதைகள்',
      'ஸ்ரீ விஷ்ணு சஹஸ்ரநாமம்',
      'Embrace the Divine Names. Discover the Stories.',
      'Dr. U. Ve. Venkatesh',
      'Sri Sankara TV',
      'Tamil',
      'Complete Collection',
      'Volumes 1–6',
      env.BUNDLE_PRICE,
      0,
      env.WHATSAPP_NUMBER,
      'books@srisankaratv.org',
      'Place your order directly online or confirm instantly via WhatsApp with your pre-filled order summary.',
      now
    );
  }

  const volumeCount = db
    .prepare('SELECT COUNT(*) AS count FROM volumes')
    .get() as { count: number };

  if (volumeCount.count === 0) {
    const initialVolumes = [
      {
        volumeNumber: 1,
        slug: 'volume-1',
        title: 'Volume 1',
        description:
          'The opening volume of the series, where the journey through the sacred names and their stories begins.',
        isLatestRelease: 0
      },
      {
        volumeNumber: 2,
        slug: 'volume-2',
        title: 'Volume 2',
        description:
          'The journey continues with more divine names and the mythological stories associated with them.',
        isLatestRelease: 0
      },
      {
        volumeNumber: 3,
        slug: 'volume-3',
        title: 'Volume 3',
        description:
          'Further names of the Sahasranamam, each paired with a story told in simple, engaging Tamil.',
        isLatestRelease: 0
      },
      {
        volumeNumber: 4,
        slug: 'volume-4',
        title: 'Volume 4',
        description:
          'The midpoint of the series: more sacred names and the timeless stories behind them.',
        isLatestRelease: 0
      },
      {
        volumeNumber: 5,
        slug: 'volume-5',
        title: 'Volume 5',
        description:
          'Divine names and their stories for devotional reading at home and with family.',
        isLatestRelease: 0
      },
      {
        volumeNumber: 6,
        slug: 'volume-6',
        title: 'Volume 6',
        description:
          'The latest release in the series: the newest collection of sacred names and their stories.',
        isLatestRelease: 1
      }
    ];

    const insertVolume = db.prepare(`
      INSERT INTO volumes (
        volume_number, slug, series_title, tamil_series_title, title,
        description, price, delivery_fee, is_latest_release, in_stock,
        cover_image_url, language, author, publisher, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const v of initialVolumes) {
      insertVolume.run(
        v.volumeNumber,
        v.slug,
        '1000 Namangal 1000 Kathaigal',
        '1000 நாமங்கள் 1000 கதைகள்',
        v.title,
        v.description,
        env.DEFAULT_VOLUME_PRICE,
        env.DEFAULT_DELIVERY_FEE,
        v.isLatestRelease,
        1,
        null,
        'Tamil',
        'Dr. U. Ve. Venkatesh',
        'Sri Sankara TV',
        now
      );
    }
  }

  const adminRow = db
    .prepare('SELECT id FROM admin_users WHERE email = ?')
    .get(env.ADMIN_EMAIL) as { id: number } | undefined;

  if (!adminRow) {
    db.prepare(`
      INSERT INTO admin_users (email, password_hash, role, created_at)
      VALUES (?, ?, ?, ?)
    `).run(env.ADMIN_EMAIL, hashPassword(env.ADMIN_PASSWORD), 'admin', now);
  }
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
