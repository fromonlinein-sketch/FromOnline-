import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { authApi } from '../../api/auth.api';
import { Mail, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { SEO } from '@/components/common/SEO';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthData } = useAuthStore();

  const from = location.state?.from?.pathname || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: email.trim(),
        ...(name.trim() ? { name: name.trim() } : {}),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      };
      const res = await authApi.directLogin(payload);
      if (res.success && res.data?.user && res.data?.token) {
        setAuthData(res.data.user, res.data.token);
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#fbfbf9] py-16 px-4">
      <SEO title="Direct Login | FROM" noIndex />
      <div className="max-w-md w-full bg-white p-8 md:p-10 border border-[#e2e0da] shadow-sm">
        <div className="mb-8 text-center">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#cd5c27] uppercase block mb-2">
            DIRECT ACCESS
          </span>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111111]">
            DIRECT LOGIN
          </h1>
          <p className="font-mono text-xs text-[#666666] mt-2">
            Enter your email to continue directly — no password or sign-up required.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 font-mono text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] tracking-[0.15em] text-[#111111] uppercase mb-1.5">
              EMAIL ADDRESS *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#fafaf8] border border-[#e2e0da] focus:border-[#111111] outline-none font-mono text-xs text-[#111111]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] tracking-[0.15em] text-[#111111] uppercase mb-1.5">
              FULL NAME <span className="text-[#888888]">(OPTIONAL FOR RETURNING USERS)</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#888888] absolute left-3.5 top-3" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full pl-10 pr-4 py-2.5 bg-[#fafaf8] border border-[#e2e0da] focus:border-[#111111] outline-none font-mono text-xs text-[#111111]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] tracking-[0.15em] text-[#111111] uppercase mb-1.5">
              PHONE NUMBER <span className="text-[#888888]">(OPTIONAL)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#888888] absolute left-3.5 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-2.5 bg-[#fafaf8] border border-[#e2e0da] focus:border-[#111111] outline-none font-mono text-xs text-[#111111]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#111111] text-white font-mono text-xs font-bold tracking-[0.15em] py-3.5 hover:bg-[#cd5c27] transition-colors flex items-center justify-center gap-2 uppercase disabled:opacity-60"
          >
            {loading ? 'LOGGING IN...' : 'DIRECT LOGIN'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#e2e0da] flex items-center justify-center gap-2 text-[#777777]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#cd5c27]" />
          <span className="font-mono text-[10px] tracking-wider uppercase">
            Instant account access for orders & saved addresses
          </span>
        </div>
      </div>
    </div>
  );
}
