import React from 'react';
import {
  BookOpenText,
  Flame,
  Languages,
  ScrollText,
  Users
} from 'lucide-react';
import type { SiteSettings } from '../../types/catalog';
import { DevotionalBackground } from '../ui/DevotionalBackground';
import { Eyebrow } from '../ui/Eyebrow';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { AboutConceptTile } from '../cards/AboutConceptTile';
import { AboutFeatureCard } from '../cards/AboutFeatureCard';

interface AboutSectionProps {
  settings: SiteSettings;
}

const FEATURES = [
  {
    title: '1000 Sacred Names',
    description: 'Every name of the Vishnu Sahasranamam.',
    icon: <Flame className="h-5 w-5" />
  },
  {
    title: '1000 Stories',
    description: 'A story behind each divine name.',
    icon: <ScrollText className="h-5 w-5" />
  },
  {
    title: 'Rich Mythological Knowledge',
    description: 'Drawn from Itihasa and Purana.',
    icon: <BookOpenText className="h-5 w-5" />
  },
  {
    title: 'Simple and Engaging Tamil',
    description: 'Easy to read, a joy to share aloud.',
    icon: <Languages className="h-5 w-5" />
  },
  {
    title: 'A Collection for Every Generation',
    description: 'For grandparents, parents and children.',
    icon: <Users className="h-5 w-5" />
  }
];

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  return (
    <section id="about" className="ss-section relative overflow-hidden bg-ivory">
      <DevotionalBackground variant="light" />
      <div id="ss-about" className="ss-container relative z-10">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <RevealOnScroll direction="left">
            <Eyebrow>About the series</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              A Journey Through Divine Names &amp; Timeless Stories
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-soft">
              “{settings.seriesTitle}” is a unique and enriching Tamil spiritual
              book series authored by {settings.author}, bringing together
              divine names and the fascinating mythological stories behind them.
              The collection beautifully blends Bhakti (devotion), Jnana
              (knowledge) and Itihasa (mythology), making spiritual knowledge
              accessible and engaging for readers across generations.
            </p>

            <div className="mt-8 rounded-[28px] border border-gold/45 bg-gradient-to-br from-maroon via-maroon-deep to-maroon-shadow p-7 text-ivory shadow-xl sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-gold/25 pb-5">
                <span className="text-5xl font-bold tracking-tight text-gold-soft sm:text-6xl">
                  1000
                </span>
                <span className="text-sm font-medium tracking-wide text-gold-soft/85">
                  names · stories · blessings
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <AboutConceptTile
                  tamil="பக்தி"
                  transliteration="Bhakti"
                  english="Devotion"
                />
                <AboutConceptTile
                  tamil="ஞானம்"
                  transliteration="Jnana"
                  english="Knowledge"
                />
                <AboutConceptTile
                  tamil="இதிகாசம்"
                  transliteration="Itihasa"
                  english="Mythology"
                />
              </div>
            </div>
          </RevealOnScroll>

          <div className="grid gap-4">
            {FEATURES.map((feat, idx) => (
              <RevealOnScroll
                key={feat.title}
                direction="right"
                delayMs={idx * 70}
              >
                <AboutFeatureCard
                  icon={feat.icon}
                  title={feat.title}
                  description={feat.description}
                />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
