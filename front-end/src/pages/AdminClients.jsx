import { useMemo, useState } from 'react'
import { Search, Users, X } from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import Dialog from '../components/Dialog'
import StatusBadge from '../components/StatusBadge'
import { Empty, ErrorBox, Loading } from '../components/States'
import { fieldClass } from '../components/ui'
import useProviderAppointments, { ACTIVE_STATUSES, startOf } from '../hooks/useProviderAppointments'
import { formatDate, formatTime } from '../utils/format'

const TH = 'py-md px-lg font-body text-body-md text-on-surface-secondary'
const TD = 'py-lg px-lg font-body text-body-md'

// العملاء 
const groupClients = (appointments) => {
  const now = Date.now()
  const map = new Map()

  for (const a of appointments) {
    if (!a.client) continue
    if (!map.has(a.clientId)) {
      map.set(a.clientId, { id: a.clientId, name: a.client.fullName, phone: a.client.phone, history: [] })
    }
    map.get(a.clientId).history.push(a)
  }

  return [...map.values()].map((c) => {
    const sorted = [...c.history].sort((a, b) => startOf(b) - startOf(a)) // الأحدث أولاً
    const visits = sorted.filter((a) => a.status === 'completed')
    const upcoming = sorted
      .filter((a) => ACTIVE_STATUSES.includes(a.status) && startOf(a).getTime() > now)
      .sort((a, b) => startOf(a) - startOf(b))
    return {
      ...c,
      history: sorted,
      total: sorted.length,
      lastVisit: visits[0] || null,
      nextAppt: upcoming[0] || null,
    }
  }).sort((a, b) => a.name.localeCompare(b.name, 'ar'))
}

export default function AdminClients() {
  const { appointments, loading, error, reload } = useProviderAppointments()
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const clients = useMemo(() => groupClients(appointments), [appointments])
  const q = query.trim()
  const rows = clients.filter((c) => !q || c.name.includes(q) || c.phone.includes(q))
  const selected = clients.find((c) => c.id === selectedId) || null

  return (
    <AdminLayout active="clients">
      <main className="flex-1 p-lg sm:p-xl lg:p-2xl max-w-[1200px] w-full mx-auto flex flex-col gap-xl">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div>
            <h1 className="font-title text-page-title text-on-surface">العملاء</h1>
            <p className="font-body text-body-md text-on-surface-secondary">العملاء الذين حجزوا لديك وسجل زياراتهم</p>
          </div>
          <label className="relative flex items-center w-full sm:w-[300px]">
            <span aria-hidden="true" className="absolute right-md text-on-surface-hint pointer-events-none"><Search className="w-4 h-4" /></span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث بالاسم أو رقم الهاتف..." className={fieldClass(false, 'min-h-11 pr-2xl pl-md py-sm')} />
          </label>
        </header>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : clients.length === 0 ? (
          <Empty Icon={Users} text="لا يوجد عملاء بعد. سيظهر هنا كل عميل يحجز لديك." />
        ) : (
          <section className="bg-surface border border-border rounded-card overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/50">
                  {['الاسم', 'رقم الهاتف', 'إجمالي الحجوزات', 'آخر زيارة', 'الموعد القادم'].map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((c) => (
                  <tr key={c.id} onClick={() => setSelectedId(c.id)} className="cursor-pointer hover:bg-surface-subtle/40 transition-colors duration-state-change">
                    <td className={`${TD} text-on-surface`}>{c.name}</td>
                    <td dir="ltr" className="py-lg px-lg font-numeric text-numeric-md text-on-surface-secondary tabular-nums text-right">{c.phone}</td>
                    <td className="py-lg px-lg font-numeric text-numeric-md text-on-surface tabular-nums">{c.total}</td>
                    <td className={`${TD} text-on-surface-secondary tabular-nums whitespace-nowrap`}>{c.lastVisit ? formatDate(c.lastVisit.apptDate) : '—'}</td>
                    <td className={`${TD} text-on-surface-secondary tabular-nums whitespace-nowrap`}>
                      {c.nextAppt ? `${formatDate(c.nextAppt.apptDate)} • ${formatTime(c.nextAppt.startTime)}` : '—'}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={5} className="py-2xl text-center font-body text-body-md text-on-surface-secondary">لا يوجد عملاء مطابقون.</td></tr>}
              </tbody>
            </table>
          </section>
        )}
      </main>

      <Dialog open={!!selected} onClose={() => setSelectedId(null)} className="m-0 mr-auto h-full max-h-none w-full max-w-[420px] bg-surface border-r border-border p-xl backdrop:bg-on-surface/30">
        {selected && (
          <div className="flex flex-col gap-xl">
            <header className="flex items-center justify-between pb-md border-b border-border">
              <h2 className="font-title text-section-title text-on-surface">{selected.name}</h2>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="إغلاق" className="p-sm rounded-control border border-border text-on-surface-secondary hover:bg-surface-subtle"><X className="w-4 h-4" /></button>
            </header>
            <div className="flex flex-col gap-sm bg-background rounded-card p-lg border border-border">
              <span className="font-caption text-caption text-on-surface-secondary">رقم الهاتف</span>
              <span dir="ltr" className="font-numeric text-numeric-md text-on-surface tabular-nums text-right">{selected.phone}</span>
            </div>
            <section className="flex flex-col gap-md">
              <h3 className="font-body text-body-md text-on-surface">سجل الحجوزات ({selected.total})</h3>
              <ul className="flex flex-col divide-y divide-border border border-border rounded-card">
                {selected.history.map((a) => (
                  <li key={a.appointmentId} className="p-md flex items-center justify-between gap-md">
                    <div className="flex flex-col">
                      <span className="font-body text-body-md text-on-surface">{a.service?.name}</span>
                      <span className="font-caption text-caption text-on-surface-secondary tabular-nums">{formatDate(a.apptDate)} • {formatTime(a.startTime)}</span>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Dialog>
    </AdminLayout>
  )
}
