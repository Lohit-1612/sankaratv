import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

declare global {
  namespace Express {
    interface Request {
      traceId?: string;
      adminUser?: {
        id: number;
        email: string;
        role: 'admin';
      };
    }
  }
}

export function traceMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const incomingTraceParent = req.header('traceparent');
  const incomingTraceId = req.header('x-trace-id');
  const traceId = incomingTraceId || incomingTraceParent || crypto.randomUUID();
  req.traceId = traceId;
  res.setHeader('x-trace-id', traceId);
  next();
}
