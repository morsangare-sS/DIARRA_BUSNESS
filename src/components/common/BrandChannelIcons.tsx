import React from 'react';

interface IconProps {
  className?: string;
}

export const EmailLogoIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <span
    className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-white p-[1px] shrink-0 border border-slate-200/70 ${className}`}
  >
    <img
      src="/assets/aistudio/favicon_emblem.png"
      alt="DIARRA ENERGIE & BUSINESS"
      className="w-full h-full object-contain"
    />
  </span>
);

export const WhatsAppLogoIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <span
    className={`inline-flex items-center justify-center overflow-hidden rounded-md shrink-0 ${className}`}
  >
    <img
      src="/assets/aistudio/image_6ed4a5b1.png"
      alt="Logo WhatsApp"
      className="w-full h-full object-cover scale-[1.34]"
    />
  </span>
);
