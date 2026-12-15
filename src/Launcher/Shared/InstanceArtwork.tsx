import { useEffect, useState } from 'react';
import { resolveInstanceBackdrop } from '../../data/backdrops';

interface InstanceArtworkProps {
  kind: string;
  backdrop?: string;
  className?: string;
}

export function InstanceArtwork({ kind, backdrop, className = '' }: InstanceArtworkProps) {
  const [failed, setFailed] = useState(false);
  const art = resolveInstanceBackdrop(kind, backdrop);

  useEffect(() => {
    setFailed(false);
  }, [art.src]);

  if (failed) {
    return <div className={`bg-gradient-to-br ${art.gradient} ${className}`} aria-hidden="true" />;
  }

  return (
    <img
      src={art.src}
      alt={art.label}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
