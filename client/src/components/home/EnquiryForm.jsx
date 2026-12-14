import React, { useState } from 'react';
import { enquiriesApi } from '@/api/enquiries.api';
import { useUIStore } from '@/store/ui.store';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { trackGenerateLead } from '@/utils/analytics';

export const EnquiryForm = () => {
  const { addToast } = useUIStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Enquiry',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      addToast({ type: 'error', message: 'Please fill in all required fields' });
      return;
    }

    try {
      setIsSubmitting(true);
      await enquiriesApi.submit(formData);
      trackGenerateLead(formData.subject);
      addToast({
        type: 'success',
        title: 'Enquiry Received',
        message: 'Thank you for reaching out to FORM. Our team will contact you shortly.',
      });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'General Enquiry',
        message: '',
      });
    } catch (err) {
      addToast({ type: 'error', message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white border border-form-border/60 p-8 sm:p-10 shadow-subtle">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Name *"
            placeholder="Aarav Sharma"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="Email *"
            type="email"
            placeholder="patron@gmail.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Phone"
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="Subject"
            placeholder="Sizing or Order Question"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs uppercase tracking-wider font-semibold text-form-black/75">
            Message *
          </label>
          <textarea
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Describe your inquiry or order request..."
            className="w-full px-4 py-3 bg-white border border-form-border text-sm text-form-black placeholder:text-form-muted focus:outline-none focus:border-form-black focus:ring-1 focus:ring-form-black transition-colors"
            required
          />
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
          Submit Enquiry
        </Button>
      </form>
    </div>
  );
};
