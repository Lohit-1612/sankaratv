import { Router } from 'express';
import { getDatabase } from '../db/database.js';

export const healthRouter = Router();

healthRouter.get('/live', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'sankaratv-backend',
    timestamp: new Date().toISOString()
  });
});

healthRouter.get('/ready', (_req, res) => {
  try {
    const db = getDatabase();
    db.prepare('SELECT 1 AS ok').get();
    res.status(200).json({
      status: 'ready',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch {
    res.status(503).json({
      status: 'unavailable',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
});
