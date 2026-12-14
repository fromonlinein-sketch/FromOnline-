import React from 'react';
import { Link } from 'react-router-dom';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/components/common/SEO';

export const NotFoundScreen = () => {
  return (
    <>
      <SEO
        title="404 — Page Not Found | FROM"
        description="The page you are looking for could not be found at FROM."
        noIndex
      />

      <Section>
        <div className="max-w-md mx-auto text-center py-20 bg-white border border-form-border p-8 shadow-subtle space-y-4">
          <span className="font-mono text-4xl font-bold text-form-copper block">
            404
          </span>
          <h1 className="font-display font-extrabold uppercase tracking-wider text-xl text-form-black">
            BEYOND THE GRAND DIVIDE
          </h1>
          <p className="text-xs text-form-muted leading-relaxed font-sans">
            The coordinate or piece you are searching for does not derive in our active archives.
          </p>
          <div className="pt-4">
            <Link to="/">
              <Button variant="primary">Return to Sanctuary</Button>
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
};
