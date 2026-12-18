import { useTheme } from '../../context/ThemeContext';
import { getLogoForTheme, type ResolvedTheme } from '../../utils/themeHelpers';

interface BrandLogoProps {
  sizeClass?: string;
  radiusClass?: string;
  forceTheme?: ResolvedTheme;
  alt?: string;
}

export function BrandLogo({
  sizeClass = 'h-9 w-9',
  radiusClass = 'rounded-xl',
  forceTheme,
  alt = 'CareerPath logo',
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const activeTheme = forceTheme ?? resolvedTheme;
  const src = getLogoForTheme(activeTheme);
  const isDark = activeTheme === 'dark';

  return (
    <span
      className={`inline-flex ${sizeClass} shrink-0 items-center justify-center ${radiusClass} overflow-hidden shadow-xs ${
        isDark
          ? 'bg-[#0b1538] border border-slate-700/80 p-0'
          : 'theme-preview-light bg-white border border-slate-200/90 p-1'
      }`}
    >
      <img
        src={src}
        alt={alt}
        className={`h-full w-full ${isDark ? 'object-cover' : 'object-contain'}`}
      />
    </span>
  );
}
