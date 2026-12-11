import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon
}) => (
  <div className="rounded-2xl border border-gold/35 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium uppercase tracking-wider text-ink-soft">
        {label}
      </span>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-maroon">
        {icon}
      </span>
    </div>
    <p className="mt-3 text-2xl font-bold text-maroon">{value}</p>
    {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
  </div>
);
