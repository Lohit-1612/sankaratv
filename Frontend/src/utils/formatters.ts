import { frontendEnv } from '../config/env';

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function resolveAssetUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const base = frontendEnv.VITE_ASSETS_BASE_URL.replace(/\/$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${cleanPath}`;
}

export function buildWhatsAppOrderLink(
  whatsappNumber: string,
  summaryText: string
): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(summaryText);
  return `https://wa.me/${digits}?text=${encoded}`;
}
