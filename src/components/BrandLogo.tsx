import { useState } from 'react';
import { siteConfig } from '../config/siteConfig';

interface BrandLogoProps {
  /** 'light' = placed on white/soft-white background; 'dark' = placed on emerald/forest background */
  surface?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Official PQPS Brand Mark Component.
 * Displays the authentic light and dark PQPS logos without altering shape, colors, or proportions.
 */
export function BrandLogo({ surface = 'light', compact = false }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const logoUrl =
    surface === 'dark'
      ? siteConfig.brandingAssets.logoDarkBgUrl
      : siteConfig.brandingAssets.logoLightBgUrl;

  if (logoUrl && !imgFailed) {
    if (surface === 'dark') {
      return (
        <span className="inline-flex items-center gap-4 shrink-0">
          <span className="inline-flex items-center justify-center bg-[#000000] border border-[#C5F65C]/25 p-1.5 shrink-0">
            <img
              src={logoUrl}
              alt={`Logo Resmi ${siteConfig.institutionTitleCase}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={compact ? 'h-12 w-12 object-contain' : 'h-20 w-20 object-contain'}
            />
          </span>
          <span className="font-sans text-lg sm:text-xl font-bold tracking-tight leading-tight text-[#FFFFFF]">
            Pondok Qur’an
            <span className="block text-[#C5F65C]">Para Sahabat</span>
          </span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center shrink-0">
        <img
          src={logoUrl}
          alt={`Logo Resmi ${siteConfig.institutionTitleCase}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${
            compact ? 'h-10 sm:h-11' : 'h-12 sm:h-14'
          } w-auto object-contain mix-blend-multiply`}
        />
      </span>
    );
  }

  const isDark = surface === 'dark';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none">
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center border font-bold tracking-wider text-sm ${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } ${
          isDark
            ? 'border-[#C5F65C]/50 bg-[#08452E] text-[#F2F7F3]'
            : 'border-[#052E20]/25 bg-[#052E20] text-[#F2F7F3]'
        }`}
      >
        PQPS
      </span>
      <span
        className={`font-bold tracking-tight leading-none ${
          compact ? 'text-base sm:text-lg' : 'text-xl'
        } ${isDark ? 'text-[#FFFFFF]' : 'text-[#052E20]'}`}
      >
        Pondok Qur’an Para Sahabat
      </span>
    </span>
  );
}
