import React from 'react';
import { ShoppingBag, Zap } from 'lucide-react';
import type { Volume } from '../../types/catalog';
import { formatInr } from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { BookCoverDisplay } from './BookCoverDisplay';

interface VolumeCardProps {
  volume: Volume;
  onAddToCart: (volume: Volume) => void;
  onBuyNow: (volume: Volume) => void;
}

export const VolumeCard: React.FC<VolumeCardProps> = ({
  volume,
  onAddToCart,
  onBuyNow
}) => {
  const isFeatured = volume.isLatestRelease;

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-[26px] border p-6 sm:p-7 transition duration-300 hover:-translate-y-1.5 ${
        isFeatured
          ? 'border-gold/55 bg-gradient-to-br from-maroon via-maroon-deep to-maroon-shadow text-ivory shadow-2xl'
          : 'border-gold/30 bg-ivory text-ink shadow-sm hover:border-gold/70 hover:shadow-xl'
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <BookCoverDisplay
          volumeNumber={volume.volumeNumber}
          title={volume.title}
          seriesTitle={volume.seriesTitle}
          coverImageUrl={volume.coverImageUrl}
          isLatestRelease={volume.isLatestRelease}
          size="md"
          className="mx-auto shrink-0 transition duration-300 group-hover:scale-[1.03] sm:mx-0"
        />

        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold uppercase tracking-[0.12em] ${
                isFeatured ? 'text-gold-soft' : 'text-gold-dark'
              }`}
            >
              {volume.title}
            </span>
            {isFeatured && <Badge variant="saffron">Latest Release</Badge>}
            {!volume.inStock && <Badge variant="maroon">Out of Stock</Badge>}
          </div>

          <h3
            className={`mt-1.5 text-lg font-semibold ${
              isFeatured ? 'text-ivory' : 'text-ink'
            }`}
          >
            {volume.seriesTitle}
          </h3>

          <p
            className={`mt-2 text-sm leading-relaxed ${
              isFeatured ? 'text-gold-soft/85' : 'text-ink-soft'
            }`}
          >
            {volume.description}
          </p>

          <div className="mt-4 flex items-baseline gap-2">
            <span
              className={`text-xl font-bold ${
                isFeatured ? 'text-gold-soft' : 'text-maroon'
              }`}
            >
              {formatInr(volume.price)}
            </span>
            <span
              className={`text-xs ${
                isFeatured ? 'text-gold-soft/75' : 'text-ink-soft'
              }`}
            >
              {volume.deliveryFee > 0
                ? `+ ${formatInr(volume.deliveryFee)} delivery`
                : '+ Free delivery'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          variant={isFeatured ? 'gold-outline' : 'maroon-outline'}
          onClick={() => onAddToCart(volume)}
          disabled={!volume.inStock}
          className="flex-1 sm:flex-none"
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Cart
        </Button>
        <Button
          variant={isFeatured ? 'gold' : 'saffron'}
          onClick={() => onBuyNow(volume)}
          disabled={!volume.inStock}
          className="flex-1 sm:flex-none"
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </Button>
      </div>
    </article>
  );
};
