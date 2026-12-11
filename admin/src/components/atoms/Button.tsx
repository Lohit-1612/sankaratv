import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'saffron' | 'maroon' | 'outline' | 'gold';
  children: React.ReactNode;
}

const CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  saffron:
    'bg-saffron text-white hover:brightness-105 shadow-sm',
  maroon:
    'bg-maroon text-ivory hover:bg-maroon-light shadow-sm',
  gold:
    'bg-gradient-to-r from-gold-soft to-gold text-maroon-deep font-semibold hover:brightness-105',
  outline:
    'border border-maroon/30 text-maroon hover:bg-maroon/5'
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'saffron',
  type = 'button',
  className = '',
  children,
  ...rest
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${CLASSES[variant]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);
