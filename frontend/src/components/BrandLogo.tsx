import React from 'react';

interface BrandLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'dark',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6D28D9] to-[#38BDF8] p-[1px] shadow-glow`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B1020]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              d="M12 3L19.5 7.5V16.5L12 21L4.5 16.5V7.5L12 3Z"
              stroke="url(#careerlens-grad)"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="12"
              r="3.25"
              stroke="#38BDF8"
              strokeWidth="1.75"
            />
            <circle cx="12" cy="12" r="1.25" fill="#C4B5FD" />
            <defs>
              <linearGradient
                id="careerlens-grad"
                x1="4.5"
                y1="3"
                x2="19.5"
                y2="21"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#C4B5FD" />
                <stop offset="0.5" stopColor="#8B5CF6" />
                <stop offset="1" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-bold tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-[#0B1020]'
          }`}
        >
          CareerLens{' '}
          <span className="bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
            AI
          </span>
        </span>
      </div>
    </div>
  );
};
