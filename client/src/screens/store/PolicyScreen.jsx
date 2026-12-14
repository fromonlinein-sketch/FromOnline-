import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { pagesApi } from '@/api/pages.api';
import { Section } from '@/components/layout/Section';
import { Loader } from '@/components/ui/Loader';
import { ErrorState } from '@/components/ui/ErrorState';
import { SEO } from '@/components/common/SEO';
import { clearCookieConsent } from '@/utils/analytics';

export const PolicyScreen = () => {
  const { slug } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['page', slug],
    queryFn: () => pagesApi.getPageBySlug(slug),
  });

  const page = data?.data;

  if (isLoading) return <div className="py-32"><Loader text="Loading page..." /></div>;
  if (error || !page) {
    return (
      <div className="py-24">
        <ErrorState title="Page Not Found" message="The requested policy page does not exist." />
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${page.title} | FROM`}
        description={`Read ${page.title} for FROM menswear — shipping, returns, privacy, and customer terms across India.`}
        canonicalPath={`/page/${slug}`}
      />

      <div className="bg-form-bone border-b border-form-border/60 py-14 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-form-copper font-bold">
            Policy & Philosophy
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-wider text-form-black">
            {page.title}
          </h1>
        </div>
      </div>

      <Section>
        <div className="max-w-3xl mx-auto bg-white border border-form-border/60 p-8 sm:p-12 shadow-subtle font-sans text-sm text-form-black/80 leading-relaxed space-y-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-base [&_h3]:font-semibold [&_h3]:uppercase [&_h3]:mt-4 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1">
          <div dangerouslySetInnerHTML={{ __html: page.content }} />

          {slug === 'privacy-policy' && (
            <div className="mt-8 pt-6 border-t border-form-border/60 space-y-3">
              <h2>Analytics, Cookies &amp; Consent (DPDP Act, 2023)</h2>
              <p>
                With your explicit consent via our cookie banner, FROM uses{' '}
                <strong>Google Analytics 4 (GA4)</strong> with Google Consent Mode v2,{' '}
                <strong>Microsoft Clarity</strong> (with form input masking enabled to protect
                personal details), and <strong>Meta Pixel</strong> to measure storefront
                performance and show relevant ads.
              </p>
              <p>
                We never record passwords, card numbers, or government IDs in session recordings,
                and you may reject or update your tracking preference at any time.
              </p>
              <button
                type="button"
                onClick={() => {
                  clearCookieConsent();
                  window.dispatchEvent(new Event('from:consent-reset'));
                }}
                className="px-4 py-2 border border-form-black text-form-black hover:bg-form-black hover:text-white font-mono text-xs uppercase tracking-wider font-bold transition-colors"
              >
                Update Cookie Preferences
              </button>
            </div>
          )}
        </div>
      </Section>
    </>
  );
};
