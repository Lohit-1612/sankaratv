import React from 'react';

interface DevotionalBackgroundProps {
  variant?: 'dark' | 'light';
  className?: string;
}

const MOTES = [
  { left: '8%', size: 5, duration: '11s', delay: '0s' },
  { left: '16%', size: 4, duration: '13.5s', delay: '-3s' },
  { left: '25%', size: 6, duration: '10.5s', delay: '-6s' },
  { left: '34%', size: 3.5, duration: '14s', delay: '-2s' },
  { left: '46%', size: 5, duration: '12s', delay: '-8s' },
  { left: '57%', size: 4, duration: '11.5s', delay: '-4.5s' },
  { left: '68%', size: 6, duration: '13s', delay: '-1.5s' },
  { left: '77%', size: 4.5, duration: '10s', delay: '-7s' },
  { left: '86%', size: 5, duration: '12.5s', delay: '-5s' },
  { left: '93%', size: 3.5, duration: '14.5s', delay: '-9s' }
];

const MANDALA_SPOKES = Array.from({ length: 12 }, (_, idx) => idx * 30);

export const DevotionalBackground: React.FC<DevotionalBackgroundProps> = ({
  variant = 'dark',
  className = ''
}) => {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Breathing sacred diya / temple lamp aura */}
      <div
        className={`animate-sacred-glow absolute -top-24 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full blur-3xl ${
          isDark
            ? 'bg-gradient-to-b from-saffron/20 via-gold/15 to-transparent'
            : 'bg-gradient-to-b from-gold/15 via-saffron/10 to-transparent'
        }`}
      />

      {/* Counter-rotating sacred lotus mandala watermark */}
      <svg
        viewBox="0 0 320 320"
        fill="none"
        className={`animate-mandala-reverse absolute -left-24 top-10 h-72 w-72 ${
          isDark ? 'text-gold-soft/15' : 'text-gold-dark/12'
        }`}
      >
        <circle cx="160" cy="160" r="144" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="160" cy="160" r="108" stroke="currentColor" strokeWidth="1" />
        <circle cx="160" cy="160" r="72" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
        {MANDALA_SPOKES.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 160 160)`}>
            <path
              d="M160 22C169 48 171 68 160 92C149 68 151 48 160 22Z"
              stroke="currentColor"
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>

      {/* Subtle sacred lotus & diya flame silhouette on right */}
      <svg
        viewBox="0 0 280 280"
        fill="none"
        className={`animate-mandala-spin absolute -bottom-20 -right-20 h-80 w-80 ${
          isDark ? 'text-gold-soft/12' : 'text-gold-dark/10'
        }`}
      >
        <circle cx="140" cy="140" r="126" stroke="currentColor" strokeWidth="1" />
        <circle cx="140" cy="140" r="92" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        {MANDALA_SPOKES.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 140 140)`}>
            <path
              d="M140 24C147 46 148 64 140 84C132 64 133 46 140 24Z"
              stroke="currentColor"
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>

      {/* Gently rising golden diya embers / lotus motes */}
      {MOTES.map((mote, index) => (
        <span
          key={index}
          style={{
            left: mote.left,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDuration: mote.duration,
            animationDelay: mote.delay
          }}
          className={`animate-ember-rise absolute bottom-0 rounded-full ${
            isDark
              ? 'bg-gradient-to-t from-saffron-soft to-gold-soft shadow-[0_0_10px_rgba(230,205,145,0.75)]'
              : 'bg-gradient-to-t from-gold to-saffron-soft shadow-[0_0_8px_rgba(197,157,72,0.5)]'
          }`}
        />
      ))}
    </div>
  );
};
