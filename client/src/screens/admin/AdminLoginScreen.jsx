import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const AdminLoginScreen = () => {
  const navigate = useNavigate();
  const { setAuthData } = useAuthStore();
  const { addToast } = useUIStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setErrorMsg('');

    try {
      setIsLoading(true);
      const res = await authApi.adminLogin({ email: email.trim(), password });
      if (res?.data) {
        setAuthData(res.data.user, res.data.token);
        addToast({ type: 'success', message: 'Welcome to FROM Admin Portal' });
        navigate('/admin');
      }
    } catch (err) {
      const msg =
        err.message === 'Network Error'
          ? 'Backend server is not running on port 5000. Start server first.'
          : err.message || 'Admin authentication failed';
      setErrorMsg(msg);
      addToast({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEO title="Admin Portal | FROM" noIndex />

      <div className="min-h-screen bg-[#0a0b0e] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#13151c] border border-[#222530] p-8 sm:p-10 rounded-2xl shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-form-copper/10 border border-form-copper/30 flex items-center justify-center mx-auto text-form-copper">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
              FROM ADMIN
            </h1>
            <p className="font-mono text-xs text-gray-400">
              Authorized Personnel Access Only
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full pl-10 pr-4 py-3 bg-[#191c26] border border-[#2b3040] rounded-lg text-xs font-mono text-white placeholder:text-gray-600 focus:outline-none focus:border-form-copper transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono uppercase tracking-wider text-gray-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-[#191c26] border border-[#2b3040] rounded-lg text-xs font-mono text-white placeholder:text-gray-600 focus:outline-none focus:border-form-copper transition-colors"
                  required
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs font-mono text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-lg bg-form-copper hover:bg-form-saffron text-white font-display uppercase tracking-widest text-xs font-bold transition-all shadow-subtle active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Access Dashboard →'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
