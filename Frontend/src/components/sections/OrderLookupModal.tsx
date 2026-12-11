import React, { useState } from 'react';
import { PackageSearch, X } from 'lucide-react';
import { ApiClientError } from '../../services/apiClient';
import { lookupOrder } from '../../services/orderService';
import type { OrderRecord } from '../../types/catalog';
import { formatInr } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';

interface OrderLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrderLookupModal: React.FC<OrderLookupModalProps> = ({
  isOpen,
  onClose
}) => {
  const [orderCode, setOrderCode] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  if (!isOpen) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const found = await lookupOrder(orderCode.trim(), phone.trim());
      setOrder(found);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Could not retrieve order details.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Track Order"
      className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-shadow/70 p-4 backdrop-blur-xs"
    >
      <div className="animate-page-enter w-full max-w-md overflow-hidden rounded-3xl border border-gold/40 bg-ivory shadow-2xl">
        <div className="ss-silk flex items-center justify-between px-6 py-4 text-ivory">
          <div className="flex items-center gap-2">
            <PackageSearch className="h-5 w-5 text-gold-soft" />
            <h2 className="text-base font-semibold">Track Your Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track order modal"
            className="rounded-full p-1 text-gold-soft hover:bg-maroon cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="space-y-4 p-6">
          <InputField
            label="Order Reference Code"
            placeholder="e.g. SSTV-20261211-AB12"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            required
          />
          <InputField
            label="Phone Number"
            placeholder="Phone used at checkout"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          {error && <p className="text-xs text-red-600">{error}</p>}

          <Button type="submit" variant="saffron" disabled={loading} className="w-full">
            {loading ? 'Checking...' : 'Check Order Status'}
          </Button>

          {order && (
            <div className="rounded-2xl border border-gold/35 bg-white p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-maroon">{order.orderCode}</span>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold capitalize text-maroon">
                  {order.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                {order.customerName} · {order.city}, {order.state} -{' '}
                {order.pincode}
              </p>
              <ul className="mt-2.5 space-y-1 border-t border-gold/20 pt-2 text-xs">
                {order.items.map((it) => (
                  <li key={it.id} className="flex justify-between">
                    <span>
                      {it.itemTitle} × {it.quantity}
                    </span>
                    <span className="font-medium">
                      {formatInr(it.lineSubtotal + it.lineDelivery)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 border-t border-gold/20 pt-2 text-right font-bold text-maroon">
                Total: {formatInr(order.grandTotal)}
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
