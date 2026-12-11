import React from 'react';

interface AboutFeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const AboutFeatureCard: React.FC<AboutFeatureCardProps> = ({
  icon,
  title,
  description
}) => (
  <div className="flex items-start gap-4 rounded-2xl border border-gold/25 bg-cream/65 p-5 transition hover:border-gold/55 hover:bg-cream">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-ivory text-maroon shadow-sm">
      {icon}
    </div>
    <div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        {description}
      </p>
    </div>
  </div>
);
