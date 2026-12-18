import { useMemo, useState } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import Dialog from '../components/Dialog'
import StatusBadge, { STATUS } from '../components/StatusBadge'
import { ErrorBox, Loading, Toast } from '../components/States'
import { fieldClass } from '../components/ui'
import useProviderAppointments, { ACTIVE_STATUSES, NEXT_STATUS, hasStarted, startOf } from '../hooks/useProviderAppointments'
import { getErrorMessage } from '../api/client'
import { formatDate, formatDateLong, formatPrice, formatTime } from '../utils/format'

const TABS = [
  ['all', 'الكل'], ['pending', 'قيد الانتظار'], ['confirmed', 'مؤكدة'], ['completed', 'مكتملة'], ['cancelled', 'ملغاة'],
]
const TH = 'py-md px-lg font-body text-body-md text-on-surface-secondary'
const TD = 'py-lg px-lg font-body text-body-md'
const ROW = 'flex justify-between gap-md'
const DT = 'font-body text-body-md text-on-surface-secondary'
const DD = 'font-body text-body-md text-on-surface text-left'

const sortAppointments = (list) => {
  const now = Date.now()
  return [...list].sort((a, b) => {
    const ta = startOf(a).getTime()
    const tb = startOf(b).getTime()
    const fa = ta >= now
    const fb = tb >= now
    if (fa !== fb) return fa ? -1 : 1
    return fa ? ta - tb : tb - ta
  })
}

