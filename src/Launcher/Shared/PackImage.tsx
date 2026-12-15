import { useState } from 'react';
import { Icon } from './Icon';

export function isSafeImageUrl(url: string | null | undefined, allowedHosts: string[]): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      allowedHosts.some(host => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))
    );
  } catch {
    return false;
  }
}

interface PackImageProps {
  url: string | null | undefined;
  allowedHosts: string[];
  className?: string;
  iconClassName?: string;
}

export function PackImage({
  url,
  allowedHosts,
  className = '',
  iconClassName = 'h-6 w-6',
}: PackImageProps) {
  const [failed, setFailed] = useState(false);
  const valid = isSafeImageUrl(url, allowedHosts);

  return (
    <span className={`pack-image ${className}`.trim()} aria-hidden="true">
      {valid && !failed ? (
        <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <Icon name="box" className={iconClassName} />
      )}
    </span>
  );
}
