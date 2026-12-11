import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { SiteSettings, Volume } from '../../types/catalog';
import { BookCoverDisplay } from '../cards/BookCoverDisplay';
import { Badge } from '../ui/Badge';
import { DevotionalBackground } from '../ui/DevotionalBackground';
import { MandalaBackdrop } from '../ui/MandalaBackdrop';
import { RevealOnScroll } from '../ui/RevealOnScroll';

interface HeroSectionProps {
  settings: SiteSettings;
  volumes: Volume[];
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  volumes
}) => {
  const ordered = [...volumes].sort((a, b) => a.volumeNumber - b.volumeNumber);
  const featuredVolume =
    ordered.find((v) => v.isLatestRelease) ?? ordered[ordered.length - 1];
  const backVolumes = ordered.filter((v) => v.id !== featuredVolume?.id);

  return (
    <section
      id="ss-top"
      className="ss-silk relative overflow-hidden py-16 text-ivory sm:py-20 lg:py-24"
    >
      <DevotionalBackground variant="dark" />
      <div className="ss-container relative z-10 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <RevealOnScroll direction="up">
          <p className="font-tamil text-sm font-semibold tracking-wide text-gold-soft sm:text-base">
            {settings.eyebrowTamil}
          </p>

          <h1 className="mt-3 text-[40px] font-bold leading-[1.04] tracking-tight text-ivory sm:text-[56px] lg:text-[64px]">
            {settings.seriesTitle}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Badge variant="gold" className="font-tamil text-xs sm:text-sm">
              {settings.tamilSeriesTitle}
            </Badge>
            <Badge variant="gold">Volumes 1–6</Badge>
          </div>

          <p className="mt-6 text-lg font-medium text-gold-soft sm:text-xl">
            “{settings.tagline}”
          </p>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/85 sm:text-base">
            A unique Tamil spiritual collection bringing together 1,000 sacred
            names and the fascinating stories behind them, celebrating devotion,
            knowledge and India&apos;s rich spiritual heritage.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#ss-collection" className="ss-btn-gold">
              Explore All Volumes
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#ss-volume-6" className="ss-btn-gold-outline">
              <Sparkles className="h-4 w-4" />
              Shop Volume 6
            </a>
          </div>

          <dl className="mt-10 grid max-w-xl grid-cols-1 gap-4 border-t border-gold/25 pt-6 text-xs sm:grid-cols-3 sm:text-sm">
            <div>
              <dt className="text-gold-soft/70">Author</dt>
              <dd className="mt-0.5 font-semibold text-ivory">
                {settings.author}
              </dd>
            </div>
            <div>
              <dt className="text-gold-soft/70">Language</dt>
              <dd className="mt-0.5 font-semibold text-ivory">
                {settings.language}
              </dd>
            </div>
            <div>
              <dt className="text-gold-soft/70">Series</dt>
              <dd className="mt-0.5 font-semibold text-ivory">Six volumes</dd>
            </div>
          </dl>
        </RevealOnScroll>

        <RevealOnScroll
          direction="scale"
          delayMs={120}
          className="relative flex min-h-[340px] items-center justify-center sm:min-h-[420px]"
        >
          <MandalaBackdrop className="animate-mandala-spin absolute h-[360px] w-[360px] text-gold-soft sm:h-[430px] sm:w-[430px]" />

          <div className="relative flex items-center justify-center">
            <div className="hidden sm:flex items-end -space-x-12 opacity-90">
              {backVolumes.slice(0, 5).map((vol, index) => {
                const tilt = [-10, -5, 0, 5, 9][index] ?? 0;
                return (
                  <a
                    key={vol.id}
                    href="#ss-collection"
                    aria-label={`View ${vol.title}`}
                    style={{ transform: `rotate(${tilt}deg)` }}
                    className="transition duration-300 hover:-translate-y-4 hover:scale-105 hover:z-30"
                  >
                    <BookCoverDisplay
                      volumeNumber={vol.volumeNumber}
                      title={vol.title}
                      seriesTitle={vol.seriesTitle}
                      coverImageUrl={vol.coverImageUrl}
                      size="md"
                    />
                  </a>
                );
              })}
            </div>

            {featuredVolume && (
              <a
                href="#ss-volume-6"
                aria-label={`Shop ${featuredVolume.title}`}
                className="animate-float-slow relative z-20 sm:-ml-20 sm:translate-y-4 transition hover:scale-[1.03]"
              >
                <BookCoverDisplay
                  volumeNumber={featuredVolume.volumeNumber}
                  title={featuredVolume.title}
                  seriesTitle={featuredVolume.seriesTitle}
                  coverImageUrl={featuredVolume.coverImageUrl}
                  isLatestRelease={featuredVolume.isLatestRelease}
                  size="lg"
                  className="ring-2 ring-gold/60 shadow-2xl"
                />
              </a>
            )}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};
