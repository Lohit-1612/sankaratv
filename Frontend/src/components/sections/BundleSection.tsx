import React from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import type { SiteSettings, Volume } from '../../types/catalog';
import { formatInr } from '../../utils/formatters';
import { BookCoverDisplay } from '../cards/BookCoverDisplay';
import { Button } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import { GoldRule } from '../ui/GoldRule';
import { RevealOnScroll } from '../ui/RevealOnScroll';

interface BundleSectionProps {
  settings: SiteSettings;
  volumes: Volume[];
  onBuyBundle: () => void;
  onAddBundle: () => void;
}

export const BundleSection: React.FC<BundleSectionProps> = ({
  settings,
  volumes,
  onBuyBundle,
  onAddBundle
}) => {
  const firstVol = volumes[0];
  const individualPrice = firstVol?.price ?? 350;
  const individualDelivery = firstVol?.deliveryFee ?? 50;

  return (
    <section id="ss-bundle" className="ss-section bg-ivory">
      <div className="ss-container">
        <RevealOnScroll>
          <div className="overflow-hidden rounded-[32px] border border-gold/40 bg-gradient-to-br from-cream via-ivory to-cream p-7 shadow-xl sm:p-11 lg:p-14">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <Eyebrow>Complete collection</Eyebrow>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Bring Home All Six Volumes
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                  Own the full {settings.seriesTitle} series in one complete set
                  with complimentary doorstep delivery across India.
                </p>

                <div className="mt-7 rounded-2xl border border-gold/35 bg-white/85 p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                    <span className="text-sm text-ink-soft">
                      Six volumes bought individually per volume
                    </span>
                    <span className="text-sm font-semibold text-ink">
                      {formatInr(individualPrice)} + {formatInr(individualDelivery)} delivery
                    </span>
                  </div>

                  <GoldRule />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
                    <span className="text-sm font-semibold text-maroon sm:text-base">
                      Complete collection price for all six
                    </span>
                    <span className="text-xl font-bold text-maroon sm:text-2xl">
                      {formatInr(settings.bundlePrice)}{' '}
                      <span className="text-sm font-semibold text-saffron">
                        {settings.bundleDeliveryFee === 0
                          ? '+ Free delivery'
                          : `+ ${formatInr(settings.bundleDeliveryFee)} delivery`}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Button variant="saffron" onClick={onBuyBundle}>
                    <Sparkles className="h-4 w-4" />
                    Buy Complete Collection
                  </Button>
                  <Button variant="maroon-outline" onClick={onAddBundle}>
                    <ShoppingBag className="h-4 w-4" />
                    Add set to cart
                  </Button>
                  <span className="text-xs font-medium text-ink-soft">
                    {settings.bundleSubtitle} · {settings.language}
                  </span>
                </div>
              </div>

              <div className="relative flex flex-col items-center justify-center rounded-3xl border border-gold/35 bg-gradient-to-b from-maroon-deep via-maroon to-maroon-shadow px-4 py-10 text-ivory shadow-inner">
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-2.5">
                  {volumes.map((vol, index) => (
                    <a
                      key={vol.id}
                      href="#ss-collection"
                      style={{ transitionDelay: `${index * 45}ms` }}
                      className="flex flex-col items-center gap-1.5 transition duration-300 hover:-translate-y-2.5 hover:scale-105"
                    >
                      <div className="flex h-32 w-16 items-center justify-center overflow-hidden rounded-lg border border-gold/55 bg-maroon-deep shadow-md sm:h-40 sm:w-20">
                        {vol.coverImageUrl ? (
                          <BookCoverDisplay
                            volumeNumber={vol.volumeNumber}
                            title={vol.title}
                            coverImageUrl={vol.coverImageUrl}
                            size="sm"
                            className="!h-full !w-full !rounded-none !border-0"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center px-1 text-center">
                            <span className="text-[10px] font-bold tracking-widest text-gold-soft">
                              VOL.{vol.volumeNumber}
                            </span>
                            <span className="mt-1 h-8 w-[1px] bg-gold/45" />
                          </div>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
                <div className="mt-4 h-2.5 w-full max-w-md rounded-full bg-gradient-to-r from-gold-dark via-gold-soft to-gold-dark shadow" />
                <p className="mt-3 text-xs tracking-wide text-gold-soft/85">
                  {settings.bundleTitle} · {settings.bundleSubtitle}
                </p>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};
