'use client';

import Image, { type StaticImageData } from 'next/image';
import { useState } from 'react';
import { KangarooMark } from './KangarooMark';

interface ResilientPhotoProps {
  src: StaticImageData | string;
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
  const srcKey = typeof src === 'string' ? src : src.src;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === srcKey;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--bg-surface)] p-8 text-center"
      >
        <KangarooMark className="h-14 w-14 opacity-80" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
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
      onError={() => setFailedSrc(srcKey)}
      className={className}
    />
  );
}
