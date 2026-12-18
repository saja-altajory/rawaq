import { NavLink } from 'react-router-dom'
import { CalendarDays, Home, Search } from 'lucide-react'
import Logo from './Logo'
import TopNav from './TopNav'

const TABS = [
  { key: 'home', href: '/client', label: 'الرئيسية', Icon: Home },
  { key: 'search', href: '/client/search', label: 'البحث', Icon: Search },
  { key: 'appointments', href: '/client/appointments', label: 'مواعيدي', Icon: CalendarDays },
]

export default function ClientLayout({ active, children }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen">
      {/*  شاشات كبيرة */}
      <aside
        aria-label="التنقل الرئيسي"
        className="hidden md:flex fixed inset-y-0 right-0 z-40 w-[240px] bg-surface border-l border-border flex-col justify-between py-lg"
      >
        <div className="flex flex-col gap-xl">
        <div className="flex items-center gap-md px-lg pt-xs">
          <Logo className="w-9 h-9" />
          <div className="flex flex-col">
            <span className="font-title text-section-title text-on-surface leading-tight">رواق</span>
            <span className="font-caption text-caption text-on-surface-secondary">حجز المواعيد</span>
          </div>
        </div>
        <nav className="flex flex-col gap-4 px-md">
          {TABS.map(({ key, href, label, Icon }) => (
            <NavLink
              key={key}
              to={href}
              end
              aria-current={key === active ? 'page' : undefined}
              className={`flex items-center gap-md px-md py-sm rounded-lg transition-colors duration-state-change ${
                key === active
                  ? 'bg-background text-primary-hover'
                  : 'text-on-surface-secondary hover:text-on-surface hover:bg-background'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-caption text-lg">{label}</span>
            </NavLink>
          ))}
        </nav>
        </div>
      </aside>

      {/* المحتوى */}
      <div className="md:mr-[240px]">
      <TopNav
        active={active}
        start={
          <>
            <Logo className="md:hidden w-8 h-8" />
            <span className="md:hidden font-title text-section-title text-on-surface">رواق</span>
          </>
        }
      />
      <main className="w-full max-w-5xl mx-auto px-lg pt-xl pb-[80px] md:pb-2xl flex flex-col gap-xl">
        {children}
      </main>
      </div>

      {/*  شاشات صغيرة */}
      <nav
        aria-label="التنقل الرئيسي"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border h-[64px]"
      >
        <div className="max-w-3xl mx-auto h-full grid grid-cols-3">
          {TABS.map(({ key, href, label, Icon }) => (
            <NavLink
              key={key}
              to={href}
              end
              aria-current={key === active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-xs transition-colors duration-state-change ${
                key === active ? 'text-primary-hover' : 'text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-caption text-lg">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}