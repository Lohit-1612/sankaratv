import type { CreateOrderPayload, OrderRecord } from '../types/catalog';
import { apiRequest } from './apiClient';

export async function submitOrder(
  payload: CreateOrderPayload,
  idempotencyKey: string
): Promise<OrderRecord> {
  const res = await apiRequest<{ order: OrderRecord }>('/orders', {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify(payload)
  });
  return res.order;
}

export async function lookupOrder(
  orderCode: string,
  phone: string
): Promise<OrderRecord> {
  const query = new URLSearchParams({ phone }).toString();
  const res = await apiRequest<{ order: OrderRecord }>(
    `/orders/${encodeURIComponent(orderCode)}?${query}`
  );
  return res.order;
}

export async function submitInquiry(payload: {
  name: string;
  phone: string;
  email?: string;
  message: string;
}): Promise<{ id: number; createdAt: string }> {
  const res = await apiRequest<{ inquiry: { id: number; createdAt: string } }>(
    '/inquiries',
    {
      method: 'POST',
      body: JSON.stringify(payload)
    }
  );
  return res.inquiry;
}
