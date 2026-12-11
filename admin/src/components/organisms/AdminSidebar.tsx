import React from 'react';
import {
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Settings
} from 'lucide-react';
import { adminEnv } from '../../config/env';
import { resolveAssetUrl } from '../../services/adminApi';

export type AdminTab = 'overview' | 'volumes' | 'orders' | 'settings';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  userEmail: string;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <LayoutDashboard className="h-4 w-4" />
  },
  {
    id: 'volumes',
    label: 'Books & Covers',
    icon: <BookOpen className="h-4 w-4" />
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: <Package className="h-4 w-4" />
  },
  {
    id: 'settings',
    label: 'Site & Bundle Settings',
    icon: <Settings className="h-4 w-4" />
  }
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  userEmail,
  onLogout
}) => {
  const logoSrc =
    resolveAssetUrl(adminEnv.VITE_LOGO_PATH) ?? adminEnv.VITE_LOGO_PATH;

  return (
    <aside className="ss-silk flex w-full flex-col justify-between border-b border-gold/25 p-5 text-ivory lg:min-h-screen lg:w-68 lg:border-b-0 lg:border-r">
      <div>
        <div className="inline-flex rounded-xl bg-ivory px-3 py-1.5">
          <img src={logoSrc} alt="Sri Sankara TV" className="h-8 w-auto" />
        </div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-soft/85">
          Admin Console
        </p>

        <nav className="mt-6 flex flex-wrap gap-2 lg:flex-col">
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-gold-soft text-maroon-deep shadow'
                    : 'text-ivory/85 hover:bg-maroon/60 hover:text-gold-soft'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-3 border-t border-gold/25 pt-4 text-xs">
        <a
          href={adminEnv.VITE_FRONTEND_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-gold-soft hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Storefront
        </a>
        <p className="truncate text-ivory/70">{userEmail}</p>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 text-ivory/80 hover:text-gold-soft cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
};
