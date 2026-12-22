/** Typographic wordmark. The dot over the I is the only place the accent appears in the brand. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 69 22" className={className} role="img" aria-label="LUMI" fill="none">
      <path
        d="M2 4v16h9.5M17 4v9.2a6.4 6.4 0 0 0 12.8 0V4M37 20V4.6l8.2 10.6 8.2-10.6V20M63.6 9.6V20"
        stroke={inverted ? '#fafaf8' : '#171717'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="63.6" cy="4.2" r="2.2" fill={inverted ? '#a5a0ff' : '#4f46e5'} />
    </svg>
  );
}
