export default function Logo({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill="#2F7F79" />
      <path d="M17 49V31a15 15 0 0 1 30 0v18" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 49h40" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M24.5 37.5l5.5 5.5 9.5-10.5" fill="none" stroke="#BFE3DE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
