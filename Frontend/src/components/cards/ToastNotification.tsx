import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ToastNotificationProps {
  label: string | null;
  onViewCart: () => void;
  onDismiss: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  label,
  onViewCart,
  onDismiss
}) => {
  if (!label) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-up fixed bottom-5 left-1/2 z-50 flex items-center gap-3 rounded-full border border-gold/40 bg-maroon-shadow/95 px-4 py-2.5 text-sm text-ivory shadow-2xl backdrop-blur"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-soft" />
      <span className="max-w-[210px] truncate sm:max-w-xs">
        {label} added to cart
      </span>
      <button
        type="button"
        onClick={onViewCart}
        className="rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-maroon-deep transition hover:brightness-105 cursor-pointer"
      >
        View cart
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-gold-soft/75 hover:text-ivory cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