export default function AdminAppointments() {
  const { appointments, loading, error, reload, changeStatus, cancel } = useProviderAppointments()

  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [service, setService] = useState('all')
  const [status, setStatus] = useState('all')

  const [selectedId, setSelectedId] = useState(null)
  const [cancelId, setCancelId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [toast, setToast] = useState('')

  const selected = appointments.find((a) => a.appointmentId === selectedId) || null
  const cancelTarget = appointments.find((a) => a.appointmentId === cancelId) || null

  const serviceOptions = useMemo(() => {
    const map = new Map()
    appointments.forEach((a) => a.service && map.set(a.service.serviceId, a.service.name))
    return [...map.entries()]
  }, [appointments])

  const rows = useMemo(() => {
    const q = query.trim()
    return sortAppointments(
      appointments.filter(
        (a) =>
          (status === 'all' || a.status === status) &&
          (service === 'all' || String(a.serviceId) === service) &&
          (!date || a.apptDate === date) &&
          (!q || a.client?.fullName.includes(q) || a.client?.phone.includes(q))
      )
    )
  }, [appointments, status, service, date, query])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const openDetails = (a) => { setActionError(''); setSelectedId(a.appointmentId) }
  const openCancel = (a) => { setActionError(''); setCancelId(a.appointmentId) }

  const runAction = async (fn, successMsg, close) => {
    setBusy(true)
    setActionError('')
    try {
      await fn()
      close?.()
      showToast(successMsg)
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const advanceStatus = (a) => {
    const next = NEXT_STATUS[a.status]
    runAction(() => changeStatus(a.appointmentId, next.status), `تم تغيير الحالة إلى "${STATUS[next.status].label}"`)
  }

  const confirmCancel = () =>
    runAction(() => cancel(cancelId), 'تم إلغاء الموعد', () => setCancelId(null))

  return (
    <AdminLayout active="appointments">
      <main className="flex-1 p-lg sm:p-xl lg:p-2xl max-w-[1200px] w-full mx-auto flex flex-col gap-xl">
        <header>
          <h1 className="font-title text-page-title text-on-surface">إدارة المواعيد</h1>
          <p className="font-body text-body-md text-on-surface-secondary">متابعة وتحديث حالات الحجز وتفاصيل المواعيد</p>
        </header>

        <section aria-label="تصفية وبحث المواعيد" className="bg-surface border border-border rounded-card p-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
          <label className="relative flex items-center">
            <span aria-hidden="true" className="absolute right-md text-on-surface-hint pointer-events-none"><Search className="w-4 h-4" /></span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم العميل أو هاتفه..." className={fieldClass(false, 'min-h-11 pr-2xl pl-md py-sm')} />
          </label>
          <div className="relative flex items-center">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="تصفية بالتاريخ" className={fieldClass(false, 'min-h-11 px-md py-sm font-numeric text-numeric-md')} />
            {date && (
              <button type="button" onClick={() => setDate('')} aria-label="مسح التاريخ" className="absolute left-2xl p-xs text-on-surface-hint hover:text-on-surface"><X className="w-4 h-4" /></button>
            )}
          </div>
          <select value={service} onChange={(e) => setService(e.target.value)} aria-label="تصفية بالخدمة" className={fieldClass(false, 'min-h-11 px-md py-sm')}>
            <option value="all">كل الخدمات</option>
            {serviceOptions.map(([id, name]) => <option key={id} value={String(id)}>{name}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="تصفية بالحالة" className={fieldClass(false, 'min-h-11 px-md py-sm')}>
            <option value="all">كل الحالات</option>
            {['pending', 'confirmed', 'completed', 'cancelled'].map((k) => <option key={k} value={k}>{STATUS[k].label}</option>)}
          </select>
        </section>

        <div role="tablist" aria-label="تصنيف المواعيد" className="flex items-center gap-xs border-b border-border overflow-x-auto">
          {TABS.map(([key, label]) => {
            const count = key === 'all' ? appointments.length : appointments.filter((a) => a.status === key).length
            return (
              <button
                key={key} role="tab" aria-selected={status === key} onClick={() => setStatus(key)}
                className={`px-lg py-md border-b-2 font-body text-body-md shrink-0 ${status === key ? 'border-primary text-primary-hover' : 'border-transparent text-on-surface-secondary hover:text-on-surface'}`}
              >
                {label} <span className="font-numeric text-caption tabular-nums">({count})</span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : (
          <section className="bg-surface border border-border rounded-card overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50">
                  {['العميل', 'الخدمة', 'التاريخ', 'الوقت', 'المدة', 'الحالة', 'إجراءات'].map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((a) => (
                  <tr key={a.appointmentId} className="hover:bg-surface-subtle/40 transition-colors duration-state-change">
                    <td className={`${TD} text-on-surface`}>{a.client?.fullName}</td>
                    <td className={`${TD} text-on-surface-secondary`}>{a.service?.name}</td>
                    <td className={`${TD} text-on-surface-secondary tabular-nums whitespace-nowrap`}>{formatDate(a.apptDate)}</td>
                    <td className={`${TD} font-numeric text-numeric-md text-on-surface tabular-nums whitespace-nowrap`}>{formatTime(a.startTime)}</td>
                    <td className={`${TD} text-on-surface-secondary tabular-nums`}>{a.service?.durationMinutes} د</td>
                    <td className="py-lg px-lg"><StatusBadge status={a.status} /></td>
                    <td className="py-lg px-lg">
                      <div className="flex items-center gap-xs">
                        <button type="button" onClick={() => openDetails(a)} className="px-md py-xs rounded-control border border-border text-on-surface hover:bg-surface-subtle font-caption text-caption">تفاصيل</button>
                        {ACTIVE_STATUSES.includes(a.status) && !hasStarted(a) && (
                          <button type="button" onClick={() => openCancel(a)} className="px-md py-xs rounded-control text-status-cancelled hover:bg-status-cancelled-bg font-caption text-caption">إلغاء</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={7} className="py-2xl text-center font-body text-body-md text-on-surface-secondary">لا توجد مواعيد مطابقة.</td></tr>
                )}
              </tbody>
            </table>
          </section>
        )}
      </main>

      {/* لوحة التفاصيل */}
      <Dialog open={!!selected} onClose={() => setSelectedId(null)} className="m-0 mr-auto h-full max-h-none w-full max-w-[400px] bg-surface border-r border-border p-xl backdrop:bg-on-surface/30">
        {selected && (() => {
          const next = NEXT_STATUS[selected.status]
          const started = hasStarted(selected)
          const blockComplete = next?.status === 'completed' && !started
          const canCancel = ACTIVE_STATUSES.includes(selected.status) && !started
          return (
            <div className="flex flex-col h-full justify-between">
              <div className="flex flex-col gap-xl">
                <header className="flex items-center justify-between pb-md border-b border-border">
                  <h2 className="font-title text-section-title text-on-surface">تفاصيل الموعد</h2>
                  <button type="button" onClick={() => setSelectedId(null)} aria-label="إغلاق" className="p-sm rounded-control border border-border text-on-surface-secondary hover:bg-surface-subtle"><X className="w-4 h-4" /></button>
                </header>
                <dl className="flex flex-col gap-lg">
                  <div className={ROW}><dt className={DT}>الحالة</dt><dd><StatusBadge status={selected.status} /></dd></div>
                  <div className={ROW}><dt className={DT}>العميل</dt><dd className={DD}>{selected.client?.fullName}</dd></div>
                  <div className={ROW}><dt className={DT}>الهاتف</dt><dd dir="ltr" className="font-numeric text-numeric-md text-on-surface tabular-nums">{selected.client?.phone}</dd></div>
                  <div className={ROW}><dt className={DT}>الخدمة</dt><dd className={DD}>{selected.service?.name}</dd></div>
                  <div className={ROW}><dt className={DT}>التاريخ</dt><dd className={DD}>{formatDateLong(selected.apptDate)}</dd></div>
                  <div className={ROW}><dt className={DT}>الوقت</dt><dd className={`${DD} tabular-nums`}>{formatTime(selected.startTime)} – {formatTime(selected.endTime)}</dd></div>
                  <div className={ROW}><dt className={DT}>السعر</dt><dd className="font-numeric text-numeric-md text-primary tabular-nums">{formatPrice(selected.service?.price)}</dd></div>
                  {selected.status === 'cancelled' && selected.cancelledAt && (
                    <div className={ROW}>
                      <dt className={DT}>أُلغي بواسطة</dt>
                      <dd className={DD}>{selected.cancelledBy === selected.clientId ? 'العميل' : 'أنت'}</dd>
                    </div>
                  )}
                </dl>
                {actionError && <p role="alert" className="font-caption text-caption text-status-cancelled">{actionError}</p>}
              </div>

              {(next || canCancel) && (
                <footer className="pt-lg border-t border-border flex flex-col gap-sm">
                  {next && (
                    <>
                      <button
                        type="button" onClick={() => advanceStatus(selected)} disabled={busy || blockComplete}
                        className="inline-flex items-center justify-center gap-sm min-h-[44px] px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed font-body text-body-md"
                      >
                        {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                        {next.label}
                      </button>
                      {blockComplete && <span className="font-caption text-caption text-on-surface-secondary text-center">يمكن تحديده كمكتمل بعد بدء وقت الموعد</span>}
                    </>
                  )}
                  {canCancel && (
                    <button type="button" onClick={() => { setSelectedId(null); openCancel(selected) }} className="min-h-[44px] px-lg py-sm rounded-control border border-status-cancelled/30 text-status-cancelled hover:bg-status-cancelled-bg font-body text-body-md">
                      إلغاء الموعد
                    </button>
                  )}
                </footer>
              )}
            </div>
          )
        })()}
      </Dialog>

      {/* تأكيد الإلغاء */}
      <Dialog open={!!cancelTarget} onClose={() => setCancelId(null)} role="alertdialog" className="rounded-card-lg bg-surface border border-border p-xl max-w-md w-full backdrop:bg-on-surface/30">
        <header className="mb-md"><h2 className="font-title text-section-title text-on-surface">تأكيد إلغاء الموعد</h2></header>
        <p className="font-body text-body-md text-on-surface-secondary mb-md">
          هل أنت متأكد من إلغاء موعد {cancelTarget?.client?.fullName}
          {cancelTarget && ` (${cancelTarget.service?.name}) يوم ${formatDateLong(cancelTarget.apptDate)} الساعة ${formatTime(cancelTarget.startTime)}`}؟
          سيظهر الموعد للعميل كملغي.
        </p>
        {actionError && <p role="alert" className="mb-md font-caption text-caption text-status-cancelled">{actionError}</p>}
        <footer className="flex items-center justify-end gap-md mt-xl">
          <button type="button" onClick={() => setCancelId(null)} className="min-h-[40px] px-lg py-sm bg-surface text-on-surface border border-border rounded-control hover:bg-surface-subtle font-body text-body-md">تراجع</button>
          <button type="button" onClick={confirmCancel} disabled={busy} className="inline-flex items-center gap-sm min-h-[40px] px-lg py-sm bg-status-cancelled text-on-primary rounded-control hover:opacity-90 disabled:opacity-60 font-body text-body-md">
            {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            نعم، إلغاء الموعد
          </button>
        </footer>
      </Dialog>

      <Toast message={toast} />
    </AdminLayout>
  )
}
