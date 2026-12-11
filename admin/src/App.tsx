import React, { useEffect, useState } from 'react';
import { adminEnv } from './config/env';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import {
  fetchMe,
  getStoredToken,
  loginAdmin,
  setStoredToken
} from './services/adminApi';
import type { AdminUser } from './types/admin';

export const App: React.FC = () => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    document.title = adminEnv.VITE_APP_NAME;
    const token = getStoredToken();
    if (!token) {
      setChecking(false);
      return;
    }

    fetchMe()
      .then((u) => setUser(u))
      .catch(() => setStoredToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (email: string, password: string) => {
    const res = await loginAdmin(email, password);
    setUser(res.user);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
  };

  if (checking) {
    return (
      <div className="ss-silk flex min-h-screen items-center justify-center text-sm text-gold-soft">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage onLogin={handleLogin} />;
  }

  return <AdminDashboardPage user={user} onLogout={handleLogout} />;
};

export default App;
