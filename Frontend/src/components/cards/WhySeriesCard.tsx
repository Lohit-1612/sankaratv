import React from 'react';

interface WhySeriesCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const WhySeriesCard: React.FC<WhySeriesCardProps> = ({
  icon,
  title,
  description
}) => (
  <div className="rounded-2xl border border-gold/25 bg-maroon-shadow/55 p-6 transition hover:border-gold/55 hover:bg-maroon/40">
    <div className="mb-5 inline-flex h-11 w-11 rotate-45 items-center justify-center rounded-xl border border-gold/55 bg-maroon-deep text-gold-soft shadow">
      <span className="-rotate-45">{icon}</span>
    </div>
    <h3 className="text-base font-semibold text-ivory">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-gold-soft/80">
      {description}
    </p>
  </div>
);
