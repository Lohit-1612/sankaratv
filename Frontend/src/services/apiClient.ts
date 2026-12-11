import { frontendEnv } from '../config/env';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = frontendEnv.VITE_API_BASE_URL.replace(/\/$/, '');
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {})
      }
    });

    const data = (await response.json()) as T & {
      error?: { code?: string; message?: string };
    };

    if (!response.ok) {
      throw new ApiClientError(
        response.status,
        data.error?.code ?? 'API_ERROR',
        data.error?.message ?? 'Request failed'
      );
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}
