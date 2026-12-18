// أصناف Tailwind مشتركة للحقول
export const fieldClass = (hasError = false, extra = '') =>
  `w-full min-h-[44px] bg-surface text-on-surface placeholder:text-on-surface-hint border rounded-control font-body text-body-md focus:outline-none focus:ring-1 ${
    hasError
      ? 'border-status-cancelled focus:border-status-cancelled focus:ring-status-cancelled'
      : 'border-border focus:border-primary focus:ring-primary'
  } ${extra}`
