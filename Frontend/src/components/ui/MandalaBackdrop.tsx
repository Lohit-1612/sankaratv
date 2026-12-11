import React from 'react';

export const MandalaBackdrop: React.FC<{ className?: string }> = ({
  className = ''
}) => {
  const petals = Array.from({ length: 16 }, (_, idx) => idx * 22.5);
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle
        cx="200"
        cy="200"
        r="188"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.24"
        strokeDasharray="4 6"
      />
      <circle
        cx="200"
        cy="200"
        r="152"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.32"
      />
      <circle
        cx="200"
        cy="200"
        r="112"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.22"
        strokeDasharray="2 4"
      />
      {petals.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 200 200)`}>
          <path
            d="M200 26C211 58 214 82 200 108C186 82 189 58 200 26Z"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.26"
          />
          <circle
            cx="200"
            cy="18"
            r="2.5"
            fill="currentColor"
            fillOpacity="0.4"
          />
        </g>
      ))}
    </svg>
  );
};
