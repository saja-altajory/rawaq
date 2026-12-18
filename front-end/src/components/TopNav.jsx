import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, BellOff, LogOut, User, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import useNotifications from '../hooks/useNotifications'

const CIRCLE =
  'relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

const TONE_DOT = {
  pending: 'bg-status-pending',
  confirmed: 'bg-status-confirmed',
  cancelled: 'bg-status-cancelled',
}

export default function TopNav({ active, start }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isProvider = user?.role === 'provider'
  const accountHref = isProvider ? '/admin/account' : '/client/account'

  const { items, unread, markAllRead, remove } = useNotifications(user)
  const [open, setOpen] = useState(false)
  const [newIds, setNewIds] = useState(new Set()) 
  const panelRef = useRef(null)

  const toggle = () => {
    if (!open) {
      setNewIds(new Set(items.filter((n) => !n.isRead).map((n) => n.id)))
      markAllRead()
    }
    setOpen((o) => !o)
  }

  useEffect(() => {
    if (!open) return
    const onClick = (e) => panelRef.current && !panelRef.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const accountActive = active === 'account'

  return (
    <header className="sticky top-0 z-30 h-16 shrink-0 bg-surface/95 backdrop-blur border-b border-border flex items-center justify-between gap-md px-lg">
      <div className="flex items-center gap-sm min-w-0">{start}</div>

      <div className="flex items-center gap-sm">
        {/* حسابي */}
        <Link
          to={accountHref}
          aria-label="حسابي"
          title="حسابي"
          aria-current={accountActive ? 'page' : undefined}
          className={`${CIRCLE} ${
            accountActive
              ? 'bg-primary-soft border-primary text-primary'
              : 'bg-surface-subtle border-border text-on-surface-secondary hover:text-on-surface hover:border-primary'
          }`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
        </Link>

        {/* الإشعارات */}
        <div className="relative" ref={panelRef}>
          <button
            type="button"
            onClick={toggle}
            aria-label={unread ? `الإشعارات، ${unread} جديدة` : 'الإشعارات'}
            title="الإشعارات"
            aria-expanded={open}
            aria-haspopup="true"
            className={`${CIRCLE} ${
              open
                ? 'bg-primary-soft border-primary text-primary'
                : 'bg-surface-subtle border-border text-on-surface-secondary hover:text-on-surface hover:border-primary'
            }`}
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unread > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-[5px] rounded-full bg-status-cancelled text-white flex items-center justify-center font-numeric text-[11px] leading-none tabular-nums ring-2 ring-surface">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="الإشعارات"
              className="absolute left-0 top-[calc(100%+8px)] w-[320px] max-w-[calc(100vw-32px)] bg-surface border border-border rounded-card shadow-xl overflow-hidden z-50"
            >
              <div className="px-lg py-md border-b border-border flex items-center justify-between">
                <span className="font-title text-section-title text-on-surface">الإشعارات</span>
                {items.length > 0 && (
                  <span className="font-caption text-caption text-on-surface-secondary tabular-nums">{items.length}</span>
                )}
              </div>

              {items.length === 0 ? (
                <div className="flex flex-col items-center gap-sm px-lg py-xl text-on-surface-hint">
                  <BellOff className="w-6 h-6" aria-hidden="true" />
                  <span className="font-body text-body-md">لا توجد إشعارات حالياً</span>
                </div>
              ) : (
                <ul className="max-h-[360px] overflow-y-auto divide-y divide-border">
                  {items.map((n) => (
                    <li key={n.id} className="relative group">
                      <Link
                        to={n.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-start gap-md pr-lg pl-2xl py-md hover:bg-surface-subtle transition-colors duration-state-change ${
                          newIds.has(n.id) ? 'bg-primary-soft/50' : ''
                        }`}
                      >
                        <span className={`mt-[7px] w-2 h-2 rounded-full shrink-0 ${TONE_DOT[n.tone]}`} aria-hidden="true" />
                        <span className="flex flex-col gap-xs min-w-0">
                          <span className="font-body text-body-md text-on-surface">
                            {n.title}
                            {newIds.has(n.id) && <span className="sr-only"> (جديد)</span>}
                          </span>
                          <span className="font-caption text-caption text-on-surface-secondary line-clamp-2">{n.text}</span>
                          <span className="font-caption text-caption text-on-surface-hint tabular-nums">{n.when}</span>
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(n.id)}
                        aria-label={`حذف الإشعار: ${n.title}`}
                        title="حذف"
                        className="absolute left-sm top-sm p-xs rounded-control text-on-surface-hint opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-status-cancelled hover:bg-surface-subtle transition"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="تسجيل الخروج"
          className="inline-flex items-center justify-center gap-sm h-10 px-md sm:px-lg rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline font-body text-body-md">تسجيل الخروج</span>
          <span className="sr-only sm:hidden">تسجيل الخروج</span>
        </button>
      </div>
    </header>
  )
}
