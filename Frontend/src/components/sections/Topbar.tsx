import React, { useEffect, useState } from 'react';
import { Menu, PackageSearch, ShoppingBag, X } from 'lucide-react';
import { frontendEnv } from '../../config/env';
import { resolveAssetUrl } from '../../utils/formatters';

interface TopbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenOrderLookup: () => void;
}

const SECTION_LINKS = [
  { id: 'ss-bundle', label: 'Complete Set' },
  { id: 'about', label: 'About' },
  { id: 'ss-collection', label: 'All Volumes' },
  { id: 'ss-volume-6', label: 'Order Now' },
  { id: 'ss-why', label: 'Why Series' }
];

export const Topbar: React.FC<TopbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenOrderLookup
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const logoSrc =
    resolveAssetUrl(frontendEnv.VITE_LOGO_PATH) ?? frontendEnv.VITE_LOGO_PATH;

  useEffect(() => {
    const elements = SECTION_LINKS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <header
      id="ss-topbar"
      className="sticky top-0 z-40 border-b border-gold/20 bg-maroon-deep/95 backdrop-blur-md"
    >
      <div className="ss-container flex h-[76px] items-center justify-between gap-3">
        <a
          href="#ss-top"
          onClick={() => setMobileOpen(false)}
          aria-label={`${frontendEnv.VITE_BRAND_NAME} – back to top`}
          className="inline-flex shrink-0 items-center rounded-xl bg-ivory px-3 py-1.5 shadow-sm transition hover:scale-[1.02] hover:brightness-105"
        >
          <img
            src={logoSrc}
            alt={frontendEnv.VITE_BRAND_NAME}
            className="h-9 w-auto object-contain"
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {SECTION_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative py-1 text-sm font-medium transition ${
                  isActive
                    ? 'text-gold-soft after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-gold-soft'
                    : 'text-ivory/85 hover:text-gold-soft'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenOrderLookup}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-gold/30 px-3 py-1.5 text-xs font-medium text-gold-soft/85 transition hover:border-gold-soft/70 hover:text-gold-soft cursor-pointer"
          >
            <PackageSearch className="h-3.5 w-3.5" />
            Track Order
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} items`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/45 bg-maroon/65 text-gold-soft transition hover:scale-105 hover:border-gold hover:bg-maroon cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron px-1 text-[11px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/35 text-gold-soft transition hover:bg-maroon/60 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="animate-page-enter border-t border-gold/20 bg-maroon-deep px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-ivory/85 transition hover:bg-maroon/50 hover:text-gold-soft"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenOrderLookup();
              }}
              className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-gold-soft/90 hover:bg-maroon/50 cursor-pointer"
            >
              <PackageSearch className="h-4 w-4" />
              Track Order
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
