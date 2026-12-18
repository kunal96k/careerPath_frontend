export type SessionDeviceCategory = 'mobile' | 'tablet' | 'desktop';

export interface ParsedSessionDevice {
  label: string;
  category: SessionDeviceCategory;
}

/**
 * Formats backend device strings (both already-friendly names like "Chrome on Windows"
 * and legacy raw User-Agent strings) into clean Instagram-style device titles + device types.
 */
export function parseSessionDevice(rawDeviceInfo?: string | null): ParsedSessionDevice {
  const raw = (rawDeviceInfo ?? '').trim();
  if (!raw) {
    return { label: 'Web Browser', category: 'desktop' };
  }

  const lower = raw.toLowerCase();
  const isTablet = lower.includes('ipad') || lower.includes('tablet');
  const isMobile =
    !isTablet &&
    (lower.includes('iphone') ||
      lower.includes('android') ||
      lower.includes('mobile'));
  const category: SessionDeviceCategory = isTablet
    ? 'tablet'
    : isMobile
      ? 'mobile'
      : 'desktop';

  if (!raw.includes('Mozilla/') && !raw.includes('AppleWebKit')) {
    return { label: raw, category };
  }

  let os = 'Device';
  if (lower.includes('iphone')) os = 'iPhone';
  else if (lower.includes('ipad')) os = 'iPad';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('mac os x') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('cros')) os = 'ChromeOS';
  else if (lower.includes('linux')) os = 'Linux';

  let browser = 'Web Browser';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('chrome/') || lower.includes('crios/')) browser = 'Chrome';
  else if (lower.includes('safari/') && lower.includes('version/')) browser = 'Safari';

  return {
    label: `${browser} on ${os}`,
    category,
  };
}

export function formatSessionTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatSessionRelativeActivity(
  iso?: string | null,
  isCurrent = false
): string {
  if (isCurrent) return 'Active now';
  if (!iso) return '—';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return iso;

  const diffMinutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return formatSessionTimestamp(iso);
}
