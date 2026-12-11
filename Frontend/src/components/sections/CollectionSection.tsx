import React from 'react';
import { ArrowUp } from 'lucide-react';
import type { Volume } from '../../types/catalog';
import { VolumeCard } from '../cards/VolumeCard';
import { DevotionalBackground } from '../ui/DevotionalBackground';
import { Eyebrow } from '../ui/Eyebrow';
import { RevealOnScroll } from '../ui/RevealOnScroll';

interface CollectionSectionProps {
  volumes: Volume[];
  onAddToCart: (volume: Volume) => void;
  onBuyNow: (volume: Volume) => void;
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  volumes,
  onAddToCart,
  onBuyNow
}) => {
  return (
    <section id="ss-collection" className="ss-section relative overflow-hidden bg-cream">
      <DevotionalBackground variant="light" />
      <div className="ss-container relative z-10">
        <RevealOnScroll className="max-w-2xl">
          <Eyebrow>The six volumes</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Explore the Complete Collection
          </h2>
          <p className="mt-3 text-base text-ink-soft">
            Six Volumes. A Thousand Divine Stories. An Endless Journey of
            Devotion.
          </p>
        </RevealOnScroll>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {volumes.map((volume, idx) => (
            <RevealOnScroll key={volume.id} delayMs={idx * 70}>
              <VolumeCard
                volume={volume}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
              />
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll delayMs={180} className="mt-10 text-center">
          <a
            href="#ss-bundle"
            className="inline-flex items-center gap-2 text-sm font-semibold text-maroon underline decoration-gold/60 underline-offset-4 transition hover:text-maroon-light"
          >
            Want all six? See the complete collection offer
            <ArrowUp className="h-4 w-4" />
          </a>
        </RevealOnScroll>
      </div>
    </section>
  );
};
