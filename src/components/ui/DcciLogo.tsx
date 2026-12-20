import React from 'react';

export function DcciLogo({
  className = 'h-11 w-11',
  variant = 'light',
}: {
  className?: string;
  variant?: 'light' | 'dark';
}) {
  const strokeMain = variant === 'light' ? '#0F2942' : '#FFFFFF';
  const fillBg = variant === 'light' ? '#FFFFFF' : '#0F2942';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill={fillBg} stroke="#D97706" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24" stroke={strokeMain} strokeWidth="1.2" strokeDasharray="3 2" />
      {/* Stylized Baidyanath Temple Shikhara + Commerce Pillars */}
      <path
        d="M32 12L36 20H28L32 12Z"
        fill="#D97706"
      />
      <path
        d="M27 21H37L39 34H25L27 21Z"
        fill={strokeMain}
        fillOpacity="0.12"
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M20 35H44M18 40H46"
        stroke={strokeMain}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Gear / Industry Base Arc */}
      <path
        d="M21 46C24.5 49 28.1 50.5 32 50.5C35.9 50.5 39.5 49 43 46"
        stroke="#D97706"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="28" r="2.2" fill="#D97706" />
    </svg>
  );
}
