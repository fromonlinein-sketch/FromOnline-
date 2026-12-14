import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import {
  getCookieConsent,
  setCookieConsent,
  enableTrackingAfterConsent,
  disableTrackingAfterReject,
  trackPageView,
} from '@/utils/analytics';

export const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      const choice = getCookieConsent();
      setVisible(!choice);
    };
    check();
    window.addEventListener('from:consent-reset', check);
    return () => window.removeEventListener('from:consent-reset', check);
  }, []);

  if (!visible) return null;

  const handleAccept = () => {
    setCookieConsent('accepted');
    enableTrackingAfterConsent();
    trackPageView(window.location.pathname + window.location.search);
    setVisible(false);
  };

  const handleReject = () => {
    setCookieConsent('rejected');
    disableTrackingAfterReject();
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-50 bg-white border border-form-black shadow-2xl p-5 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-form-copper shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-form-black">
            Privacy & Cookie Preferences
          </h3>
          <p className="text-[11px] font-sans text-form-black/80 leading-relaxed">
            We use cookies for Google Analytics 4, Microsoft Clarity (with form masking), and Meta
            Pixel only if you consent, in line with India&apos;s DPDP Act, 2023. Read our{' '}
            <Link to="/page/privacy-policy" className="underline text-form-copper font-semibold">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>

      {/* Equal Accept / Reject buttons per DPDP Act & Consent Mode best practices */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleReject}
          className="py-2.5 px-3 border border-form-black bg-white text-form-black hover:bg-form-bone font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="py-2.5 px-3 border border-form-black bg-form-black text-white hover:bg-form-copper hover:border-form-copper font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
        >
          Accept
        </button>
      </div>
    </div>
  );
};
