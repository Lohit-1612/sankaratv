import { Router } from 'express';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { getCatalogPayload, getSiteSettings } from '../services/catalogService.js';
import {
  createInquiry,
  createOrder,
  findOrderByCodeAndPhone
} from '../services/orderService.js';
import { ValidationError } from '../utils/errors.js';
import { logEvent } from '../utils/logger.js';
import { createInquirySchema, createOrderSchema } from '../validators/schemas.js';

export const publicRouter = Router();
const orderLimiter = createRateLimiter(20, 60 * 1000);

publicRouter.get('/catalog', (_req, res) => {
  res.status(200).json(getCatalogPayload());
});

publicRouter.get('/settings', (_req, res) => {
  res.status(200).json({ settings: getSiteSettings() });
});

publicRouter.post('/orders', orderLimiter, (req, res, next) => {
  try {
    const parsed = createOrderSchema.parse(req.body);
    const idempotencyKey = req.header('idempotency-key')?.trim() || undefined;
    const { order, fromIdempotencyCache } = createOrder(parsed, idempotencyKey);

    logEvent('info', 'Order created', {
      trace_id: req.traceId,
      orderCode: order.orderCode,
      grandTotal: order.grandTotal,
      fromIdempotencyCache
    });

    res.status(fromIdempotencyCache ? 200 : 201).json({ order });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/orders/:orderCode', (req, res, next) => {
  try {
    const orderCode = req.params['orderCode'];
    const phone = String(req.query['phone'] ?? '').trim();
    if (!orderCode) {
      throw new ValidationError('Order code is required');
    }
    const order = findOrderByCodeAndPhone(orderCode, phone);
    res.status(200).json({ order });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/inquiries', orderLimiter, (req, res, next) => {
  try {
    const parsed = createInquirySchema.parse(req.body);
    const created = createInquiry(parsed);
    logEvent('info', 'Customer inquiry received', {
      trace_id: req.traceId,
      inquiryId: created.id
    });
    res.status(201).json({ inquiry: created });
  } catch (err) {
    next(err);
  }
});
