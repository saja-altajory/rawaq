import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Clock, PackageOpen, Phone, Store } from 'lucide-react'
import ClientLayout from '../components/ClientLayout'
import ServiceCard from '../components/ServiceCard'
import { Empty, ErrorBox, Loading } from '../components/States'
import api, { getErrorMessage } from '../api/client'
import { formatTime } from '../utils/format'
import { CategoryIcon } from '../utils/categories'

const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const DISPLAY_ORDER = [6, 0, 1, 2, 3, 4, 5]

export default function ClientProvider() {
  const { providerId } = useParams()
  const navigate = useNavigate()
  const [provider, setProvider] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/providers/${providerId}`)
      setProvider(data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [providerId])

  useEffect(() => { load() }, [load])

  const hoursByDay = Object.fromEntries((provider?.workingHours || []).map((h) => [h.dayOfWeek, h]))
  const today = new Date().getDay()

  return (
    <ClientLayout active="home">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-xs self-start text-on-surface-secondary hover:text-on-surface font-body text-body-md">
        <ArrowRight className="w-4 h-4" aria-hidden="true" /> رجوع
      </button>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : (
        <>
          <header className="bg-surface border border-border rounded-card-lg p-xl flex flex-col sm:flex-row sm:items-center gap-lg">
            <span className="w-14 h-14 rounded-card bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <Store className="w-7 h-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-xs flex-1 min-w-0">
              <h1 className="font-title text-page-title text-on-surface">{provider.businessName}</h1>
              <div className="flex flex-wrap items-center gap-md text-on-surface-secondary">
                {provider.category && (
                  <Link to={`/client/category/${provider.category.categoryId}`} className="inline-flex items-center gap-xs font-caption text-caption hover:text-primary-hover">
                    <CategoryIcon name={provider.category.icon} className="w-3.5 h-3.5" /> {provider.category.name}
                  </Link>
                )}
                {provider.phone && (
                  <a href={`tel:${provider.phone}`} dir="ltr" className="inline-flex items-center gap-xs font-numeric text-caption tabular-nums hover:text-primary-hover">
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" /> {provider.phone}
                  </a>
                )}
              </div>
            </div>
          </header>

          <section aria-label="أوقات العمل" className="bg-surface border border-border rounded-card-lg p-xl flex flex-col gap-md">
            <h2 className="inline-flex items-center gap-sm font-title text-section-title text-on-surface">
              <Clock className="w-4 h-4 text-primary" aria-hidden="true" /> أوقات العمل
            </h2>
            {provider.workingHours.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-secondary">لم يحدد المركز أوقات عمله بعد.</p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-xl gap-y-xs">
                {DISPLAY_ORDER.map((d) => {
                  const h = hoursByDay[d]
                  return (
                    <li key={d} className={`flex justify-between py-xs font-body text-body-md ${d === today ? 'text-on-surface font-medium' : 'text-on-surface-secondary'}`}>
                      <span>{DAY_NAMES[d]}{d === today && ' (اليوم)'}</span>
                      <span className="tabular-nums">{h ? `${formatTime(h.startTime)} – ${formatTime(h.endTime)}` : 'عطلة'}</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section aria-label="الخدمات" className="flex flex-col gap-lg">
            <h2 className="font-bold text-2xl text-on-surface">الخدمات</h2>
            {provider.services.length === 0 ? (
              <Empty Icon={PackageOpen} text="لا توجد خدمات متاحة لدى هذا المركز حالياً." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
                {provider.services.map((s) => <ServiceCard key={s.serviceId} service={s} showProvider={false} />)}
              </div>
            )}
          </section>
        </>
      )}
    </ClientLayout>
  )
}
