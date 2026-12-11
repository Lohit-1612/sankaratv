import type { CatalogResponse } from '../types/catalog';
import { apiRequest } from './apiClient';

export async function fetchCatalog(): Promise<CatalogResponse> {
  return apiRequest<CatalogResponse>('/catalog');
}
