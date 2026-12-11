import React, { useState } from 'react';
import type { Order, OrderStatus } from '../../types/admin';
import { OrderRowCard } from '../molecules/OrderRowCard';

interface OrdersPanelProps {
  orders: Order[];
  onUpdateStatus: (orderId: number, status: OrderStatus) => Promise<void>;
}

export const OrdersPanel: React.FC<OrdersPanelProps> = ({
  orders,
  onUpdateStatus
}) => {
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const filtered =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-maroon">Customer Orders</h2>
          <p className="text-xs text-ink-soft">
            Review delivery details and update fulfillment statuses.
          </p>
        </div>

        <select
          aria-label="Filter orders by status"
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'all' | OrderStatus)}
          className="rounded-xl border border-maroon/25 bg-white px-3.5 py-2 text-xs font-semibold text-maroon focus:outline-none"
        >
          <option value="all">All Orders ({orders.length})</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-gold/30 bg-white p-10 text-center text-sm text-ink-soft">
          No orders match this status yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <OrderRowCard
              key={order.id}
              order={order}
              onStatusChange={onUpdateStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
};
