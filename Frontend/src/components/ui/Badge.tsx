import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'gold' | 'saffron' | 'maroon';
  className?: string;
}

const BADGE_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  gold: 'bg-gold-soft/20 text-gold-soft border border-gold/40',
  saffron: 'bg-saffron text-white border border-saffron-soft/40',
  maroon: 'bg-maroon/10 text-maroon border border-maroon/20'
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'gold',
  className = ''
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
