import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CalendarDays, CheckCircle2, Clock, Loader2, Users, X } from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import StatusBadge from '../components/StatusBadge'
import { ErrorBox, Loading, Toast } from '../components/States'
import { useAuth } from '../context/AuthContext'
import useProviderAppointments, { startOf } from '../hooks/useProviderAppointments'
import { getErrorMessage } from '../api/client'
import { addDays, formatDateLong, formatTime, toDateStr, todayStr } from '../utils/format'

const CARD = 'h-full bg-surface border border-border rounded-card p-xl flex flex-col justify-between gap-md'
const WEEK_LETTERS = ['س', 'اح', 'اث', 'ث', 'ار', 'خ', 'ج'] 


const currentWeek = () => {
  const today = new Date()
  const sinceSaturday = (today.getDay() + 1) % 7
  const saturday = addDays(today, -sinceSaturday)
  return Array.from({ length: 7 }, (_, i) => toDateStr(addDays(saturday, i)))
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { appointments, loading, error, reload, changeStatus, cancel } = useProviderAppointments()
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState({ message: '', tone: 'default' })

  const data = useMemo(() => {
    const today = todayStr()
    const now = Date.now()
    const week = currentWeek()
    const notCancelled = appointments.filter((a) => a.status !== 'cancelled')

    const todaySchedule = notCancelled
      .filter((a) => a.apptDate === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))

    const pendingRequests = appointments
      .filter((a) => a.status === 'pending' && startOf(a).getTime() > now)
      .sort((a, b) => startOf(a) - startOf(b))

    const completedThisWeek = appointments.filter((a) => a.status === 'completed' && week.includes(a.apptDate)).length
    const totalClients = new Set(appointments.map((a) => a.clientId)).size

    const counts = week.map((d) => notCancelled.filter((a) => a.apptDate === d).length)
    const max = Math.max(1, ...counts)
    const bars = week.map((d, i) => ({
      date: d,
      letter: WEEK_LETTERS[i],
      count: counts[i],
      height: Math.max(4, Math.round((counts[i] / max) * 100)),
      isToday: d === today,
    }))

    return { todaySchedule, pendingRequests, completedThisWeek, totalClients, bars }
  }, [appointments])

  const showToast = (message, tone = 'default') => {
    setToast({ message, tone })
    setTimeout(() => setToast({ message: '', tone: 'default' }), 2500)
  }

  const resolve = async (a, action) => {
    setBusyId(a.appointmentId)
    try {
      if (action === 'confirm') {
        await changeStatus(a.appointmentId, 'confirmed')
        showToast('تم تأكيد الموعد بنجاح')
      } else {
        await cancel(a.appointmentId)
        showToast('تم إلغاء الطلب')
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const stats = [
    { label: 'مواعيد اليوم', value: data.todaySchedule.length, Icon: Calendar, tone: 'bg-primary-soft text-primary' },
    { label: 'بانتظار التأكيد', value: data.pendingRequests.length, Icon: Clock, tone: 'bg-status-pending-bg text-status-pending' },
    { label: 'مكتملة هذا الأسبوع', value: data.completedThisWeek, Icon: CheckCircle2, tone: 'bg-surface-subtle text-on-surface-secondary' },
    { label: 'إجمالي العملاء', value: data.totalClients, Icon: Users, tone: 'bg-surface-subtle text-on-surface-secondary' },
  ]

  return (
    <AdminLayout active="dashboard">
      <main className="flex-1 p-lg sm:p-xl lg:p-2xl max-w-[1200px] w-full mx-auto flex flex-col gap-xl">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div>
            <h1 className="font-title text-page-title text-on-surface">مرحباً {user?.businessName || user?.fullName}</h1>
            <p className="font-body text-body-md text-on-surface-secondary">{formatDateLong(todayStr())} — ملخص حركة المواعيد</p>
          </div>
        </header>

        {!user?.categoryId && (
          <div role="status" className="flex flex-col sm:flex-row sm:items-center justify-between gap-md p-lg rounded-card bg-status-pending-bg border border-status-pending/30">
            <p className="font-body text-body-md text-on-surface">لم تحدد تصنيف نشاطك بعد، لذلك لن يظهر مركزك للعملاء عند تصفح التصنيفات.</p>
            <Link to="/admin/account" className="inline-flex items-center justify-center min-h-10 px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover font-body text-body-md shrink-0">تحديد التصنيف</Link>
          </div>
        )}

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : (
          <>
            <section aria-label="إحصائيات سريعة" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg items-stretch">
              {stats.map(({ label, value, Icon, tone }) => (
                <article key={label} className={CARD}>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-on-surface-secondary">{label}</span>
                    <span className={`w-9 h-9 rounded-control flex items-center justify-center ${tone}`} aria-hidden="true"><Icon className="w-4 h-4" /></span>
                  </div>
                  <p className="font-numeric text-page-title text-on-surface tabular-nums">{value}</p>
                </article>
              ))}
            </section>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
              <section className="xl:col-span-7 h-full bg-surface border border-border rounded-card p-xl flex flex-col gap-lg">
                <header className="flex items-center justify-between pb-md border-b border-border">
                  <h2 className="font-title text-section-title text-on-surface">جدول اليوم</h2>
                  <span className="font-caption text-caption text-on-surface-secondary tabular-nums">{data.todaySchedule.length} مواعيد</span>
                </header>
                {data.todaySchedule.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-secondary text-center py-md">لا توجد مواعيد اليوم.</p>
                ) : (
                  <ul className="flex flex-col divide-y divide-border">
                    {data.todaySchedule.map((a) => (
                      <li key={a.appointmentId} className="py-md flex items-center justify-between gap-md">
                        <div className="flex items-center gap-lg min-w-0">
                          <span className="font-numeric text-numeric-md text-on-surface tabular-nums w-20 shrink-0">{formatTime(a.startTime)}</span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-body text-body-md text-on-surface truncate">{a.client?.fullName}</span>
                            <span className="font-caption text-caption text-on-surface-secondary">{a.service?.name} • {a.service?.durationMinutes} دقيقة</span>
                          </div>
                        </div>
                        <StatusBadge status={a.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <div className="xl:col-span-5 flex flex-col gap-xl">
                <section className="bg-surface border border-border rounded-card p-xl flex flex-col gap-lg ">
                  <header className="flex items-center justify-between pb-md border-b border-border">
                    <h2 className="font-title text-section-title text-on-surface">أحدث الطلبات</h2>
                    <span className="font-caption text-caption text-on-surface-secondary">بانتظار التأكيد</span>
                  </header>
                  {data.pendingRequests.length === 0 && <p className="font-body text-body-md text-on-surface-secondary text-center py-md">لا توجد طلبات جديدة.</p>}
                  <ul className="flex flex-col gap-md">
                    {data.pendingRequests.slice(0, 5).map((a) => {
                      const busy = busyId === a.appointmentId
                      return (
                        <li key={a.appointmentId} className="p-md rounded-control border border-border flex items-center justify-between gap-md">
                          <div className="flex flex-col min-w-0">
                            <span className="font-body text-body-md text-on-surface truncate">{a.client?.fullName}</span>
                            <span className="font-caption text-caption text-on-surface-secondary tabular-nums">
                              {a.service?.name} • {formatDateLong(a.apptDate)} {formatTime(a.startTime)}
                            </span>
                          </div>
                          <div className="flex items-center gap-xs shrink-0">
                            <button type="button" disabled={busy} onClick={() => resolve(a, 'confirm')} className="inline-flex items-center gap-xs min-h-[36px] px-md py-xs rounded-control bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change">
                              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                              <span className="font-caption text-caption">تأكيد</span>
                            </button>
                            <button type="button" disabled={busy} onClick={() => resolve(a, 'cancel')} aria-label="رفض الطلب" title="رفض الطلب" className="min-h-[36px] px-sm py-xs rounded-control border border-border text-on-surface-secondary hover:bg-status-cancelled-bg hover:text-status-cancelled disabled:opacity-60 transition-colors duration-state-change">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                  {data.pendingRequests.length > 5 && (
                    <Link to="/admin/appointments" className="font-caption text-caption text-primary-hover hover:underline text-center">
                      عرض كل الطلبات ({data.pendingRequests.length})
                    </Link>
                  )}
                </section>
              </div>
            </div>

            <div className=" bg-surface border border-border rounded-card p-xl flex flex-col gap-md ">
                  <header className="flex items-center justify-between">
                    <h2 className="font-title text-section-title text-on-surface">ملخص الأسبوع</h2>
                    <span className="font-caption text-caption text-on-surface-secondary">عدد المواعيد يومياً</span>
                  </header>
                  <div className="grid grid-cols-7 gap-sm items-end h-[130px] pt-md">
                    {data.bars.map((b) => (
                      <div key={b.date} className="flex flex-col items-center gap-xs h-full justify-end" title={`${formatDateLong(b.date)}: ${b.count} مواعيد`}>
                        <span className="font-numeric text-caption text-on-surface-secondary tabular-nums">{b.count}</span>
                        <div
                          className={`w-full max-w-[24px] rounded-sm ${b.isToday ? 'bg-primary' : b.count ? 'bg-primary-soft' : 'bg-surface-subtle'}`}
                          style={{ height: `${b.height * 0.65}%` }}
                        />
                        <span className={`font-caption text-caption ${b.isToday ? 'text-on-surface font-medium' : 'text-on-surface-secondary'}`}>{b.letter}</span>
                      </div>
                    ))}
                  </div>
            </div>
          </>
        )}
      </main>

      <Toast message={toast.message} tone={toast.tone} />
    </AdminLayout>
  )
}
