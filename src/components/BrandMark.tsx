import React from 'react';

interface WordmarkProps {
  className?: string;
  showSubtitle?: boolean;
  tone?: 'dark' | 'light' | 'olive';
}

export const HiBrewWordmark: React.FC<WordmarkProps> = ({
  className = '',
  showSubtitle = false,
  tone = 'dark',
}) => {
  const colorClass =
    tone === 'light'
      ? 'text-[#F7F4ED]'
      : tone === 'olive'
        ? 'text-[#6E7854]'
        : 'text-[#1A1714]';

  return (
    <div className={`inline-flex flex-col items-start leading-none select-none ${className}`}>
      <span
        className={`font-display font-black tracking-[-0.02em] lowercase ${colorClass}`}
        style={{ fontSize: 'inherit' }}
      >
        hibrew
      </span>
      {showSubtitle && (
        <span
          className={`text-[9px] tracking-[0.26em] uppercase font-medium mt-1 opacity-75 ${colorClass}`}
        >
          COFFEE &amp; CUISINE
        </span>
      )}
    </div>
  );
};

export const StretchingCatIcon: React.FC<{ className?: string }> = ({
  className = 'w-14 h-10',
}) => (
  <svg
    viewBox="0 0 120 86"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M27 72C25 72 22 70 22 66C22 57 25 46 29 38C31 33 30 22 27 16C26 13 24 11 27 9C30 7 34 9 35 13C37 19 37 29 41 35C48 43 59 49 71 53C74 47 78 44 82 44C84 40 87 38 89 41C90 43 90 46 91 48C94 46 97 41 99 42C101 43 100 49 98 53C101 57 101 63 97 66C104 68 111 70 115 72C118 74 117 77 113 77C104 77 94 74 84 72C77 71 71 73 64 73C58 73 53 71 49 69C44 71 40 73 36 74C32 75 29 73 27 72Z"
      fill="currentColor"
    />
    <circle cx="84.5" cy="57" r="2.2" fill="#F7F4ED" />
    <circle cx="84.5" cy="57" r="1" fill="#1A1714" />
    <circle cx="92" cy="57.5" r="2.2" fill="#F7F4ED" />
    <circle cx="92" cy="57.5" r="1" fill="#1A1714" />
  </svg>
);

export const PeekingCatEyes: React.FC<{ className?: string }> = ({
  className = 'w-8 h-4',
}) => (
  <svg
    viewBox="0 0 48 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 14C8 7 15 6 20 11C16 16 9 17 5 14Z" fill="currentColor" />
    <circle cx="13" cy="11.5" r="2.3" fill="#3A291A" />
    <path d="M28 11C33 6 40 7 43 14C39 17 32 16 28 11Z" fill="currentColor" />
    <circle cx="35" cy="11.5" r="2.3" fill="#3A291A" />
  </svg>
);
