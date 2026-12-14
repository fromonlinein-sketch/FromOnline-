import React from 'react';
import { Accordion } from '../ui/Accordion';

export const FaqSection = ({ faqs = [] }) => {
  const accordionItems = faqs.map((faq) => ({
    title: faq.question,
    content: faq.answer,
  }));

  return (
    <div className="max-w-3xl mx-auto">
      <Accordion items={accordionItems} allowMultiple={false} />
    </div>
  );
};
