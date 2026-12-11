import React from 'react';

interface EyebrowProps {
  children: React.ReactNode;
  light?: boolean;
  className?: string;
}

export const Eyebrow: React.FC<EyebrowProps> = ({
  children,
  light = false,
  className = ''
}) => {
  return (
    <div className={`${light ? 'ss-eyebrow-light' : 'ss-eyebrow'} ${className}`}>
      <span
        className={`inline-block h-[1px] w-6 ${
          light ? 'bg-gold-soft/70' : 'bg-gold-dark/70'
        }`}
        aria-hidden="true"
      />
      <span>{children}</span>
    </div>
  );
};
