import { useEffect, useState } from 'react';
import { getPortraitUrl } from '../theme/stageTheme';

interface PortraitAvatarProps {
  portraitKey: string;
  alt: string;
  borderColor: string;
  className?: string;
}

/**
 * Renders `./assets/portraits/thomas-${portraitKey}.jpg` with graceful
 * fallback to `./assets/portraits/thomas-dynamo.jpg` (and initials if missing).
 */
export function PortraitAvatar({
  portraitKey,
  alt,
  borderColor,
  className = 'w-10 h-10',
}: PortraitAvatarProps) {
  const [src, setSrc] = useState(() => getPortraitUrl(portraitKey));
  const [stage, setStage] = useState<'primary' | 'fallback' | 'missing'>('primary');

  useEffect(() => {
    setSrc(getPortraitUrl(portraitKey));
    setStage('primary');
  }, [portraitKey]);

  const handleError = () => {
    if (stage === 'primary' && portraitKey !== 'dynamo') {
      setStage('fallback');
      setSrc(getPortraitUrl('dynamo'));
    } else {
      setStage('missing');
    }
  };

  return (
    <div
      className={`${className} rounded-full overflow-hidden border-2 shrink-0 flex items-center justify-center bg-black/40`}
      style={{ borderColor }}
    >
      {stage !== 'missing' ? (
        <img
          src={src}
          alt={alt}
          onError={handleError}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <span className="text-xs font-black" style={{ color: borderColor }}>
          TH
        </span>
      )}
    </div>
  );
}
