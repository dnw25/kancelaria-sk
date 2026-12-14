export function ChevronRight({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="M1 1l5 5-5 5" />
    </svg>
  );
}

export function ChevronDown() {
  return (
    <svg aria-hidden="true" width="34" height="20" viewBox="0 0 34 20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 2l15 15L32 2" />
    </svg>
  );
}
