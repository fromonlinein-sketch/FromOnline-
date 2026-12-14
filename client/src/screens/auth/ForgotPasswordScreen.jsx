import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { authApi } from '@/api/auth.api';
import { useUIStore } from '@/store/ui.store';
import { Section } from '@/components/layout/Section';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useUIStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setIsLoading(true);
      await authApi.forgotPassword(email);
      setIsSubmitted(true);
      addToast({ type: 'success', message: 'Instructions sent to your email.' });
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password — FORM</title>
      </Helmet>

      <Section>
        <div className="max-w-md mx-auto bg-white border border-form-border p-8 sm:p-10 shadow-elevated space-y-6">
          <div className="text-center space-y-1">
            <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
              Account Recovery
            </span>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-form-black">
              RESET PASSWORD
            </h1>
          </div>

          {isSubmitted ? (
            <div className="text-center space-y-4 py-4">
              <p className="text-xs text-form-muted leading-relaxed font-sans">
                If an account exists with <strong className="text-form-black">{email}</strong>, a password reset link has been dispatched to your inbox.
              </p>
              <Link to="/login">
                <Button variant="primary" size="md">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Registered Email *"
                type="email"
                placeholder="patron@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
                Send Reset Link
              </Button>
            </form>
          )}

          <div className="border-t border-form-border/60 pt-4 text-center text-xs font-mono">
            <Link to="/login" className="text-form-muted hover:text-form-black underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};
