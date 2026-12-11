import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { SiteSettings, Volume } from '../../types/catalog';
import { ToastNotification } from '../cards/ToastNotification';
import { AboutSection } from '../sections/AboutSection';
import { BundleSection } from '../sections/BundleSection';
import { CartDrawer } from '../sections/CartDrawer';
import { CollectionSection } from '../sections/CollectionSection';
import { HeroSection } from '../sections/HeroSection';
import { OrderLookupModal } from '../sections/OrderLookupModal';
import { SiteFooter } from '../sections/SiteFooter';
import { Topbar } from '../sections/Topbar';
import { Volume6SpotlightSection } from '../sections/Volume6SpotlightSection';
import { WhySeriesSection } from '../sections/WhySeriesSection';

interface MainLayoutProps {
  volumes: Volume[];
  settings: SiteSettings;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  volumes,
  settings
}) => {
  const {
    totalCount,
    toast,
    openDrawer,
    dismissToast,
    addVolumeToCart,
    addBundleToCart
  } = useCart();

  const [lookupOpen, setLookupOpen] = useState(false);

  const spotlightVolume =
    volumes.find((v) => v.isLatestRelease) ??
    volumes.find((v) => v.volumeNumber === 6) ??
    volumes[volumes.length - 1];

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <Topbar
        cartCount={totalCount}
        onOpenCart={openDrawer}
        onOpenOrderLookup={() => setLookupOpen(true)}
      />

      <main className="animate-page-enter">
        <HeroSection settings={settings} volumes={volumes} />

        <BundleSection
          settings={settings}
          volumes={volumes}
          onBuyBundle={() => addBundleToCart(settings, 1, true)}
          onAddBundle={() => addBundleToCart(settings, 1, false)}
        />

        <AboutSection settings={settings} />

        <CollectionSection
          volumes={volumes}
          onAddToCart={(vol) => addVolumeToCart(vol, 1, false)}
          onBuyNow={(vol) => addVolumeToCart(vol, 1, true)}
        />

        <Volume6SpotlightSection
          volume={spotlightVolume}
          settings={settings}
          onAddToCart={(vol, qty) => addVolumeToCart(vol, qty, false)}
          onBuyNow={(vol, qty) => addVolumeToCart(vol, qty, true)}
        />

        <WhySeriesSection />
      </main>

      <SiteFooter
        settings={settings}
        onOpenOrderLookup={() => setLookupOpen(true)}
      />

      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open cart, ${totalCount} items`}
        className="animate-pulse-gold fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-maroon text-gold-soft shadow-2xl ring-2 ring-gold/70 transition hover:scale-110 hover:bg-maroon-light cursor-pointer"
      >
        <ShoppingBag className="h-6 w-6" />
        {totalCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-saffron px-1.5 text-xs font-bold text-white shadow">
            {totalCount}
          </span>
        )}
      </button>

      <ToastNotification
        label={toast?.label ?? null}
        onViewCart={openDrawer}
        onDismiss={dismissToast}
      />

      <CartDrawer settings={settings} />

      <OrderLookupModal
        isOpen={lookupOpen}
        onClose={() => setLookupOpen(false)}
      />
    </div>
  );
};
