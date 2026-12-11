import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  ShoppingBag,
  X
} from 'lucide-react';
import { z } from 'zod';
import { useCart } from '../../context/CartContext';
import { ApiClientError } from '../../services/apiClient';
import { submitOrder } from '../../services/orderService';
import type { OrderRecord, PaymentMethod, SiteSettings } from '../../types/catalog';
import { buildWhatsAppOrderLink, formatInr } from '../../utils/formatters';
import { CartLineItem } from '../cards/CartLineItem';
import { Button } from '../ui/Button';
import { GoldRule } from '../ui/GoldRule';
import { InputField } from '../ui/InputField';

interface CartDrawerProps {
  settings: SiteSettings;
}

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,18}$/, 'Enter a valid 10-digit phone number'),
  customerEmail: z
    .string()
    .trim()
    .email('Enter a valid email')
    .optional()
    .or(z.literal('')),
  shippingAddress: z.string().trim().min(5, 'Full delivery address is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, 'PIN code must be 6 digits')
});

export const CartDrawer: React.FC<CartDrawerProps> = ({ settings }) => {
  const {
    items,
    totalCount,
    subtotal,
    deliveryTotal,
    grandTotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart
  } = useCart();

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [formState, setFormState] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    shippingAddress: '',
    city: '',
    state: '',
    pincode: '',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  const whatsappSummary = useMemo(() => {
    const lines = items.map(
      (item) =>
        `• ${item.title} × ${item.quantity} = ${formatInr(
          (item.unitPrice + item.deliveryFeePerUnit) * item.quantity
        )}`
    );
    return [
      `Namaste Sri Sankara TV,`,
      `I would like to order:`,
      ...lines,
      `Subtotal: ${formatInr(subtotal)}`,
      `Delivery: ${deliveryTotal === 0 ? 'Free' : formatInr(deliveryTotal)}`,
      `Total: ${formatInr(grandTotal)}`
    ].join('\n');
  }, [items, subtotal, deliveryTotal, grandTotal]);

  if (!isDrawerOpen) return null;

  const resetAndClose = () => {
    setStep('cart');
    setSubmitError(null);
    setErrors({});
    closeDrawer();
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = checkoutSchema.safeParse(formState);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const order = await submitOrder(
        {
          customerName: parsed.data.customerName,
          customerPhone: parsed.data.customerPhone,
          customerEmail: parsed.data.customerEmail || undefined,
          shippingAddress: parsed.data.shippingAddress,
          city: parsed.data.city,
          state: parsed.data.state,
          pincode: parsed.data.pincode,
          paymentMethod,
          notes: formState.notes || undefined,
          items: items.map((item) => ({
            itemType: item.itemType,
            volumeId: item.volumeId,
            quantity: item.quantity
          }))
        },
        idempotencyKey
      );

      setConfirmedOrder(order);
      clearCart();
      setStep('confirmed');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          'Unable to place order right now. You can also place it via WhatsApp below.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      className="fixed inset-0 z-50 flex justify-end bg-maroon-shadow/65 backdrop-blur-xs"
    >
      <div className="animate-drawer-in flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="ss-silk flex items-center justify-between border-b border-gold/30 px-6 py-4 text-ivory">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-soft" />
            <h2 className="text-lg font-semibold">
              {step === 'confirmed'
                ? 'Order Confirmed'
                : `Your Cart (${totalCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/45 text-gold-soft transition hover:bg-maroon cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-4 rounded-2xl border border-gold/40 bg-white p-6 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-maroon">
                Thank You, {confirmedOrder.customerName}!
              </h3>
              <p className="text-sm text-ink-soft">
                Your order has been received by {settings.publisher}.
              </p>
              <div className="rounded-xl border border-gold/30 bg-ivory p-3.5 text-sm">
                <p className="text-xs text-ink-soft">Order Reference Code</p>
                <p className="mt-0.5 text-lg font-bold tracking-wide text-maroon">
                  {confirmedOrder.orderCode}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  Total: {formatInr(confirmedOrder.grandTotal)} · Status:{' '}
                  <span className="font-semibold capitalize">
                    {confirmedOrder.status}
                  </span>
                </p>
              </div>

              <a
                href={buildWhatsAppOrderLink(
                  settings.whatsappNumber,
                  `Order ${confirmedOrder.orderCode} placed for ${formatInr(
                    confirmedOrder.grandTotal
                  )}. Name: ${confirmedOrder.customerName}, Phone: ${confirmedOrder.customerPhone}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-sm font-medium text-white hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                Share Order on WhatsApp
              </a>
              <Button
                variant="maroon-outline"
                onClick={resetAndClose}
                className="w-full"
              >
                Continue browsing
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-cream text-maroon">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold text-ink">
                Your cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-ink-soft">
                Begin your journey with any of the six volumes.
              </p>
              <a
                href="#ss-collection"
                onClick={resetAndClose}
                className="ss-btn-saffron mt-6"
              >
                Explore the collection
              </a>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3">
              {items.map((item) => (
                <CartLineItem
                  key={item.key}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          ) : (
            <form
              id="ss-checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="space-y-3.5"
            >
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to cart items
              </button>

              <p className="rounded-xl border border-gold/30 bg-cream/60 p-3 text-xs leading-relaxed text-ink-soft">
                {settings.checkoutNotice}
              </p>

              <InputField
                label="Full Name *"
                placeholder="Enter recipient name"
                value={formState.customerName}
                error={errors['customerName']}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, customerName: e.target.value }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputField
                  label="Phone Number *"
                  placeholder="98XXXXXXXX"
                  value={formState.customerPhone}
                  error={errors['customerPhone']}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      customerPhone: e.target.value
                    }))
                  }
                />
                <InputField
                  label="Email (optional)"
                  type="email"
                  placeholder="you@example.com"
                  value={formState.customerEmail}
                  error={errors['customerEmail']}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      customerEmail: e.target.value
                    }))
                  }
                />
              </div>

              <InputField
                label="Delivery Address *"
                placeholder="Door no, Street, Locality"
                value={formState.shippingAddress}
                error={errors['shippingAddress']}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    shippingAddress: e.target.value
                  }))
                }
              />

              <div className="grid grid-cols-3 gap-2.5">
                <InputField
                  label="City *"
                  placeholder="Chennai"
                  value={formState.city}
                  error={errors['city']}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, city: e.target.value }))
                  }
                />
                <InputField
                  label="State *"
                  placeholder="Tamil Nadu"
                  value={formState.state}
                  error={errors['state']}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, state: e.target.value }))
                  }
                />
                <InputField
                  label="PIN Code *"
                  placeholder="600001"
                  maxLength={6}
                  value={formState.pincode}
                  error={errors['pincode']}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, pincode: e.target.value }))
                  }
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">
                  Payment Preference
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'cod', label: 'Cash on Delivery' },
                      { id: 'online_request', label: 'UPI / Payment Link' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        paymentMethod === opt.id
                          ? 'border-maroon bg-maroon text-ivory'
                          : 'border-maroon/20 bg-white text-ink hover:border-maroon/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {submitError && (
                <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {submitError}
                </p>
              )}
            </form>
          )}
        </div>

        {items.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-gold/30 bg-white p-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span>{formatInr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>Delivery</span>
                <span
                  className={
                    deliveryTotal === 0 ? 'font-medium text-saffron' : ''
                  }
                >
                  {deliveryTotal === 0 ? 'Free' : formatInr(deliveryTotal)}
                </span>
              </div>
              <GoldRule className="my-2" />
              <div className="flex justify-between text-base font-bold text-maroon">
                <span>Total</span>
                <span>{formatInr(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <div className="mt-4 space-y-2.5">
                <Button
                  variant="saffron"
                  onClick={() => setStep('checkout')}
                  className="w-full"
                >
                  <Lock className="h-4 w-4" />
                  Proceed to Checkout
                </Button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full py-1.5 text-center text-xs font-medium text-maroon hover:underline cursor-pointer"
                >
                  Continue browsing
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <Button
                  type="submit"
                  form="ss-checkout-form"
                  variant="saffron"
                  disabled={submitting}
                  className="w-full"
                >
                  <Lock className="h-4 w-4" />
                  {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
                </Button>
                <a
                  href={buildWhatsAppOrderLink(
                    settings.whatsappNumber,
                    whatsappSummary
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-medium text-white hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order on WhatsApp
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
