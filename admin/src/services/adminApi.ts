import { adminEnv } from '../config/env';
import type {
  AdminUser,
  DashboardMetrics,
  Order,
  OrderStatus,
  SiteSettings,
  Volume
} from '../types/admin';

const TOKEN_STORAGE_KEY = 'sankaratv_admin_token';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

export function resolveAssetUrl(pathOrUrl: string | null): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const base = adminEnv.VITE_ASSETS_BASE_URL.replace(/\/$/, '');
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${clean}`;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

async function adminRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  isMultipart = false
): Promise<T> {
  const baseUrl = adminEnv.VITE_API_BASE_URL.replace(/\/$/, '');
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const token = getStoredToken();

  const headers: Record<string, string> = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined)
    }
  });

  const data = (await res.json()) as T & {
    error?: { code?: string; message?: string };
  };

  if (!res.ok) {
    if (res.status === 401) {
      setStoredToken(null);
    }
    throw new Error(data.error?.message ?? 'Admin API request failed');
  }

  return data;
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; user: AdminUser }> {
  const result = await adminRequest<{ token: string; user: AdminUser }>(
    '/admin/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }
  );
  setStoredToken(result.token);
  return result;
}

export async function fetchMe(): Promise<AdminUser> {
  const res = await adminRequest<{ user: AdminUser }>('/admin/me');
  return res.user;
}

export async function fetchDashboard(): Promise<DashboardMetrics> {
  const res = await adminRequest<{ metrics: DashboardMetrics }>('/admin/dashboard');
  return res.metrics;
}

export async function fetchVolumes(): Promise<Volume[]> {
  const res = await adminRequest<{ volumes: Volume[] }>('/admin/volumes');
  return res.volumes;
}

export async function updateVolume(
  id: number,
  payload: Partial<
    Pick<
      Volume,
      'title' | 'description' | 'price' | 'deliveryFee' | 'isLatestRelease' | 'inStock'
    >
  >
): Promise<Volume> {
  const res = await adminRequest<{ volume: Volume }>(`/admin/volumes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
  return res.volume;
}

export async function uploadVolumeCover(
  id: number,
  file: File
): Promise<Volume> {
  const formData = new FormData();
  formData.append('cover', file);

  const res = await adminRequest<{ volume: Volume }>(
    `/admin/volumes/${id}/cover`,
    {
      method: 'POST',
      body: formData
    },
    true
  );
  return res.volume;
}

export async function fetchOrders(): Promise<Order[]> {
  const res = await adminRequest<{ orders: Order[] }>('/admin/orders');
  return res.orders;
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus
): Promise<Order> {
  const res = await adminRequest<{ order: Order }>(
    `/admin/orders/${id}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }
  );
  return res.order;
}

export async function fetchSettings(): Promise<SiteSettings> {
  const res = await adminRequest<{ settings: SiteSettings }>('/admin/settings');
  return res.settings;
}

export async function updateSettings(
  payload: Omit<SiteSettings, 'updatedAt'>
): Promise<SiteSettings> {
  const res = await adminRequest<{ settings: SiteSettings }>('/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  return res.settings;
}
