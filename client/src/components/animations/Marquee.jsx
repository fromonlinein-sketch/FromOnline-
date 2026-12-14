import React from 'react';

export const Marquee = ({ children, speed = 25, pauseOnHover = true, className }) => {
  return (
    <div
      className={`overflow-hidden whitespace-nowrap flex select-none ${className || ''}`}
      style={{ maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)' }}
    >
      <div
        className={`flex shrink-0 animate-marquee items-center gap-8 ${
          pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
        }`}
        style={{ animationDuration: `${speed}s` }}
      >
        {children}
        {children}
      </div>
      <div
        aria-hidden="true"
        className={`flex shrink-0 animate-marquee items-center gap-8 ${
          pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
        }`}
        style={{ animationDuration: `${speed}s` }}
      >
        {children}
        {children}
      </div>
    </div>
  );
};
