import { AUTH_BRAND } from '../../data/mockData';
import { BrandLogo } from '../common/BrandLogo';

interface AuthBrandingProps {
  showInstitute?: boolean;
  variant?: 'default' | 'on-dark';
  compact?: boolean;
}

export function AuthBranding({
  showInstitute = true,
  variant = 'default',
  compact = false,
}: AuthBrandingProps) {
  const isOnDark = variant === 'on-dark';

  return (
    <div className="inline-flex items-center gap-3 min-w-0">
      <BrandLogo
        sizeClass={compact ? 'h-10 w-10' : 'h-11 w-11'}
        radiusClass="rounded-xl"
        forceTheme={isOnDark ? 'dark' : 'light'}
        alt="CareerPath logo"
      />
      <div className="inline-flex flex-col items-stretch justify-center min-w-0">
        <span
          className={`block font-brand font-extrabold uppercase tracking-[0.06em] -mr-[0.06em] leading-none whitespace-nowrap text-left ${
            compact ? 'text-[17px]' : 'text-[19px]'
          } ${isOnDark ? 'text-white' : 'text-[#172554]'}`}
        >
          {AUTH_BRAND.portalName}
        </span>

        {showInstitute && (
          <>
            <span
              className={`mt-1 w-full flex items-center justify-between gap-1 font-brand font-semibold uppercase leading-none whitespace-nowrap ${
                compact ? 'text-[6.8px]' : 'text-[7.6px]'
              } ${isOnDark ? 'text-blue-200/85' : 'text-[#172554]/80'}`}
            >
              <span>STUDENT</span>
              <span>CAREER</span>
              <span>&amp;</span>
              <span>PLACEMENT</span>
            </span>
            <span
              className={`mt-1 block text-left font-semibold leading-none whitespace-nowrap ${
                compact ? 'text-[10.5px]' : 'text-[11px]'
              } ${isOnDark ? 'text-[#60A5FA]' : 'text-[#2563EB]'}`}
            >
              by {AUTH_BRAND.instituteName}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
