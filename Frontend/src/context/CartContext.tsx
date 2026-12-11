import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, SiteSettings, Volume } from '../types/catalog';

interface ToastState {
  id: number;
  label: string;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  deliveryTotal: number;
  grandTotal: number;
  isDrawerOpen: boolean;
  toast: ToastState | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  dismissToast: () => void;
  addVolumeToCart: (volume: Volume, quantity?: number, openAfter?: boolean) => void;
  addBundleToCart: (settings: SiteSettings, quantity?: number, openAfter?: boolean) => void;
  updateQuantity: (key: string, nextQuantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = 'sankaratv_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const upsertItem = (newItem: CartItem, openAfter: boolean) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.key === newItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === newItem.key
            ? { ...item, quantity: Math.min(50, item.quantity + newItem.quantity) }
            : item
        );
      }
      return [...prev, newItem];
    });

    if (openAfter) {
      setIsDrawerOpen(true);
      setToast(null);
    } else {
      setToast({ id: Date.now(), label: newItem.title });
    }
  };

  const addVolumeToCart = (volume: Volume, quantity = 1, openAfter = false) => {
    upsertItem(
      {
        key: `volume-${volume.id}`,
        itemType: 'volume',
        volumeId: volume.id,
        volumeNumber: volume.volumeNumber,
        title: `${volume.seriesTitle} – ${volume.title}`,
        subtitle: `${volume.language} · ${volume.title}`,
        unitPrice: volume.price,
        deliveryFeePerUnit: volume.deliveryFee,
        coverImageUrl: volume.coverImageUrl,
        quantity
      },
      openAfter
    );
  };

  const addBundleToCart = (
    settings: SiteSettings,
    quantity = 1,
    openAfter = false
  ) => {
    upsertItem(
      {
        key: 'bundle-complete',
        itemType: 'bundle',
        volumeId: null,
        volumeNumber: null,
        title: settings.bundleTitle,
        subtitle: settings.bundleSubtitle,
        unitPrice: settings.bundlePrice,
        deliveryFeePerUnit: settings.bundleDeliveryFee,
        coverImageUrl: null,
        quantity
      },
      openAfter
    );
  };

  const updateQuantity = (key: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(50, nextQuantity) }
          : item
      )
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    let totalCount = 0;
    let subtotal = 0;
    let deliveryTotal = 0;

    for (const item of items) {
      totalCount += item.quantity;
      subtotal += item.unitPrice * item.quantity;
      deliveryTotal += item.deliveryFeePerUnit * item.quantity;
    }

    return {
      totalCount,
      subtotal,
      deliveryTotal,
      grandTotal: subtotal + deliveryTotal
    };
  }, [items]);

  const value: CartContextValue = {
    items,
    ...totals,
    isDrawerOpen,
    toast,
    openDrawer: () => {
      setIsDrawerOpen(true);
      setToast(null);
    },
    closeDrawer: () => setIsDrawerOpen(false),
    dismissToast: () => setToast(null),
    addVolumeToCart,
    addBundleToCart,
    updateQuantity,
    removeItem,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
