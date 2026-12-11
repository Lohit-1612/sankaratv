import React from 'react';

interface AboutConceptTileProps {
  tamil: string;
  transliteration: string;
  english: string;
}

export const AboutConceptTile: React.FC<AboutConceptTileProps> = ({
  tamil,
  transliteration,
  english
}) => (
  <div className="rounded-2xl border border-gold/25 bg-maroon-shadow/45 px-4 py-3.5 text-center">
    <p className="font-tamil text-base font-semibold text-gold-soft">
      {tamil}
    </p>
    <p className="mt-0.5 text-xs font-medium text-ivory">{transliteration}</p>
    <p className="text-[11px] text-gold-soft/75">{english}</p>
  </div>
);
