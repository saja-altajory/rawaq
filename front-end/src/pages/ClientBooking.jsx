import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, CalendarOff, CheckCircle2, Clock, Loader2 } from 'lucide-react'
import { ErrorBox, Loading } from '../components/States'
import api, { getErrorMessage } from '../api/client'
import { addDays, formatDateLong, formatPrice, formatTime, monthYear, toDateStr, todayStr, weekdayName } from '../utils/format'
import { businessNameOf } from '../utils/categories'

const DAYS_AHEAD = 14 
const STEP_NUM = 'w-6 h-6 rounded-full bg-primary-soft text-on-primary-soft flex items-center justify-center font-numeric text-caption tabular-nums'
const CARD = 'bg-surface border border-border rounded-card-lg p-lg sm:p-xl flex flex-col gap-lg min-w-0'

export default function ClientBooking() {
  const { serviceId } = useParams()

  const [service, setService] = useState(null)
  const [workDays, setWorkDays] = useState(new Set()) 
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState('')

  const [date, setDate] = useState(null) // "YYYY-MM-DD"
  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState('')
  const [time, setTime] = useState(null) // "HH:mm:ss"

  const [submitting, setSubmitting] = useState(false)
  const [bookError, setBookError] = useState('')
  const [booked, setBooked] = useState(null)

  const days = useMemo(
    () => Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const d = addDays(new Date(), i)
      return { date: toDateStr(d), num: d.getDate(), weekday: i === 0 ? 'اليوم' : weekdayName(d), dow: d.getDay() }
    }),
    []
  )

  const loadPage = useCallback(async () => {
    setPageLoading(true)
    setPageError('')
    try {
      const { data } = await api.get(`/services/${serviceId}`)
      const svc = data.data
      const hoursRes = await api.get(`/working-hours/${svc.providerId}`)
      const workSet = new Set(hoursRes.data.data.map((h) => h.dayOfWeek))
      setService(svc)
      setWorkDays(workSet)
      const firstWorkDay = days.find((d) => workSet.has(d.dow))
      setDate(firstWorkDay?.date || null)
    } catch (err) {
      setPageError(getErrorMessage(err, 'تعذّر تحميل الخدمة'))
    } finally {
      setPageLoading(false)
    }
  }, [serviceId, days])

  useEffect(() => { loadPage() }, [loadPage])

  const loadSlots = useCallback(async () => {
    if (!service || !date) return
    setSlotsLoading(true)
    setSlotsError('')
    setTime(null)
    try {
      const { data } = await api.get('/appointments/available', { params: { serviceId: service.serviceId, date } })
      setSlots(data.data.slots)
    } catch (err) {
      setSlots([])
      setSlotsError(getErrorMessage(err, 'تعذّر تحميل الأوقات المتاحة'))
    } finally {
      setSlotsLoading(false)
    }
  }, [service, date])

  useEffect(() => { loadSlots() }, [loadSlots])

  const confirmBooking = async () => {
    if (!date || !time) return
    setSubmitting(true)
    setBookError('')
    try {
      const { data } = await api.post('/appointments', { serviceId: service.serviceId, apptDate: date, startTime: time })
      setBooked(data.data)
    } catch (err) {
      setBookError(getErrorMessage(err))
      if (err.response?.status === 409) loadSlots()
    } finally {
      setSubmitting(false)
    }
  }

  const pickDate = (d) => { setDate(d); setBookError('') }
  const pickTime = (t) => { setTime(t); setBookError('') }


  const header = (
    <header className="bg-surface border-b border-border sticky top-0 z-30">
      <div className="mx-auto px-lg md:px-12 h-[60px] flex items-center justify-between">
        <Link to="/client" aria-label="العودة للرئيسية" className="inline-flex items-center gap-xs text-on-surface-secondary hover:text-on-surface transition-colors duration-state-change">
          <ArrowRight className="w-5 h-5" />
          <span className="font-body text-body-md">رجوع</span>
        </Link>
        <h1 className="font-title text-section-title text-on-surface">حجز موعد</h1>
        <div className="w-12" aria-hidden="true" />
      </div>
    </header>
  )

  if (pageLoading || pageError) {
    return (
      <div className="bg-background text-on-background font-body antialiased min-h-screen">
        {header}
        <main className="w-full mx-auto px-lg pt-xl">
          {pageLoading ? <Loading /> : <ErrorBox message={pageError} onRetry={loadPage} />}
        </main>
      </div>
    )
  }

  const noWorkDays = workDays.size === 0

  return (
    <div className="bg-background text-on-background font-body antialiased">
      <div className="h-full flex flex-col pb-[160px] sm:pb-[96px]">
        {header}

        <main className="w-full h-full mx-auto px-lg md:px-16 pt-xl flex flex-col gap-xl justify-center items-center">
          {bookError && (
            <div role="alert" className="w-full max-w-[768px] p-lg rounded-card bg-status-cancelled-bg border border-status-cancelled/20 flex items-start gap-md">
              <AlertCircle className="w-5 h-5 text-status-cancelled shrink-0 mt-xs" aria-hidden="true" />
              <span className="font-body text-body-md text-on-surface">{bookError}</span>
            </div>
          )}

          {booked ? (
            <section className="bg-surface border border-border rounded-card-lg p-xl sm:p-2xl text-center flex flex-col items-center justify-center gap-lg min-h-[486px] w-full max-w-[436px]">
              <div className="w-14 h-14 rounded-full bg-primary-soft flex items-center justify-center"><CheckCircle2 className="w-7 h-7 text-primary" aria-hidden="true" /></div>
              <div className="flex flex-col gap-xs">
                <h2 className="font-title text-page-title text-on-surface">تم إرسال حجزك</h2>
                <p className="font-body text-body-md text-on-surface-secondary tabular-nums">
                  {service.name} • {formatDateLong(booked.apptDate)} • {formatTime(booked.startTime)}
                </p>
                <p className="font-caption text-caption text-on-surface-secondary">الحجز قيد الانتظار حتى يؤكده مزوّد الخدمة.</p>
              </div>
              <Link to="/client/appointments" className="inline-flex items-center justify-center min-h-[44px] px-xl py-md bg-primary text-on-primary rounded-control hover:bg-primary-hover transition-colors duration-state-change">
                <span className="font-body text-body-md">عرض مواعيدي</span>
              </Link>
            </section>
          ) : (
            <div className="w-full max-w-[768px] min-w-0 flex flex-col gap-xl">
              {/*  الخدمة */}
              <section className={`${CARD} gap-md`}>
                <div className="flex items-center gap-sm"><span className={STEP_NUM}>1</span><h2 className="font-title text-section-title text-on-surface">الخدمة المختارة</h2></div>
                <div className="flex items-center justify-between gap-md pt-sm border-t border-border">
                  <div className="flex flex-col gap-xs min-w-0 break-words">
                    <span className="font-body text-body-lg text-on-surface">{service.name}</span>
                    <span className="font-caption text-caption text-on-surface-secondary tabular-nums">
                      {businessNameOf(service.provider)} • المدة: {service.durationMinutes} دقيقة
                    </span>
                  </div>
                  <span className="font-numeric text-numeric-md text-primary tabular-nums shrink-0">{formatPrice(service.price)}</span>
                </div>
              </section>

              {noWorkDays ? (
                <section className={`${CARD} items-center text-center`}>
                  <CalendarOff className="w-8 h-8 text-on-surface-hint" aria-hidden="true" />
                  <p className="font-body text-body-md text-on-surface-secondary">مزوّد الخدمة لم يحدد أوقات عمله بعد، لا يمكن الحجز حالياً.</p>
                </section>
              ) : (
                <>
                  {/*  التاريخ */}
                  <section className={CARD}>
                    <div className="flex flex-wrap items-center justify-between gap-sm">
                      <div className="flex items-center gap-sm"><span className={STEP_NUM}>2</span><h2 className="font-title text-section-title text-on-surface">اختر التاريخ</h2></div>
                      <span className="font-caption text-caption text-on-surface-secondary">{date && monthYear(new Date(`${date}T00:00:00`))}</span>
                    </div>
                    <div className="flex gap-sm overflow-x-auto pb-xs -mx-xs px-xs">
                      {days.map((d) => {
                        const disabled = !workDays.has(d.dow)
                        const selected = d.date === date
                        return (
                          <button
                            key={d.date} type="button" disabled={disabled} aria-pressed={selected} onClick={() => pickDate(d.date)}
                            title={disabled ? 'يوم عطلة' : undefined}
                            className={`flex flex-col items-center justify-center min-w-[64px] sm:min-w-[72px] py-md px-sm rounded-control border shrink-0 transition-colors duration-state-change ${
                              disabled ? 'border-border bg-surface-subtle text-on-surface-hint cursor-not-allowed'
                              : selected ? 'border-primary bg-primary-soft text-on-primary-soft'
                              : 'border-border bg-surface text-on-surface hover:border-primary'}`}
                          >
                            <span className="font-caption text-caption">{d.weekday}</span>
                            <span className="font-numeric text-numeric-md tabular-nums">{d.num}</span>
                          </button>
                        )
                      })}
                    </div>
                  </section>

                  {/*  الوقت */}
                  <section className={CARD}>
                    <div className="flex items-center gap-sm "><span className={STEP_NUM}>3</span><h2 className="font-title text-section-title text-on-surface">اختر الوقت المتاح</h2></div>
                    {slotsLoading ? (
                      <Loading text="جاري تحميل الأوقات..." />
                    ) : slotsError ? (
                      <ErrorBox message={slotsError} onRetry={loadSlots} />
                    ) : slots.length === 0 ? (
                      <div className="flex items-center gap-sm py-md text-on-surface-secondary">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        <span className="font-body text-body-md">لا توجد أوقات متاحة في هذا اليوم، جرّب يوماً آخر.</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-sm">
                        {slots.map((s) => {
                          const selected = s.startTime === time
                          return (
                            <button
                              key={s.startTime} type="button" aria-pressed={selected} onClick={() => pickTime(s.startTime)}
                              className={`min-h-[44px] px-sm py-sm rounded-control border font-numeric text-numeric-md tabular-nums transition-colors duration-state-change ${
                                selected ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-on-surface hover:border-primary'}`}
                            >
                              {formatTime(s.startTime)}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}
        </main>

        {!booked && !noWorkDays && (
          <footer className="fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border">
            <div className=" mx-auto px-lg md:px-12 py-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
              <div className="flex flex-col text-center sm:text-start">
                <span className="font-body text-body-md text-on-surface tabular-nums">
                  {date && time ? `${formatDateLong(date)} • ${formatTime(time)}` : 'اختر التاريخ والوقت'}
                </span>
                <span className="font-caption text-caption text-primary-hover tabular-nums">{formatPrice(service.price)} • {service.durationMinutes} دقيقة</span>
              </div>
              <button
                type="button" onClick={confirmBooking} disabled={!date || !time || submitting || date < todayStr()}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-sm min-h-12 px-xl py-md bg-primary text-on-primary rounded-control hover:bg-primary-hover transition-colors duration-state-change shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span className="font-body text-body-md">{submitting ? 'جاري الحجز...' : 'تأكيد الحجز'}</span>
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  )
}