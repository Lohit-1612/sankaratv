import React, { useState } from 'react';
import { formatInr } from '../../services/adminApi';
import type { Order, OrderStatus } from '../../types/admin';
import { StatusBadge } from '../atoms/StatusBadge';

interface OrderRowCardProps {
  order: Order;
  onStatusChange: (orderId: number, nextStatus: OrderStatus) => Promise<void>;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled'
];

export const OrderRowCard: React.FC<OrderRowCardProps> = ({
  order,
  onStatusChange
}) => {
  const [updating, setUpdating] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setUpdating(true);
    try {
      await onStatusChange(order.id, e.target.value as OrderStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gold/35 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gold/20 pb-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-maroon">{order.orderCode}</span>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-xs text-ink-soft">
            {new Date(order.createdAt).toLocaleString()} · Payment:{' '}
            <span className="font-medium uppercase">{order.paymentMethod}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-maroon">
            {formatInr(order.grandTotal)}
          </span>
          <select
            aria-label={`Update status for ${order.orderCode}`}
            value={order.status}
            disabled={updating}
            onChange={handleChange}
            className="rounded-xl border border-maroon/25 bg-ivory px-3 py-1.5 text-xs font-semibold capitalize text-maroon focus:outline-none"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 grid gap-4 text-xs sm:grid-cols-2">
        <div>
          <p className="font-semibold text-ink">Customer &amp; Delivery</p>
          <p className="mt-1 text-ink-soft">
            {order.customerName} · {order.customerPhone}
          </p>
          <p className="text-ink-soft">
            {order.shippingAddress}, {order.city}, {order.state} –{' '}
            {order.pincode}
          </p>
        </div>

        <div>
          <p className="font-semibold text-ink">Items Ordered</p>
          <ul className="mt-1 space-y-1 text-ink-soft">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>
                  {item.itemTitle} × {item.quantity}
                </span>
                <span className="font-medium text-ink">
                  {formatInr(item.lineSubtotal + item.lineDelivery)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
