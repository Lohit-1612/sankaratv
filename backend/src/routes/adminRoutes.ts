import { Router } from 'express';
import { requireAdminAuth } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { coverUploadMiddleware } from '../middleware/upload.js';
import {
  authenticateAdmin,
  getDashboardMetrics,
  listAllInquiries,
  listAllOrders,
  listVolumes,
  updateOrderStatus,
  updateSiteSettings,
  updateVolumeById,
  updateVolumeCoverImage
} from '../services/adminService.js';
import { getSiteSettings } from '../services/catalogService.js';
import { ValidationError } from '../utils/errors.js';
import { logEvent } from '../utils/logger.js';
import {
  adminLoginSchema,
  updateOrderStatusSchema,
  updateSettingsSchema,
  updateVolumeSchema
} from '../validators/schemas.js';

export const adminRouter = Router();
const loginLimiter = createRateLimiter(10, 60 * 1000);

adminRouter.post('/login', loginLimiter, (req, res, next) => {
  try {
    const parsed = adminLoginSchema.parse(req.body);
    const result = authenticateAdmin(parsed.email, parsed.password);
    logEvent('info', 'Admin signed in', {
      trace_id: req.traceId,
      user_id: result.user.id
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

adminRouter.use(requireAdminAuth);

adminRouter.get('/me', (req, res) => {
  res.status(200).json({ user: req.adminUser });
});

adminRouter.get('/dashboard', (_req, res) => {
  res.status(200).json({ metrics: getDashboardMetrics() });
});

adminRouter.get('/volumes', (_req, res) => {
  res.status(200).json({ volumes: listVolumes() });
});

adminRouter.patch('/volumes/:id', (req, res, next) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ValidationError('Invalid volume ID');
    }
    const parsed = updateVolumeSchema.parse(req.body);
    const volume = updateVolumeById(id, parsed);
    res.status(200).json({ volume });
  } catch (err) {
    next(err);
  }
});

adminRouter.post(
  '/volumes/:id/cover',
  coverUploadMiddleware.single('cover'),
  (req, res, next) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        throw new ValidationError('Invalid volume ID');
      }
      if (!req.file) {
        throw new ValidationError('Cover image file is required');
      }
      const volume = updateVolumeCoverImage(id, req.file.filename);
      logEvent('info', 'Volume cover updated', {
        trace_id: req.traceId,
        user_id: req.adminUser?.id,
        volumeId: id,
        filename: req.file.filename
      });
      res.status(200).json({ volume });
    } catch (err) {
      next(err);
    }
  }
);

adminRouter.get('/orders', (_req, res) => {
  res.status(200).json({ orders: listAllOrders() });
});

adminRouter.patch('/orders/:id/status', (req, res, next) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ValidationError('Invalid order ID');
    }
    const parsed = updateOrderStatusSchema.parse(req.body);
    const order = updateOrderStatus(id, parsed.status);
    res.status(200).json({ order });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/settings', (_req, res) => {
  res.status(200).json({ settings: getSiteSettings() });
});

adminRouter.put('/settings', (req, res, next) => {
  try {
    const parsed = updateSettingsSchema.parse(req.body);
    const settings = updateSiteSettings(parsed);
    res.status(200).json({ settings });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/inquiries', (_req, res) => {
  res.status(200).json({ inquiries: listAllInquiries() });
});
