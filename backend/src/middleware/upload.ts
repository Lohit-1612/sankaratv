import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { ValidationError } from '../utils/errors.js';

const coversDir = path.join(env.RESOLVED_PUBLIC_DIR, 'uploads', 'covers');
fs.mkdirSync(coversDir, { recursive: true });

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp']
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(coversDir, { recursive: true });
    cb(null, coversDir);
  },
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype);
    if (!ext) {
      cb(new ValidationError('Only PNG, JPG, and WebP images are allowed'), '');
      return;
    }
    const rawId = String(req.params['id'] ?? 'vol').replace(/[^0-9]/g, '');
    const uniqueSuffix = crypto.randomBytes(6).toString('hex');
    cb(null, `volume-${rawId || 'item'}-${uniqueSuffix}${ext}`);
  }
});

export const coverUploadMiddleware = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new ValidationError('Only PNG, JPG, and WebP images are allowed'));
      return;
    }
    cb(null, true);
  }
});
