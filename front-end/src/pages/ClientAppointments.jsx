import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarX, History, Loader2 } from 'lucide-react'
import ClientLayout from '../components/ClientLayout'
import Dialog from '../components/Dialog'
import StatusBadge from '../components/StatusBadge'
import { Empty, ErrorBox, Loading, Toast } from '../components/States'
import api, { getErrorMessage } from '../api/client'
import { formatDateLong, formatPrice, formatTime, hoursUntil, toDateTime } from '../utils/format'
import { businessNameOf } from '../utils/categories'

const CANCEL_LIMIT_HOURS = 2 
const ACTIVE = ['pending', 'confirmed']

export default function ClientAppointments() {
  const [tab, setTab] = useState('upcoming')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/appointments/my')
      setAppointments(data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const { upcoming, past } = useMemo(() => {
    const now = Date.now()
    const start = (a) => toDateTime(a.apptDate, a.startTime).getTime()
    const up = []
    const old = []
    for (const a of appointments) {
      if (ACTIVE.includes(a.status) && start(a) > now) up.push(a)
      else old.push(a)
    }
    up.sort((a, b) => start(a) - start(b))
    old.sort((a, b) => start(b) - start(a))
    return { upcoming: up, past: old }
  }, [appointments])

  const openCancel = (a) => { setCancelError(''); setCancelTarget(a) }

  const confirmCancel = async () => {
    setCancelling(true)
    setCancelError('')
    try {
      const { data } = await api.patch(`/appointments/${cancelTarget.appointmentId}/cancel`)
      setAppointments((list) => list.map((a) => (a.appointmentId === cancelTarget.appointmentId ? { ...a, ...data.data } : a)))
      setCancelTarget(null)
      setToast('تم إلغاء الحجز')
      setTimeout(() => setToast(''), 2500)
    } catch (err) {
      setCancelError(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <ClientLayout active="appointments">
      <header>
        <h1 className="font-bold text-3xl text-on-surface mb-3">مواعيدي</h1>
        <p className="font-body text-base text-on-surface-secondary">إدارة مواعيدك القادمة ومراجعة زياراتك السابقة</p>
      </header>

      <div role="tablist" aria-label="تصنيف مواعيدي" className="grid grid-cols-2 bg-surface border border-border rounded-control p-xs">
        {[['upcoming', `القادمة (${upcoming.length})`], ['past', `السابقة (${past.length})`]].map(([key, label]) => (
          <button
            key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`py-sm rounded-sm font-body text-base transition-colors duration-state-change ${tab === key ? 'bg-primary-soft text-on-primary-soft' : 'text-on-surface-secondary hover:text-on-surface'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : tab === 'upcoming' ? (
        <section className="flex flex-col gap-lg">
          {upcoming.map((a) => {
            const canCancel = hoursUntil(a.apptDate, a.startTime) >= CANCEL_LIMIT_HOURS
            const info = `${a.service?.durationMinutes} دقيقة • ${formatPrice(a.service?.price)} • ${businessNameOf(a.provider)}`
            return (
              <article key={a.appointmentId} className="bg-surface border border-border rounded-card-lg p-xl flex flex-col gap-lg">
                <div className="flex items-start justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <h2 className="font-title text-section-title text-on-surface">{a.service?.name}</h2>
                    <span className="font-body text-body-md text-on-surface-secondary tabular-nums">
                      {formatDateLong(a.apptDate)} • {formatTime(a.startTime)}
                    </span>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                {canCancel ? (
                  <footer className="pt-md border-t border-border flex items-center justify-between gap-md">
                    <span className="font-caption text-caption text-on-surface-secondary tabular-nums">{info}</span>
                    <button type="button" onClick={() => openCancel(a)} className="min-h-[40px] px-lg py-sm rounded-control border border-status-cancelled/30 text-status-cancelled hover:bg-status-cancelled-bg transition-colors duration-state-change font-body text-body-md shrink-0">إلغاء الحجز</button>
                  </footer>
                ) : (
                  <footer className="pt-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm">
                    <span className="font-caption text-caption text-on-surface-secondary">لا يمكن الإلغاء قبل أقل من ساعتين من الموعد</span>
                    <button type="button" disabled className="min-h-10 px-lg py-sm rounded-control bg-surface-subtle text-on-surface-secondary border border-border cursor-not-allowed font-body text-body-md self-start sm:self-auto">إلغاء الحجز</button>
                  </footer>
                )}
              </article>
            )
          })}
          {upcoming.length === 0 && (
            <Empty Icon={CalendarX} text="لا توجد لديك مواعيد قادمة حالياً.">
              <Link to="/client" className="inline-flex items-center justify-center min-h-[40px] px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover transition-colors duration-state-change font-body text-body-md">تصفح الخدمات</Link>
            </Empty>
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-lg">
          {past.map((a) => (
            <article key={a.appointmentId} className="bg-surface border border-border rounded-card-lg p-xl flex items-center justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <h2 className="font-title text-section-title text-on-surface">{a.service?.name}</h2>
                <span className="font-body text-body-md text-on-surface-secondary tabular-nums">
                  {formatDateLong(a.apptDate)} • {formatTime(a.startTime)}
                </span>
                <span className="font-caption text-caption text-on-surface-hint">{businessNameOf(a.provider)}</span>
              </div>
              <StatusBadge status={a.status} />
            </article>
          ))}
          {past.length === 0 && <Empty Icon={History} text="لا توجد مواعيد سابقة في سجلك بعد." />}
        </section>
      )}

      <Dialog open={cancelTarget !== null} onClose={() => setCancelTarget(null)} role="alertdialog" className="rounded-card-lg bg-surface border border-border p-xl max-w-md w-full backdrop:bg-on-surface/30">
        <header className="mb-md"><h2 className="font-title text-section-title text-on-surface">تأكيد إلغاء الحجز</h2></header>
        <p className="font-body text-body-md text-on-surface-secondary mb-md">
          هل أنت متأكد من إلغاء موعد {cancelTarget?.service?.name}
          {cancelTarget && ` يوم ${formatDateLong(cancelTarget.apptDate)} الساعة ${formatTime(cancelTarget.startTime)}`}؟
        </p>
        {cancelError && <p role="alert" className="mb-md font-caption text-caption text-status-cancelled">{cancelError}</p>}
        <footer className="flex items-center justify-end gap-md mt-xl">
          <button type="button" onClick={() => setCancelTarget(null)} className="min-h-[40px] px-lg py-sm bg-surface text-on-surface border border-border rounded-control hover:bg-surface-subtle font-body text-body-md">تراجع</button>
          <button type="button" onClick={confirmCancel} disabled={cancelling} className="inline-flex items-center gap-sm min-h-[40px] px-lg py-sm bg-status-cancelled text-on-primary rounded-control hover:opacity-90 disabled:opacity-60 font-body text-body-md">
            {cancelling && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            نعم، إلغاء الحجز
          </button>
        </footer>
      </Dialog>

      <Toast message={toast} />
    </ClientLayout>
  )
}
