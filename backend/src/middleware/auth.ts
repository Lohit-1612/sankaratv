import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../utils/errors.js';
import { verifyAuthToken } from '../utils/security.js';

export function requireAdminAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.header('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or invalid authorization token'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAuthToken(token);
  if (!payload) {
    next(new UnauthorizedError('Session expired or invalid token'));
    return;
  }

  req.adminUser = {
    id: Number(payload.sub),
    email: payload.email,
    role: payload.role
  };
  next();
}
