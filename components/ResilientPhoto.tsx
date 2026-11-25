'use client';

import Image from 'next/image';
import { useState } from 'react';
import { KangarooMark } from './KangarooMark';

interface ResilientPhotoProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallbackLabel: string;
}

export function ResilientPhoto({
  src,
  alt,
  sizes,
  priority = false,
  className = 'object-cover',
  fallbackLabel,
}: ResilientPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#231d1b] via-[#17161a] to-[#2c1914] p-8 text-center"
      >
        <KangarooMark className="h-16 w-16 opacity-80" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f4f0e8]/80">
          {fallbackLabel}
        </p>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
