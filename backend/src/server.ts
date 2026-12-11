import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabase, initDatabase } from './db/database.js';
import { logEvent } from './utils/logger.js';

initDatabase();

const app = createApp();
const server = app.listen(env.PORT, env.HOST, () => {
  logEvent('info', 'Sri Sankara TV backend server started', {
    host: env.HOST,
    port: env.PORT,
    publicDir: env.RESOLVED_PUBLIC_DIR,
    frontendOrigin: env.FRONTEND_ORIGIN,
    adminOrigin: env.ADMIN_ORIGIN
  });
});

function shutdown(signal: string): void {
  logEvent('info', `Received ${signal}, shutting down gracefully`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
