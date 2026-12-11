import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { traceMiddleware } from './middleware/trace.js';
import { adminRouter } from './routes/adminRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';
import { publicRouter } from './routes/publicRoutes.js';

export function createApp(): express.Express {
  const app = express();

  app.use(traceMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  const allowedOrigins = new Set([env.FRONTEND_ORIGIN, env.ADMIN_ORIGIN]);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('CORS origin not allowed'));
      },
      credentials: true
    })
  );

  app.use(express.json({ limit: '1mb' }));

  // Serve the single shared root public folder for all static assets & uploaded covers
  app.use(
    express.static(env.RESOLVED_PUBLIC_DIR, {
      maxAge: env.NODE_ENV === 'production' ? '1d' : 0,
      index: false
    })
  );

  app.use('/health', healthRouter);
  app.use('/api', publicRouter);
  app.use('/api/admin', adminRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Requested endpoint was not found'
      }
    });
  });

  app.use(errorHandler);
  return app;
}
