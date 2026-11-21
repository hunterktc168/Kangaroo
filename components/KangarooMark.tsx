interface KangarooMarkProps {
  className?: string;
  decorative?: boolean;
}

export function KangarooMark({
  className = 'h-9 w-9',
  decorative = true,
}: KangarooMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 132"
      className={className}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Kangaroo Bar geometric kangaroo emblem'}
    >
      <path
        d="M27 46 18 7q-1-5 4-2l31 27M93 46l9-39q1-5-4-2L67 32"
        fill="none"
        stroke="var(--logo-ear)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M60 29c-22 0-39 18-39 42 0 29 19 48 39 48s39-19 39-48C99 47 82 29 60 29Z"
        fill="none"
        stroke="var(--logo-ring)"
        strokeWidth="6"
      />
      <path
        d="M42 65c5-8 12-12 18-12s13 4 18 12l-8 21c-3 7-8 11-10 11s-7-4-10-11Z"
        fill="var(--logo-ear)"
      />
      <circle cx="47" cy="62" r="3.5" fill="var(--logo-eye)" />
      <circle cx="73" cy="62" r="3.5" fill="var(--logo-eye)" />
      <path
        d="M54 83q6 5 12 0"
        fill="none"
        stroke="var(--logo-smile)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M17 111h86"
        stroke="var(--logo-bar)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
