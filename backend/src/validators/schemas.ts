import { z } from 'zod';

export const orderItemInputSchema = z
  .object({
    itemType: z.enum(['volume', 'bundle']),
    volumeId: z.number().int().positive().nullable().optional(),
    quantity: z.number().int().min(1).max(50)
  })
  .superRefine((val, ctx) => {
    if (val.itemType === 'volume' && !val.volumeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'volumeId is required when itemType is volume'
      });
    }
  });

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,18}$/, 'Enter a valid phone number'),
  customerEmail: z
    .string()
    .trim()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
  shippingAddress: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, 'PIN code must be 6 digits'),
  paymentMethod: z.enum(['cod', 'online_request', 'whatsapp']).default('cod'),
  notes: z.string().trim().max(400).optional(),
  items: z.array(orderItemInputSchema).min(1).max(20)
});

export const updateVolumeSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(10).max(1000).optional(),
  price: z.number().int().min(1).max(100000).optional(),
  deliveryFee: z.number().int().min(0).max(5000).optional(),
  isLatestRelease: z.boolean().optional(),
  inStock: z.boolean().optional()
});

export const updateSettingsSchema = z.object({
  seriesTitle: z.string().trim().min(2).max(160),
  tamilSeriesTitle: z.string().trim().min(2).max(160),
  eyebrowTamil: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(5).max(240),
  author: z.string().trim().min(2).max(120),
  publisher: z.string().trim().min(2).max(120),
  language: z.string().trim().min(2).max(60),
  bundleTitle: z.string().trim().min(2).max(120),
  bundleSubtitle: z.string().trim().min(2).max(120),
  bundlePrice: z.number().int().min(1).max(200000),
  bundleDeliveryFee: z.number().int().min(0).max(5000),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{8,15}$/, 'WhatsApp number must be digits with country code'),
  supportEmail: z.string().trim().email(),
  checkoutNotice: z.string().trim().min(5).max(500)
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200)
});

export const createInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,18}$/, 'Enter a valid phone number'),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
  message: z.string().trim().min(5).max(1000)
});
