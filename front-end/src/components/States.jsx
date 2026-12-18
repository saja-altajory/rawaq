import { AlertCircle, Loader2 } from 'lucide-react'

// حالة التحميل
export function Loading({ text = 'جاري التحميل...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-sm py-2xl text-on-surface-secondary">
      <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
      <span className="font-body text-body-md">{text}</span>
    </div>
  )
}

// رسالة خطأ
export function ErrorBox({ message, onRetry }) {
  return (
    <div role="alert" className="p-lg rounded-card bg-status-cancelled-bg border border-status-cancelled/20 flex items-start justify-between gap-md">
      <div className="flex items-start gap-md">
        <AlertCircle className="w-5 h-5 text-status-cancelled shrink-0 mt-xs" aria-hidden="true" />
        <span className="font-body text-body-md text-on-surface">{message}</span>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="shrink-0 px-md py-xs rounded-control border border-status-cancelled/30 text-status-cancelled hover:bg-surface font-caption text-caption">
          إعادة المحاولة
        </button>
      )}
    </div>
  )
}

// حالة فارغة
export function Empty({ Icon, text, children }) {
  return (
    <div className="bg-surface border border-border rounded-card-lg p-2xl text-center flex flex-col items-center gap-md">
      <div className="w-12 h-12 rounded-full bg-surface-subtle flex items-center justify-center text-on-surface-hint">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <p className="font-body text-body-md text-on-surface-secondary">{text}</p>
      {children}
    </div>
  )
}

// اليرت أسفل الشاشة
export function Toast({ message, tone = 'default' }) {
  if (!message) return null
  const colors = tone === 'error' ? 'bg-status-cancelled text-on-primary' : 'bg-on-surface text-surface'
  return (
    <div role="status" className={`fixed bottom-[80px] md:bottom-xl left-1/2 -translate-x-1/2 z-50 px-lg py-md rounded-control shadow-md font-body text-body-md ${colors}`}>
      {message}
    </div>
  )
}
