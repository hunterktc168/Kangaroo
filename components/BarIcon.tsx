'use client';

import { motion } from 'motion/react';

export type BarIconName =
  | 'coupe'
  | 'rocks'
  | 'nick-nora'
  | 'highball'
  | 'citrus-twist'
  | 'ice-sphere'
  | 'eclipse';

interface BarIconProps {
  name: BarIconName;
  className?: string;
  isDark?: boolean;
}

export function BarIcon({
  name,
  className = 'h-5 w-5',
  isDark = true,
}: BarIconProps) {
  const sharedProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className,
  };

  switch (name) {
    case 'coupe':
      return (
        <svg {...sharedProps}>
          <path d="M4.5 6.5h15c0 4.4-3.3 7.5-7.5 7.5s-7.5-3.1-7.5-7.5Z" />
          <path d="M6.3 9.2h11.4" />
          <path d="M12 14v6.5" />
          <path d="M8.5 20.5h7" />
        </svg>
      );

    case 'rocks':
      return (
        <svg {...sharedProps}>
          <path d="M5.5 5.5h13l-1.2 14a1.5 1.5 0 0 1-1.5 1.4H8.2a1.5 1.5 0 0 1-1.5-1.4L5.5 5.5Z" />
          <path d="M6.8 17.5h10.4" />
          <path d="M9 10.5h5v5H9z" />
        </svg>
      );

    case 'nick-nora':
      return (
        <svg {...sharedProps}>
          <path d="M7 5h10c0 4.8-2.1 8.5-5 8.5S7 9.8 7 5Z" />
          <path d="M7.8 8.3h8.4" />
          <path d="M12 13.5v7" />
          <path d="M8.8 20.5h6.4" />
        </svg>
      );

    case 'highball':
      return (
        <svg {...sharedProps}>
          <path d="M7.5 4h9l-1 16.5a1 1 0 0 1-1 .9h-5a1 1 0 0 1-1-.9L7.5 4Z" />
          <path d="M8 9h8" />
          <path d="M13.5 3.5 10.8 18" />
          <circle cx="14.2" cy="12.5" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="10.2" cy="14.8" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'citrus-twist':
      return (
        <svg {...sharedProps}>
          <path d="M6 16.5c2.2 2 6.8 2 9.4-.6 2.5-2.5 2.5-6.9-.1-9.4-1.8-1.7-4.8-1.6-6.2.1-1.2 1.4-.9 3.6.7 4.7 1.4 1 3.4.5 4.2-1" />
          <path d="M5 18.5c.8-1 1.4-2 2-3.2" />
        </svg>
      );

    case 'ice-sphere':
      return (
        <svg {...sharedProps}>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M7.8 9.2c1.2-1.8 3.1-2.8 5.4-2.8" />
          <path d="M8.5 15.2c1.6 1.2 3.8 1.5 5.8.7" />
          <circle cx="15.2" cy="9.2" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'eclipse':
      return (
        <svg {...sharedProps}>
          <motion.circle
            cx="12"
            cy="12"
            initial={false}
            animate={{ r: isDark ? 6.2 : 4.2 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          />
          <motion.circle
            cy="9.5"
            fill="var(--bg-elevated)"
            stroke="none"
            initial={false}
            animate={{
              cx: isDark ? 14.8 : 22,
              r: isDark ? 4.8 : 0,
              opacity: isDark ? 1 : 0,
            }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          />
          <motion.g
            initial={false}
            animate={{
              opacity: isDark ? 0 : 1,
              scale: isDark ? 0.65 : 1,
              rotate: isDark ? -30 : 0,
            }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ transformOrigin: '12px 12px' }}
          >
            <path d="M12 2.5v2" />
            <path d="M12 19.5v2" />
            <path d="m4.9 4.9 1.4 1.4" />
            <path d="m17.7 17.7 1.4 1.4" />
            <path d="M2.5 12h2" />
            <path d="M19.5 12h2" />
            <path d="m4.9 19.1 1.4-1.4" />
            <path d="m17.7 6.3 1.4-1.4" />
          </motion.g>
        </svg>
      );
  }
}
