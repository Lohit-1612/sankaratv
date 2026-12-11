import React from 'react';
import { BookOpen } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/formatters';

interface BookCoverDisplayProps {
  volumeNumber: number;
  title: string;
  seriesTitle?: string;
  coverImageUrl?: string | null;
  isLatestRelease?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BookCoverDisplayProps['size']>, string> = {
  sm: 'w-14 h-20 rounded-lg',
  md: 'w-32 h-44 rounded-xl',
  lg: 'w-48 h-64 sm:w-56 sm:h-76 rounded-2xl'
};

export const BookCoverDisplay: React.FC<BookCoverDisplayProps> = ({
  volumeNumber,
  title,
  seriesTitle = '1000 Namangal 1000 Kathaigal',
  coverImageUrl,
  isLatestRelease = false,
  size = 'md',
  className = ''
}) => {
  const resolvedUrl = resolveAssetUrl(coverImageUrl);

  if (resolvedUrl) {
    return (
      <div
        className={`relative overflow-hidden border border-gold/45 bg-maroon-deep shadow-lg ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={resolvedUrl}
          alt={`${seriesTitle} – ${title}`}
          className="h-full w-full object-cover"
        />
        {isLatestRelease && size !== 'sm' && (
          <span className="absolute right-2 top-2 rounded-full bg-saffron px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shadow">
            Latest Release
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border border-gold/50 bg-gradient-to-br from-maroon via-maroon-deep to-maroon-shadow p-3 text-gold-soft shadow-xl ${SIZE_CLASSES[size]} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-1.5 rounded-[inherit] border border-gold/25"
        aria-hidden="true"
      />
      {size === 'sm' ? (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
          <BookOpen className="h-4 w-4 text-gold-soft/80" />
          <span className="text-[9px] font-semibold tracking-wider text-gold-soft">
            VOL {volumeNumber}
          </span>
        </div>
      ) : (
        <>
          <div className="relative z-10 flex items-center justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-soft/80">
              Vol. {volumeNumber}
            </span>
            {isLatestRelease && (
              <span className="rounded-full bg-saffron/90 px-2 py-0.5 text-[9px] font-semibold text-white">
                Latest
              </span>
            )}
          </div>
          <div className="relative z-10 my-auto text-center">
            <p
              className={`font-semibold leading-tight text-ivory ${
                size === 'lg' ? 'text-base sm:text-lg' : 'text-xs'
              }`}
            >
              {seriesTitle}
            </p>
            <p className="mt-1 text-[11px] font-medium text-gold-soft">
              {title}
            </p>
          </div>
          <div className="relative z-10 rounded-lg border border-gold/25 bg-maroon-shadow/60 px-2 py-1 text-center">
            <span className="block text-[9.5px] font-medium tracking-wide text-gold-soft/85">
              Cover photo coming soon
            </span>
          </div>
        </>
      )}
    </div>
  );
};
