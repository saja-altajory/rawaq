import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarPlus, ChevronLeft, PackageOpen, Search } from 'lucide-react'
import ClientLayout from '../components/ClientLayout'
import ServiceCard from '../components/ServiceCard'
import { Empty, ErrorBox, Loading } from '../components/States'
import { useAuth } from '../context/AuthContext'
import api, { getErrorMessage } from '../api/client'
import { formatDateLong, formatTime } from '../utils/format'
import { CategoryIcon, businessNameOf, useCategories } from '../utils/categories'

export default function ClientHome() {
  const { user } = useAuth()
  const firstName = user?.fullName?.split(' ')[0] || ''
  const { categories } = useCategories()

  const [services, setServices] = useState([])
  const [next, setNext] = useState(null) 
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [servicesRes, apptsRes] = await Promise.all([
        api.get('/services'),
        api.get('/appointments/my', { params: { type: 'upcoming' } }),
      ])
      setServices(servicesRes.data.data)
      setNext(apptsRes.data.data.find((a) => a.status === 'pending' || a.status === 'confirmed') || null)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <ClientLayout active="home">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-3xl text-on-surface mb-3">مرحباً {firstName}</h1>
          <p className="font-body text-base text-on-surface-secondary">اختر الخدمة المناسبة واحجز موعدك بسهولة</p>
        </div>
      </header>

      {!loading && !error && (
        next ? (
          <Link to="/client/appointments" className="block bg-primary-soft border border-primary/20 rounded-card-lg p-lg hover:border-primary/40 transition-colors duration-state-change">
            <div className="flex items-center justify-between mb-xs">
              <span className="font-body text-base text-on-primary-soft">موعدك القادم</span>
              <ChevronLeft className="w-4 h-4 text-on-primary-soft" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-xs">
              <h2 className="font-title text-section-title text-on-surface">{next.service?.name}</h2>
              <p className="font-body text-base text-on-surface-secondary tabular-nums">
                {businessNameOf(next.provider)} • {formatDateLong(next.apptDate)} • {formatTime(next.startTime)}
              </p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-md bg-surface border border-dashed border-border-strong rounded-card-lg p-lg text-on-surface-secondary">
            <CalendarPlus className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <span className="font-body text-base">لا توجد لديك مواعيد قادمة. اختر خدمة واحجز موعدك الأول.</span>
          </div>
        )
      )}

      <Link to="/client/search" className="flex items-center gap-md w-full min-h-12 px-lg py-md bg-surface border border-border rounded-control text-on-surface-secondary hover:border-border-strong transition-colors duration-state-change">
        <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="font-body text-base">ابحث عن خدمة أو مركز...</span>
      </Link>

      {categories.length > 0 && (
        <section aria-label="التصنيفات" className="flex flex-col gap-lg">
          <h2 className="font-bold text-2xl text-on-surface">التصنيفات</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-md">
            {categories.map((c) => (
              <Link
                key={c.categoryId} to={`/client/category/${c.categoryId}`}
                className={`flex flex-col items-center text-center gap-sm p-lg bg-surface border border-border rounded-card-lg hover:border-primary transition-colors duration-state-change ${c.providersCount ? '' : 'opacity-60'}`}
              >
                <span className="w-11 h-11 rounded-full bg-primary-soft text-primary flex items-center justify-center">
                  <CategoryIcon name={c.icon} />
                </span>
                <span className="font-body text-body-md text-on-surface">{c.name}</span>
                <span className="font-caption text-caption text-on-surface-secondary tabular-nums">
                  {c.providersCount ? `${c.providersCount} مزوّد` : 'لا يوجد بعد'}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-label="الخدمات المتاحة" className="flex flex-col gap-lg pt-4">
        <h2 className="font-bold text-2xl text-on-surface">الخدمات المتاحة</h2>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={load} />
        ) : services.length === 0 ? (
          <Empty Icon={PackageOpen} text="لا توجد خدمات متاحة حالياً، عد لاحقاً." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
            {services.map((s) => <ServiceCard key={s.serviceId} service={s} />)}
          </div>
        )}
      </section>
    </ClientLayout>
  )
}
