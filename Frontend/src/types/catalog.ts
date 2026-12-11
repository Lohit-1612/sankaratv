export interface Volume {
  id: number;
  volumeNumber: number;
  slug: string;
  seriesTitle: string;
  tamilSeriesTitle: string;
  title: string;
  description: string;
  price: number;
  deliveryFee: number;
  isLatestRelease: boolean;
  inStock: boolean;
  coverImageUrl: string | null;
  language: string;
  author: string;
  publisher: string;
  updatedAt: string;
}

export interface SiteSettings {
  seriesTitle: string;
  tamilSeriesTitle: string;
  eyebrowTamil: string;
  tagline: string;
  author: string;
  publisher: string;
  language: string;
  bundleTitle: string;
  bundleSubtitle: string;
  bundlePrice: number;
  bundleDeliveryFee: number;
  whatsappNumber: string;
  supportEmail: string;
  checkoutNotice: string;
  updatedAt: string;
}

export interface CatalogResponse {
  volumes: Volume[];
  settings: SiteSettings;
}

export interface CartItem {
  key: string;
  itemType: 'volume' | 'bundle';
  volumeId: number | null;
  volumeNumber: number | null;
  title: string;
  subtitle: string;
  unitPrice: number;
  deliveryFeePerUnit: number;
  coverImageUrl: string | null;
  quantity: number;
}

export type PaymentMethod = 'cod' | 'online_request' | 'whatsapp';

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: Array<{
    itemType: 'volume' | 'bundle';
    volumeId: number | null;
    quantity: number;
  }>;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  deliveryTotal: number;
  grandTotal: number;
  items: Array<{
    id: number;
    itemType: 'volume' | 'bundle';
    volumeId: number | null;
    itemTitle: string;
    unitPrice: number;
    deliveryFeePerUnit: number;
    quantity: number;
    lineSubtotal: number;
    lineDelivery: number;
  }>;
  createdAt: string;
}
