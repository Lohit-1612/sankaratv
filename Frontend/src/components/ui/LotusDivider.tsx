import React from 'react';

export const LotusDivider: React.FC<{ className?: string }> = ({
  className = ''
}) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-gold/50 to-gold/60" />
    <svg viewBox="0 0 44 24" className="h-5 w-10 text-gold" fill="none">
      <path
        d="M22 3C25 9 27 13 27 17C27 19.5 24.8 21 22 21C19.2 21 17 19.5 17 17C17 13 19 9 22 3Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M15 19C11 18 8 15 7 11C11 11.5 14.5 13.5 16.5 17.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M29 19C33 18 36 15 37 11C33 11.5 29.5 13.5 27.5 17.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
    <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-gold/50 to-gold/60" />
  </div>
);
