import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Section } from '@/components/layout/Section';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const RegisterScreen = () => {
  const navigate = useNavigate();
  const { setAuthData } = useAuthStore();
  const { addToast } = useUIStore();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) return;

    try {
      setIsLoading(true);
      const res = await authApi.register(formData);
      if (res?.data) {
        setAuthData(res.data.user, res.data.token);
        addToast({ type: 'success', message: 'Welcome to the FORM community.' });
        navigate('/account');
      }
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Registration failed' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Account — FORM</title>
      </Helmet>

      <Section>
        <div className="max-w-md mx-auto bg-white border border-form-border p-8 sm:p-10 shadow-elevated space-y-6">
          <div className="text-center space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
              Join the Movement
            </span>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-form-black">
              REGISTER
            </h1>
            <p className="text-xs text-form-muted font-sans">
              Receive priority notifications on strictly limited drops.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name *"
              placeholder="Rhea Sen"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Email Address *"
              type="email"
              placeholder="rhea@gmail.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <Input
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Password (min 6 chars) *"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />

            <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
              Create Patron Account
            </Button>
          </form>

          <div className="border-t border-form-border/60 pt-4 text-center text-xs font-mono text-form-muted">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-form-black hover:text-form-copper underline">
              Sign In
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};
