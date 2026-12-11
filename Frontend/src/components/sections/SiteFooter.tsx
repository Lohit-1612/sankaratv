import React from 'react';
import { Mail, MessageCircle, PackageSearch } from 'lucide-react';
import type { SiteSettings } from '../../types/catalog';
import { buildWhatsAppOrderLink } from '../../utils/formatters';

interface SiteFooterProps {
  settings: SiteSettings;
  onOpenOrderLookup: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  settings,
  onOpenOrderLookup
}) => {
  return (
    <footer className="border-t border-gold/20 bg-maroon-shadow py-8 text-xs text-gold-soft/80">
      <div className="ss-container flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p>
          © {new Date().getFullYear()} {settings.publisher} ·{' '}
          {settings.seriesTitle}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={onOpenOrderLookup}
            className="inline-flex items-center gap-1.5 hover:text-ivory cursor-pointer"
          >
            <PackageSearch className="h-3.5 w-3.5" />
            Track Order
          </button>
          <a
            href={`mailto:${settings.supportEmail}`}
            className="inline-flex items-center gap-1.5 hover:text-ivory"
          >
            <Mail className="h-3.5 w-3.5" />
            {settings.supportEmail}
          </a>
          <a
            href={buildWhatsAppOrderLink(
              settings.whatsappNumber,
              `Namaste ${settings.publisher}, I have a query about ${settings.seriesTitle}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-ivory"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp Support
          </a>
        </div>
      </div>
    </footer>
  );
};
