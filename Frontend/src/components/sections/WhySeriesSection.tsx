import React from 'react';
import {
  BookHeart,
  Gift,
  HeartHandshake,
  Languages,
  Scroll,
  Sun
} from 'lucide-react';
import { WhySeriesCard } from '../cards/WhySeriesCard';
import { DevotionalBackground } from '../ui/DevotionalBackground';
import { Eyebrow } from '../ui/Eyebrow';
import { RevealOnScroll } from '../ui/RevealOnScroll';

const REASONS = [
  {
    title: 'Divine Knowledge',
    description:
      'Discover the meaning and significance behind sacred names.',
    icon: <Sun className="h-5 w-5" />
  },
  {
    title: '1000 Stories',
    description:
      'Explore the mythology and stories associated with divine names.',
    icon: <Scroll className="h-5 w-5" />
  },
  {
    title: 'Simple Tamil',
    description: 'Engaging language accessible to all generations.',
    icon: <Languages className="h-5 w-5" />
  },
  {
    title: 'Family Reading',
    description:
      'Introduce children and younger generations to Indian traditions.',
    icon: <HeartHandshake className="h-5 w-5" />
  },
  {
    title: 'Daily Spiritual Practice',
    description:
      'A meaningful companion for everyday devotional reading.',
    icon: <BookHeart className="h-5 w-5" />
  },
  {
    title: 'Meaningful Gifting',
    description:
      'An ideal gift for spiritual occasions and festivals.',
    icon: <Gift className="h-5 w-5" />
  }
];

export const WhySeriesSection: React.FC = () => {
  return (
    <section id="ss-why" className="ss-section relative overflow-hidden bg-maroon-deep text-ivory">
      <DevotionalBackground variant="dark" />
      <div className="ss-container relative z-10">
        <RevealOnScroll className="max-w-2xl">
          <Eyebrow light>Why this book series?</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ivory sm:text-4xl">
            More Than Books. A Treasure of Spiritual Wisdom.
          </h2>
        </RevealOnScroll>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason, idx) => (
            <RevealOnScroll key={reason.title} delayMs={idx * 70}>
              <WhySeriesCard
                icon={reason.icon}
                title={reason.title}
                description={reason.description}
              />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
};
