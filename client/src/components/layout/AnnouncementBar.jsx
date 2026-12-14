import React from 'react';
import { Marquee } from '../animations/Marquee';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export const AnnouncementBar = () => {
  const { data } = useSiteSettings();
  const settings = data?.data;

  if (settings?.announcementEnabled === false) return null;

  const messages = settings?.announcementMessages?.length
    ? settings.announcementMessages
    : ['5% off on prepaid orders', 'Hassle free return & exchange policy', 'Delivered seamlessly Worldwide', '280-450 GSM Pure Combed Cotton'];

  return (
    <div className="bg-form-black text-form-bone py-2 px-4 border-b border-form-dark text-[10px] font-mono tracking-wider uppercase overflow-hidden">
      <Marquee speed={28}>
        <div className="flex items-center gap-10 font-medium">
          {messages.map((msg, idx) => (
            <span key={idx} className="flex items-center gap-6">
              <span>{msg}</span>
              <span className="text-form-copper text-xs">✦</span>
            </span>
          ))}
        </div>
      </Marquee>
    </div>
  );
};
