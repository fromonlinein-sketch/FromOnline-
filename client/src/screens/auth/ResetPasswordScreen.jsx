import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Section } from '@/components/layout/Section';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const ResetPasswordScreen = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setAuthData } = useAuthStore();
  const { addToast } = useUIStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      addToast({ type: 'error', message: 'Passwords do not match' });
      return;
    }

    try {
      setIsLoading(true);
      const res = await authApi.resetPassword(token, password);
      if (res?.data) {
        setAuthData(res.data.user, res.data.token);
        addToast({ type: 'success', message: 'Password has been reset successfully.' });
        navigate('/account');
      }
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Reset link is invalid or expired' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>New Password — FORM</title>
      </Helmet>

      <Section>
        <div className="max-w-md mx-auto bg-white border border-form-border p-8 sm:p-10 shadow-elevated space-y-6">
          <div className="text-center space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
              Security
            </span>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-form-black">
              SET NEW PASSWORD
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="New Password *"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password *"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
              Update Password
            </Button>
          </form>
        </div>
      </Section>
    </>
  );
};
