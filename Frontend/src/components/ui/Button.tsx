import React from 'react';

export type ButtonVariant =
  | 'gold'
  | 'gold-outline'
  | 'saffron'
  | 'maroon-outline'
  | 'whatsapp';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: 'ss-btn-gold',
  'gold-outline': 'ss-btn-gold-outline',
  saffron: 'ss-btn-saffron',
  'maroon-outline': 'ss-btn-maroon-outline',
  whatsapp:
    'inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full text-[14.5px] font-medium text-white bg-whatsapp hover:brightness-110 transition cursor-pointer'
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'saffron',
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`${VARIANT_CLASSES[variant]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
