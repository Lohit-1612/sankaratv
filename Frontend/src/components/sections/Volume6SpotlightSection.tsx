import React, { useState } from 'react';
import { Check, ShoppingBag, Zap } from 'lucide-react';
import type { SiteSettings, Volume } from '../../types/catalog';
import { formatInr } from '../../utils/formatters';
import { BookCoverDisplay } from '../cards/BookCoverDisplay';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Eyebrow } from '../ui/Eyebrow';
import { LotusDivider } from '../ui/LotusDivider';
import { MandalaBackdrop } from '../ui/MandalaBackdrop';
import { QuantityStepper } from '../ui/QuantityStepper';
import { RevealOnScroll } from '../ui/RevealOnScroll';

interface Volume6SpotlightSectionProps {
  volume: Volume | undefined;
  settings: SiteSettings;
  onAddToCart: (volume: Volume, quantity: number) => void;
  onBuyNow: (volume: Volume, quantity: number) => void;
}

const HIGHLIGHTS = [
  'The newest volume in the series',
  'Divine names explained with their associated stories',
  'Simple and engaging Tamil for all ages',
  'A meaningful book for family reading and gifting'
];

export const Volume6SpotlightSection: React.FC<
  Volume6SpotlightSectionProps
> = ({ volume, settings, onAddToCart, onBuyNow }) => {
  const [quantity, setQuantity] = useState(1);

  if (!volume) return null;

  return (
    <section id="ss-volume-6" className="ss-section bg-ivory">
      <div className="ss-container">
        <RevealOnScroll>
          <div className="overflow-hidden rounded-[32px] border border-gold/40 bg-white shadow-xl lg:grid lg:grid-cols-[0.85fr_1.15fr]">
            <div className="ss-silk relative flex flex-col items-center justify-center p-10 text-center text-ivory sm:p-12">
              <MandalaBackdrop className="animate-mandala-spin absolute h-72 w-72 text-gold-soft/80" />
              <div className="relative z-10 flex flex-col items-center">
                <Badge variant="saffron" className="mb-5">
                  Latest Release
                </Badge>
                <div className="animate-float-slow">
                  <BookCoverDisplay
                    volumeNumber={volume.volumeNumber}
                    title={volume.title}
                    seriesTitle={volume.seriesTitle}
                    coverImageUrl={volume.coverImageUrl}
                    isLatestRelease={volume.isLatestRelease}
                    size="lg"
                    className="ring-2 ring-gold/55 shadow-2xl"
                  />
                </div>
                <p className="mt-5 text-xs tracking-wide text-gold-soft/85">
                  {volume.title} ·{' '}
                  {volume.coverImageUrl
                    ? 'Official Cover Edition'
                    : 'Cover photo coming soon'}
                </p>
              </div>
            </div>

            <div className="p-7 sm:p-11 lg:p-12">
              <Eyebrow>Volume Six</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Discover {volume.title}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-maroon">
                {settings.seriesTitle} – {volume.title}
              </p>

              <LotusDivider className="my-5" />

              <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
                {volume.title} is the latest release in the{' '}
                {settings.seriesTitle} series by {settings.author}, continuing
                the journey through the sacred names of the Vishnu Sahasranamam
                and the fascinating stories behind them. Written in simple,
                engaging Tamil, it blends Bhakti, Jnana and Itihasa, so readers
                of every generation can understand the meaning of each divine
                name and enjoy the story it carries.
              </p>

              <ul className="mt-5 space-y-2.5">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-7 grid grid-cols-2 gap-4 rounded-2xl border border-gold/25 bg-ivory/80 p-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-ink-soft">Language</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {volume.language}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Author</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {volume.author}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Publisher</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {volume.publisher}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Series</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {volume.title}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-gold/25 pt-6">
                <div>
                  <span className="text-2xl font-bold text-maroon sm:text-3xl">
                    {formatInr(volume.price)}
                  </span>{' '}
                  <span className="text-sm font-medium text-saffron">
                    {volume.deliveryFee > 0
                      ? `+ ${formatInr(volume.deliveryFee)} delivery`
                      : '+ Free delivery'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <QuantityStepper value={quantity} onChange={setQuantity} />
                  <Button
                    variant="maroon-outline"
                    disabled={!volume.inStock}
                    onClick={() => onAddToCart(volume, quantity)}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </Button>
                  <Button
                    variant="saffron"
                    disabled={!volume.inStock}
                    onClick={() => onBuyNow(volume, quantity)}
                  >
                    <Zap className="h-4 w-4" />
                    Buy Now
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};
