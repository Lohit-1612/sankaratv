import React, { useCallback, useEffect, useState } from 'react';
import {
  BookImage,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  RefreshCw
} from 'lucide-react';
import {
  fetchDashboard,
  fetchOrders,
  fetchSettings,
  fetchVolumes,
  formatInr,
  updateOrderStatus,
  updateSettings,
  updateVolume,
  uploadVolumeCover
} from '../services/adminApi';
import type {
  AdminUser,
  DashboardMetrics,
  Order,
  OrderStatus,
  SiteSettings,
  Volume
} from '../types/admin';
import { Button } from '../components/atoms/Button';
import { StatCard } from '../components/atoms/StatCard';
import { type AdminTab } from '../components/organisms/AdminSidebar';
import { OrdersPanel } from '../components/organisms/OrdersPanel';
import { SettingsPanel } from '../components/organisms/SettingsPanel';
import { VolumesPanel } from '../components/organisms/VolumesPanel';
import { AdminShellTemplate } from '../components/templates/AdminShellTemplate';

interface AdminDashboardPageProps {
  user: AdminUser;
  onLogout: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  user,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, v, o, s] = await Promise.all([
        fetchDashboard(),
        fetchVolumes(),
        fetchOrders(),
        fetchSettings()
      ]);
      setMetrics(m);
      setVolumes(v);
      setOrders(o);
      setSettings(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveVolume = async (
    id: number,
    payload: {
      title: string;
      description: string;
      price: number;
      deliveryFee: number;
      isLatestRelease: boolean;
      inStock: boolean;
    }
  ) => {
    await updateVolume(id, payload);
    const refreshed = await fetchVolumes();
    setVolumes(refreshed);
  };

  const handleUploadCover = async (id: number, file: File) => {
    const updated = await uploadVolumeCover(id, file);
    setVolumes((prev) => prev.map((v) => (v.id === id ? updated : v)));
    setMetrics(await fetchDashboard());
  };

  const handleUpdateOrderStatus = async (
    orderId: number,
    status: OrderStatus
  ) => {
    const updated = await updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    setMetrics(await fetchDashboard());
  };

  const handleSaveSettings = async (payload: Omit<SiteSettings, 'updatedAt'>) => {
    const updated = await updateSettings(payload);
    setSettings(updated);
  };

  return (
    <AdminShellTemplate
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      userEmail={user.email}
      onLogout={onLogout}
    >
      {loading ? (
        <div className="py-20 text-center text-sm text-ink-soft">
          Loading dashboard data...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'overview' && metrics && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-maroon">
                    Sri Sankara TV – Overview
                  </h1>
                  <p className="text-xs text-ink-soft">
                    1000 Namangal 1000 Kathaigal publication metrics
                  </p>
                </div>
                <Button variant="outline" onClick={() => void loadAll()}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Total Revenue"
                  value={formatInr(metrics.totalRevenue)}
                  hint="Excludes cancelled orders"
                  icon={<IndianRupee className="h-4 w-4" />}
                />
                <StatCard
                  label="Total Orders"
                  value={metrics.totalOrders}
                  hint={`${metrics.deliveredOrders} delivered`}
                  icon={<Package className="h-4 w-4" />}
                />
                <StatCard
                  label="Pending Orders"
                  value={metrics.pendingOrders}
                  hint="Awaiting confirmation"
                  icon={<Clock className="h-4 w-4" />}
                />
                <StatCard
                  label="Book Covers"
                  value={`${metrics.volumesWithCovers} / ${metrics.totalVolumes}`}
                  hint="Uploaded to public/uploads"
                  icon={<BookImage className="h-4 w-4" />}
                />
              </div>

              <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-maroon">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-saffron hover:underline cursor-pointer"
                  >
                    Manage all →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="mt-4 text-sm text-ink-soft">
                    No customer orders placed yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-gold/20 text-sm">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div>
                          <span className="font-semibold text-maroon">
                            {order.orderCode}
                          </span>{' '}
                          <span className="text-ink-soft">
                            · {order.customerName} ({order.city})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-xs capitalize text-ink-soft">
                            <CheckCircle2 className="h-3.5 w-3.5 text-saffron" />
                            {order.status}
                          </span>
                          <span className="font-semibold text-maroon">
                            {formatInr(order.grandTotal)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'volumes' && (
            <VolumesPanel
              volumes={volumes}
              onSaveVolume={handleSaveVolume}
              onUploadCover={handleUploadCover}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersPanel
              orders={orders}
              onUpdateStatus={handleUpdateOrderStatus}
            />
          )}

          {activeTab === 'settings' && settings && (
            <SettingsPanel settings={settings} onSave={handleSaveSettings} />
          )}
        </div>
      )}
    </AdminShellTemplate>
  );
};
