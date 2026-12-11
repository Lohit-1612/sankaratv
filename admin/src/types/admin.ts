export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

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

export interface OrderItem {
  id: number;
  itemType: 'volume' | 'bundle';
  itemTitle: string;
  unitPrice: number;
  deliveryFeePerUnit: number;
  quantity: number;
  lineSubtotal: number;
  lineDelivery: number;
}

export interface Order {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'cod' | 'online_request' | 'whatsapp';
  status: OrderStatus;
  subtotal: number;
  deliveryTotal: number;
  grandTotal: number;
  notes: string | null;
  items: OrderItem[];
  createdAt: string;
}

export interface DashboardMetrics {
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  totalVolumes: number;
  volumesWithCovers: number;
  totalInquiries: number;
}

export interface AdminUser {
  id: number;
  email: string;
  role: 'admin';
}
