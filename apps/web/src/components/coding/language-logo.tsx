'use client';

import type { CodeLanguageKey } from '@hyrkode/shared';
import { useId } from 'react';
import { cn } from '@/lib/utils';

type LogoSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: 'h-4 w-4',
  sm: 'h-5 w-5',
  md: 'h-7 w-7',
  lg: 'h-9 w-9',
};

interface LanguageLogoProps {
  language: CodeLanguageKey;
  size?: LogoSize;
  className?: string;
}

export function LanguageLogo({
  language,
  size = 'md',
  className,
}: LanguageLogoProps) {
  const rawId = useId().replace(/:/g, '');
  const gTop = `${rawId}-top`;
  const gEdge = `${rawId}-edge`;
  const gAccent = `${rawId}-acc`;
  const gShine = `${rawId}-shine`;

  const svgProps = {
    viewBox: '0 0 36 36',
    fill: 'none',
    'aria-hidden': true as const,
    className: cn('shrink-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.28)]', SIZE_CLASSES[size], className),
  };

  switch (language) {
    case 'c':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="6" y1="3" x2="30" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={gTop} x1="6" y1="2" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="3" x2="18" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M18 4L31 11.2V25.8L18 33L5 25.8V11.2L18 4Z" fill={`url(#${gEdge})`} />
          <path d="M18 2L31 9.2V23.8L18 31L5 23.8V9.2L18 2Z" fill={`url(#${gTop})`} />
          <path d="M18 2.8L30 9.4V17.5C24 14.5 12 14.5 6 17.5V9.4L18 2.8Z" fill={`url(#${gShine})`} />
          <path
            d="M22.5 12.7A6 6 0 1 0 22.5 20.3"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cpp':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="6" y1="4" x2="30" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#003B73" />
              <stop offset="100%" stopColor="#081B33" />
            </linearGradient>
            <linearGradient id={gTop} x1="6" y1="2" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="45%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="3" x2="18" y2="17" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M18 4L31 11.2V25.8L18 33L5 25.8V11.2L18 4Z" fill={`url(#${gEdge})`} />
          <path d="M18 2L31 9.2V23.8L18 31L5 23.8V9.2L18 2Z" fill={`url(#${gTop})`} />
          <path d="M18 2.8L30 9.4V17C24 14 12 14 6 17V9.4L18 2.8Z" fill={`url(#${gShine})`} />
          <path
            d="M17.2 13.1A4.8 4.8 0 1 0 17.2 19.9"
            stroke="#FFFFFF"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M20.5 16.5H23.7M22.1 14.9V18.1M25.3 16.5H28.5M26.9 14.9V18.1"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'java':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="4" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id={gTop} x1="4" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id={gAccent} x1="10" y1="14" x2="24" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="30" height="30" rx="8" fill={`url(#${gEdge})`} />
          <rect x="3" y="2" width="30" height="30" rx="8" fill={`url(#${gTop})`} stroke="#CBD5E1" strokeWidth="0.8" />
          {/* 3D Steam */}
          <path d="M16 7C14 9 18 10.5 16 12.8M20 8.2C18.4 9.8 21.2 11 19.6 13" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" />
          {/* 3D Cup & Saucer */}
          <path d="M11 15.5H23V20C23 22.8 20.5 24.5 17 24.5C13.5 24.5 11 22.8 11 20V15.5Z" fill={`url(#${gAccent})`} />
          <path d="M23 16.5H24.8C26.1 16.5 27 17.4 27 18.7C27 20 26.1 20.9 24.8 20.9H23" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="17.5" cy="26.5" rx="8.5" ry="1.8" fill="#2563EB" />
        </svg>
      );

    case 'python':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gTop} x1="6" y1="3" x2="22" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id={gAccent} x1="14" y1="14" x2="30" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={gEdge} x1="4" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#262626" />
              <stop offset="100%" stopColor="#0A0A0A" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="30" height="30" rx="8" fill="#0F172A" />
          <rect x="3" y="2" width="30" height="30" rx="8" fill={`url(#${gEdge})`} stroke="#3F3F46" strokeWidth="0.7" />
          {/* Blue Snake (3D bevel) */}
          <path d="M17.8 6.5C13.3 6.5 13.6 8.5 13.6 8.5V10.8H18V11.6H11.6C11.6 11.6 8.5 11.2 8.5 16C8.5 20.8 11.2 20.6 11.2 20.6H13V18.3C13 18.3 12.9 15.6 15.6 15.6H20.3C20.3 15.6 22.8 15.6 22.8 13.1V9C22.8 9 23.2 6.5 17.8 6.5Z" fill={`url(#${gTop})`} />
          <circle cx="15.5" cy="9" r="1.1" fill="#FFFFFF" />
          {/* Gold Snake (3D bevel) */}
          <path d="M18.2 27.5C22.7 27.5 22.4 25.5 22.4 25.5V23.2H18V22.4H24.4C24.4 22.4 27.5 22.8 27.5 18C27.5 13.2 24.8 13.4 24.8 13.4H23V15.7C23 15.7 23.1 18.4 20.4 18.4H15.7C15.7 18.4 13.2 18.4 13.2 20.9V25C13.2 25 12.8 27.5 18.2 27.5Z" fill={`url(#${gAccent})`} />
          <circle cx="20.5" cy="25" r="1.1" fill="#FFFFFF" />
        </svg>
      );

    case 'javascript':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="3" y1="4" x2="33" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <linearGradient id={gTop} x1="4" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="2" x2="18" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="3" y="4.5" width="30" height="29.5" rx="7" fill={`url(#${gEdge})`} />
          <rect x="3" y="2" width="30" height="29.5" rx="7" fill={`url(#${gTop})`} />
          <path d="M9 2.5H27C30 2.5 32.5 5 32.5 8V14C24 12.5 12 12.5 3.5 14V8C3.5 5 6 2.5 9 2.5Z" fill={`url(#${gShine})`} />
          <text
            x="28.5"
            y="26.5"
            textAnchor="end"
            fill="#111827"
            fontSize="13.5"
            fontWeight="900"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            JS
          </text>
        </svg>
      );

    case 'typescript':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="3" y1="4" x2="33" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={gTop} x1="4" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="2" x2="18" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="3" y="4.5" width="30" height="29.5" rx="7" fill={`url(#${gEdge})`} />
          <rect x="3" y="2" width="30" height="29.5" rx="7" fill={`url(#${gTop})`} />
          <path d="M9 2.5H27C30 2.5 32.5 5 32.5 8V14C24 12.5 12 12.5 3.5 14V8C3.5 5 6 2.5 9 2.5Z" fill={`url(#${gShine})`} />
          <text
            x="28.5"
            y="26.5"
            textAnchor="end"
            fill="#FFFFFF"
            fontSize="13.5"
            fontWeight="900"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            TS
          </text>
        </svg>
      );

    case 'csharp':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="6" y1="4" x2="30" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#2E1065" />
            </linearGradient>
            <linearGradient id={gTop} x1="6" y1="2" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="3" x2="18" y2="17" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M18 4L31 11.2V25.8L18 33L5 25.8V11.2L18 4Z" fill={`url(#${gEdge})`} />
          <path d="M18 2L31 9.2V23.8L18 31L5 23.8V9.2L18 2Z" fill={`url(#${gTop})`} />
          <path d="M18 2.8L30 9.4V17C24 14 12 14 6 17V9.4L18 2.8Z" fill={`url(#${gShine})`} />
          <path
            d="M17.5 13A4.8 4.8 0 1 0 17.5 20"
            stroke="#FFFFFF"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M21.8 14.3L21.1 18.7M24.8 14.3L24.1 18.7M20.3 15.6H25.7M19.9 17.4H25.3"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'go':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="3" y1="4" x2="33" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E7490" />
              <stop offset="100%" stopColor="#164E63" />
            </linearGradient>
            <linearGradient id={gTop} x1="4" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="45%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0891B2" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="2" x2="18" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="3" y="4.5" width="30" height="29.5" rx="8" fill={`url(#${gEdge})`} />
          <rect x="3" y="2" width="30" height="29.5" rx="8" fill={`url(#${gTop})`} />
          <path d="M10 2.5H26C29.5 2.5 32.5 5.5 32.5 9V14C24 12.5 12 12.5 3.5 14V9C3.5 5.5 6.5 2.5 10 2.5Z" fill={`url(#${gShine})`} />
          <path d="M6.5 14H10.5M5.5 17H9.5M7 20H10" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <text
            x="20.5"
            y="21.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12.5"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            GO
          </text>
        </svg>
      );

    case 'php':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="3" y1="8" x2="33" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id={gTop} x1="4" y1="6" x2="32" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A5B4FC" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#4338CA" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="6" x2="18" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse cx="18" cy="19.5" rx="15.5" ry="11.5" fill={`url(#${gEdge})`} />
          <ellipse cx="18" cy="17" rx="15.5" ry="11.5" fill={`url(#${gTop})`} stroke="#C7D2FE" strokeWidth="0.7" />
          <ellipse cx="18" cy="12" rx="11" ry="4" fill={`url(#${gShine})`} />
          <text
            x="18"
            y="20.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10.5"
            fontWeight="900"
            fontStyle="italic"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            php
          </text>
        </svg>
      );

    case 'rust':
      return (
        <svg {...svgProps}>
          <defs>
            <linearGradient id={gEdge} x1="4" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#18181B" />
            </linearGradient>
            <linearGradient id={gTop} x1="5" y1="2" x2="31" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="45%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
            <linearGradient id={gShine} x1="18" y1="3" x2="18" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="18" cy="19.5" r="13.5" fill={`url(#${gEdge})`} />
          <circle cx="18" cy="17" r="13.5" fill={`url(#${gTop})`} />
          <circle cx="18" cy="17" r="10.2" fill="#18181B" />
          <circle cx="18" cy="17" r="10.2" fill="none" stroke="#FDBA74" strokeWidth="1" strokeDasharray="3 2.3" />
          <path d="M9 9.5A12 12 0 0 1 27 9.5" stroke={`url(#${gShine})`} strokeWidth="2.5" strokeLinecap="round" />
          <text
            x="18"
            y="21.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="900"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            R
          </text>
        </svg>
      );
  }
}
