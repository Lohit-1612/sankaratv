import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';
import { fetchCatalog } from '../services/catalogService';
import type { SiteSettings, Volume } from '../types/catalog';

interface CatalogContextValue {
  volumes: Volume[];
  settings: SiteSettings | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCatalog();
      setVolumes(data.volumes);
      setSettings(data.settings);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load catalog from backend API.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <CatalogContext.Provider
      value={{ volumes, settings, loading, error, reload }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
