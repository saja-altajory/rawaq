import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, CalendarDays, Clock, LayoutDashboard, Menu, Users, X } from 'lucide-react'
import Logo from './Logo'
import TopNav from './TopNav'
import api from '../api/client'

const NAV = [
  { key: 'dashboard', href: '/admin', label: 'لوحة التحكم', Icon: LayoutDashboard },
  { key: 'appointments', href: '/admin/appointments', label: 'المواعيد', Icon: CalendarDays, badge: true },
  { key: 'services', href: '/admin/services', label: 'الخدمات', Icon: Briefcase },
  { key: 'hours', href: '/admin/hours', label: 'أوقات العمل', Icon: Clock },
  { key: 'clients', href: '/admin/clients', label: 'العملاء', Icon: Users },
]

// عدد الطلبات القادمة اللي بانتظار التأكيد
function usePendingCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const load = () =>
      api
        .get('/appointments/provider', { params: { status: 'pending', type: 'upcoming' } })
        .then(({ data }) => setCount(data.count))
        .catch(() => {})
    load()
    window.addEventListener('appointments:changed', load)
    return () => window.removeEventListener('appointments:changed', load)
  }, [])
  return count
}

export default function AdminLayout({ active, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pending = usePendingCount()

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen">
      <div
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="القائمة الرئيسية"
        className={`fixed inset-y-0 right-0 z-50 w-[260px] lg:w-[240px] bg-surface border-l border-border flex flex-col p-lg gap-xl transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0 shadow-xl' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-sm pt-xs">
          <div className="flex items-center gap-md">
            <Logo className="w-9 h-9" />
            <div className="flex flex-col">
              <span className="font-title text-section-title text-on-surface leading-tight">رواق</span>
              <span className="font-caption text-caption text-on-surface-secondary">إدارة المركز</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="إغلاق القائمة"
            className="lg:hidden p-xs rounded-control text-on-surface-secondary hover:bg-surface-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-xs">
          {NAV.map(({ key, href, label, Icon, badge }) => {
            const isActive = key === active
            return (
              <Link
                key={key}
                to={href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between px-md py-md rounded-control transition-colors duration-state-change ${
                  isActive ? 'bg-primary-soft text-on-primary-soft' : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-md">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : ''}`} aria-hidden="true" />
                  <span className="font-body text-body-md">{label}</span>
                </span>
                {badge && pending > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-xs rounded-full bg-status-pending-bg text-on-surface">
                    <span className="font-numeric text-caption tabular-nums">{pending}</span>
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* المحتوى */}
      <div className="lg:mr-[240px] min-h-screen flex flex-col">
        <TopNav
          active={active}
          start={
            <>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="فتح القائمة"
                className="lg:hidden p-sm rounded-control border border-border text-on-surface-secondary hover:bg-surface-subtle"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Logo className="lg:hidden w-8 h-8" />
              <span className="lg:hidden font-title text-section-title text-on-surface">رواق</span>
            </>
          }
        />
        {children}
      </div>
    </div>
  )
}
