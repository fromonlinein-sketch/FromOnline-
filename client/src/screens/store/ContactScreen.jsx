import React from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { Section } from '@/components/layout/Section';
import { EnquiryForm } from '@/components/home/EnquiryForm';
import { SEO } from '@/components/common/SEO';

export const ContactScreen = () => {
  const { data } = useSiteSettings();
  const settings = data?.data;
  const contact = settings?.contactDetails || {};

  return (
    <>
      <SEO
        title="Contact Us | Client Services | FROM"
        description="Contact FROM for sizing guidance, order assistance, returns, and menswear inquiries. Reach our New Delhi studio directly."
        canonicalPath="/contact"
      />

      <div className="bg-form-bone border-b border-form-border/60 py-14 px-4 text-center">
        <div className="max-w-2xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Atelier Inquiries
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-wider text-form-black">
            GET IN TOUCH
          </h1>
          <p className="text-xs sm:text-sm text-form-muted font-sans leading-relaxed">
            Direct communication for client services, sizing guidance, and press inquiries.
          </p>
        </div>
      </div>

      <Section>
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details Card */}
          <div className="lg:col-span-5 space-y-6 bg-form-black text-form-bone p-8 border border-form-dark shadow-subtle">
            <h3 className="font-display uppercase tracking-widest text-sm font-bold text-white border-b border-form-border pb-3">
              Direct Channels
            </h3>

            <div className="space-y-5 text-xs font-mono">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-form-copper shrink-0 mt-0.5" />
                <div>
                  <p className="text-form-sand uppercase font-bold">Email</p>
                  <p className="text-form-bone/90">{contact.email || 'atelier@form.clothing'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-form-copper shrink-0 mt-0.5" />
                <div>
                  <p className="text-form-sand uppercase font-bold">Phone</p>
                  <p className="text-form-bone/90">{contact.phone || '+91 98765 43210'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-form-copper shrink-0 mt-0.5" />
                <div>
                  <p className="text-form-sand uppercase font-bold">Design Labs & Atelier</p>
                  <p className="text-form-bone/90 leading-relaxed font-sans text-xs">
                    {contact.address || 'Plot 42, Okhla Phase III, New Delhi, 110020, India'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-form-copper shrink-0 mt-0.5" />
                <div>
                  <p className="text-form-sand uppercase font-bold">Hours</p>
                  <p className="text-form-bone/90">{contact.workingHours || 'Mon - Sat: 10:00 AM - 7:00 PM IST'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <EnquiryForm />
          </div>
        </div>
      </Section>
    </>
  );
};
