import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, '../..');

dotenv.config({ path: path.resolve(backendRoot, '.env') });

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535),
  HOST: z.string().min(1),
  NODE_ENV: z.enum(['development', 'test', 'production']),
  DATABASE_PATH: z.string().min(1),
  SCHEMA_PATH: z.string().min(1),
  PUBLIC_DIR: z.string().min(1),
  PUBLIC_URL: z.string().url(),
  FRONTEND_ORIGIN: z.string().url(),
  ADMIN_ORIGIN: z.string().url(),
  JWT_SECRET: z.string().min(32),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8),
  WHATSAPP_NUMBER: z.string().min(6).max(20),
  DEFAULT_VOLUME_PRICE: z.coerce.number().int().positive(),
  DEFAULT_DELIVERY_FEE: z.coerce.number().int().min(0),
  BUNDLE_PRICE: z.coerce.number().int().positive()
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid backend environment configuration: ${details}`);
}

export const env = {
  ...parsed.data,
  BACKEND_ROOT: backendRoot,
  RESOLVED_DATABASE_PATH: path.resolve(backendRoot, parsed.data.DATABASE_PATH),
  RESOLVED_SCHEMA_PATH: path.resolve(backendRoot, parsed.data.SCHEMA_PATH),
  RESOLVED_PUBLIC_DIR: path.resolve(backendRoot, parsed.data.PUBLIC_DIR)
} as const;
