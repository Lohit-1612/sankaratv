import React, { useEffect } from 'react';
import { frontendEnv } from '../config/env';
import { useCatalog } from '../context/CatalogContext';
import { MainLayout } from '../components/layouts/MainLayout';

export const HomePage: React.FC = () => {
  const { volumes, settings, loading, error, reload } = useCatalog();

  useEffect(() => {
    document.title = frontendEnv.VITE_APP_NAME;
  }, []);

  if (loading) {
    return (
      <div className="ss-silk flex min-h-screen flex-col items-center justify-center px-6 text-center text-ivory">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold-soft border-t-transparent" />
        <p className="mt-4 text-sm text-gold-soft">
          Loading {frontendEnv.VITE_BRAND_NAME} catalog...
        </p>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="ss-silk flex min-h-screen flex-col items-center justify-center px-6 text-center text-ivory">
        <div className="max-w-md rounded-3xl border border-gold/40 bg-maroon-shadow/80 p-8 shadow-2xl">
          <h1 className="text-xl font-bold text-gold-soft">
            Catalog Temporarily Unavailable
          </h1>
          <p className="mt-2 text-sm text-ivory/80">
            {error ?? 'Please verify the backend API server is running.'}
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="ss-btn-gold mt-6"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return <MainLayout volumes={volumes} settings={settings} />;
};
