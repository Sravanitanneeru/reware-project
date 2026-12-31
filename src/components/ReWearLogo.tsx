import { useState } from 'react';

interface ReWearLogoProps {
  className?: string;
  variant?: 'full' | 'compact';
  alt?: string;
  onDarkSurface?: boolean;
}

export const REWEAR_LOGO_SRC = '/src/assets/images/rewear_logo_full_1798558312089.jpg';

/** Clean ReWear brand logo with dark-mode contrast backing and SVG fallback. */
export function ReWearLogo({
  className = 'h-12 w-auto',
  variant = 'full',
  alt = 'ReWear — Old Clothes, New Stories.',
  onDarkSurface = false,
}: ReWearLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={variant === 'compact' ? 'h-8 w-8' : 'h-10 w-10'}
        aria-label="ReWear logo"
      >
        <rect width="36" height="36" rx="9" fill="#174D35" />
        <path
          d="M11 22.5C11 16.5 15.2 12 21 12H25L21.5 15.5"
          stroke="#F8F6EF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 13.5C25 19.5 20.8 24 15 24H11L14.5 20.5"
          stroke="#E7F0E7"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <img
      src={REWEAR_LOGO_SRC}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`object-contain select-none ${
        onDarkSurface ? 'rounded-lg bg-[#F8F6EF] p-1' : 'mix-blend-multiply dark:rounded-lg dark:bg-[#F8F6EF] dark:p-1 dark:mix-blend-normal'
      } ${className}`}
    />
  );
}
