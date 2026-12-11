import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { adminEnv } from '../../config/env';
import { resolveAssetUrl } from '../../services/adminApi';
import { Button } from '../atoms/Button';
import { InputField } from '../atoms/InputField';

interface LoginCardProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

export const LoginCard: React.FC<LoginCardProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logoSrc =
    resolveAssetUrl(adminEnv.VITE_LOGO_PATH) ?? adminEnv.VITE_LOGO_PATH;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onLogin(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ss-silk flex min-h-screen items-center justify-center p-5">
      <div className="w-full max-w-md rounded-3xl border border-gold/40 bg-ivory p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-xl border border-gold/30 bg-white px-3.5 py-2 shadow-sm">
            <img src={logoSrc} alt="Sri Sankara TV" className="h-9 w-auto" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-maroon">
            Publications Admin Console
          </h1>
          <p className="mt-1 text-xs text-ink-soft">
            Manage 1000 Namangal 1000 Kathaigal volumes, covers, and orders
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <InputField
            label="Admin Email"
            type="email"
            placeholder="admin@srisankaratv.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <InputField
            label="Password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="saffron"
            disabled={loading}
            className="w-full py-2.5"
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
      </div>
    </div>
  );
};
