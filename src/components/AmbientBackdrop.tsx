import { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { BACKGROUND_PRESETS } from '../types/site';

export function AmbientBackdrop() {
  const { activeConfig } = useSiteData();
  const [imgFailed, setImgFailed] = useState(false);

  const preset =
    BACKGROUND_PRESETS.find((b) => b.id === activeConfig.backgroundStyle) ??
    BACKGROUND_PRESETS[0];

  const isLight = activeConfig.theme === 'light';

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Selected atmospheric background image (dark/blue themes) */}
      {!isLight && preset.imageUrl && !imgFailed && (
        <img
          key={preset.imageUrl}
          src={preset.imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover opacity-40 scale-105 transition-opacity duration-500"
        />
      )}

      {/* Subtle architectural coordinate grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(29, 78, 216, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(29, 78, 216, 0.05) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(56, 189, 248, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse at 50% 25%, black 30%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 25%, black 30%, transparent 82%)',
        }}
      />

      {/* Ambient electric blue & navy light mesh */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(37, 99, 235, 0.14), rgba(56, 189, 248, 0.06), transparent 70%)'
            : 'radial-gradient(circle, rgba(37, 99, 235, 0.28), rgba(56, 189, 248, 0.1), transparent 70%)',
        }}
      />

      {/* Secondary lower-right deep cobalt glow */}
      <div
        className="absolute -bottom-40 -right-24 w-[620px] h-[620px] rounded-full blur-3xl"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(56, 189, 248, 0.1), transparent 70%)'
            : 'radial-gradient(circle, rgba(29, 78, 216, 0.22), transparent 70%)',
        }}
      />

      {/* Contrast scrim for glass card legibility */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'linear-gradient(to bottom, rgba(244, 247, 252, 0.3), rgba(244, 247, 252, 0.88))'
            : 'linear-gradient(to bottom, rgba(4, 9, 26, 0.45), rgba(4, 9, 26, 0.88))',
        }}
      />
    </div>
  );
}
