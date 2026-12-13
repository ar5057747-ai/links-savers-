import { useState } from 'react';

interface BrandLogoProps {
  logoUrl?: string;
  siteName?: string;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function BrandLogo({
  logoUrl,
  siteName = 'sengraLINKS',
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      {logoUrl && !imgFailed ? (
        <img
          src={logoUrl}
          alt={`${siteName} brand mark`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${dims} rounded-xl object-cover border border-white/15 shrink-0`}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className={`${dims} shrink-0`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sengraBlueFacet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="16" fill="#081433" />
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="61"
            rx="14.5"
            fill="none"
            stroke="rgba(56, 189, 248, 0.35)"
            strokeWidth="2"
          />
          {/* Abstract interlocking geometric S-link facets in blue and white */}
          <path
            d="M19 22.5 L37.5 14 L45 25 L26.5 33.5 Z"
            fill="url(#sengraBlueFacet)"
          />
          <path
            d="M19 39 L37.5 30.5 L45 41.5 L26.5 50 Z"
            fill="#FFFFFF"
            fillOpacity="0.96"
          />
          <circle cx="44.5" cy="18.5" r="3.2" fill="#38BDF8" />
        </svg>
      )}
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap ${textClass}`}
          style={{ color: 'var(--text-primary)' }}
        >
          {siteName}
        </span>
      )}
    </div>
  );
}
