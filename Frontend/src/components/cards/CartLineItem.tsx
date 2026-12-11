import React from 'react';
import { Trash2 } from 'lucide-react';
import type { CartItem } from '../../types/catalog';
import { formatInr } from '../../utils/formatters';
import { QuantityStepper } from '../ui/QuantityStepper';
import { BookCoverDisplay } from './BookCoverDisplay';

interface CartLineItemProps {
  item: CartItem;
  onUpdateQuantity: (key: string, nextQuantity: number) => void;
  onRemove: (key: string) => void;
}

export const CartLineItem: React.FC<CartLineItemProps> = ({
  item,
  onUpdateQuantity,
  onRemove
}) => {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-gold/25 bg-white p-3.5 shadow-sm">
      {item.itemType === 'bundle' ? (
        <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg border border-gold/50 bg-maroon text-center text-gold-soft">
          <div className="space-y-0.5">
            <div className="flex justify-center gap-0.5">
              <span className="h-4 w-1 rounded-xs bg-gold-soft/85" />
              <span className="h-4 w-1 rounded-xs bg-gold-soft/75" />
              <span className="h-4 w-1 rounded-xs bg-gold-soft/90" />
            </div>
            <span className="block text-[8px] font-semibold tracking-wider">
              1–6
            </span>
          </div>
        </div>
      ) : (
        <BookCoverDisplay
          volumeNumber={item.volumeNumber ?? 1}
          title={item.subtitle}
          coverImageUrl={item.coverImageUrl}
          size="sm"
          className="shrink-0"
        />
      )}

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold text-maroon">
          {item.title}
        </h4>
        <p className="text-xs text-ink-soft">{item.subtitle}</p>
        <p className="mt-1 text-xs font-medium text-ink">
          <span className="font-semibold text-maroon">
            {formatInr(item.unitPrice)}
          </span>{' '}
          <span className="text-saffron">
            {item.deliveryFeePerUnit > 0
              ? `+ ${formatInr(item.deliveryFeePerUnit)} delivery`
              : '+ Free delivery'}
          </span>
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <QuantityStepper
            value={item.quantity}
            onChange={(nextQty) => onUpdateQuantity(item.key, nextQty)}
          />
          <button
            type="button"
            onClick={() => onRemove(item.key)}
            aria-label={`Remove ${item.title}`}
            className="rounded-lg p-1.5 text-ink-soft transition hover:bg-maroon/10 hover:text-maroon cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
