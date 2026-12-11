import React from 'react';
import { AdminSidebar, type AdminTab } from '../organisms/AdminSidebar';

interface AdminShellTemplateProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  userEmail: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AdminShellTemplate: React.FC<AdminShellTemplateProps> = ({
  activeTab,
  onSelectTab,
  userEmail,
  onLogout,
  children
}) => (
  <div className="min-h-screen bg-ivory text-ink lg:flex">
    <AdminSidebar
      activeTab={activeTab}
      onSelectTab={onSelectTab}
      userEmail={userEmail}
      onLogout={onLogout}
    />
    <main className="flex-1 p-5 sm:p-8 lg:p-10">
      <div className="mx-auto max-w-5xl">{children}</div>
    </main>
  </div>
);
