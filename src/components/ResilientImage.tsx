import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 18%',
  eager = false,
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1B2D] via-[#1A2C47] to-[#0D0E10] px-6 text-center text-[#ECE5D8] ${className}`}
      >
        <Shirt className="mb-3 h-6 w-6 text-[#B89352]" strokeWidth={1.5} />
        <p className="font-display text-xl text-white">{fallbackTitle || 'Fashion & Fashion'}</p>
        <p className="mt-1 text-xs text-[#C8BEAC]">Menswear Collection</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={{ objectPosition }}
      className={className}
    />
  );
}
