import React from 'react';
import { LoginCard } from '../components/organisms/LoginCard';

interface AdminLoginPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLogin }) => (
  <LoginCard onLogin={onLogin} />
);
