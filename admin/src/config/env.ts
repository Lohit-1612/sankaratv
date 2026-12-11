import { z } from 'zod';

const adminEnvSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_ASSETS_BASE_URL: z.string().url(),
  VITE_APP_NAME: z.string().min(1),
  VITE_FRONTEND_URL: z.string().url(),
  VITE_LOGO_PATH: z.string().min(1)
});

const parsed = adminEnvSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_ASSETS_BASE_URL: import.meta.env.VITE_ASSETS_BASE_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL,
  VITE_LOGO_PATH: import.meta.env.VITE_LOGO_PATH
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid Admin environment configuration: ${details}`);
}

export const adminEnv = parsed.data;
