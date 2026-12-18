import { useCallback, useEffect, useMemo, useState } from 'react'
import { CopyCheck, Info, Loader2 } from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import { ErrorBox, Loading, Toast } from '../components/States'
import { fieldClass } from '../components/ui'
import api, { getErrorMessage } from '../api/client'

const DAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const DISPLAY_ORDER = [6, 0, 1, 2, 3, 4, 5] 
const DEFAULT_DAY = { enabled: false, startTime: '09:00', endTime: '17:00' }

const emptyWeek = () => Object.fromEntries(DAY_NAMES.map((_, i) => [i, { ...DEFAULT_DAY }]))

export default function AdminHours() {
  const [week, setWeek] = useState(emptyWeek)
  const [saved, setSaved] = useState(null) 
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/working-hours/mine')
      const next = emptyWeek()
      data.data.forEach((d) => {
        next[d.dayOfWeek] = { enabled: true, startTime: d.startTime.slice(0, 5), endTime: d.endTime.slice(0, 5) }
      })
      setWeek(next)
      setSaved(JSON.stringify(next))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const update = (day, patch) => {
    setSaveError('')
    setWeek((w) => ({ ...w, [day]: { ...w[day], ...patch } }))
  }

  const dayErrors = useMemo(() => {
    const errs = {}
    Object.entries(week).forEach(([day, d]) => {
      if (!d.enabled) return
      if (!d.startTime || !d.endTime) errs[day] = 'حدد وقت البداية والنهاية'
      else if (d.startTime >= d.endTime) errs[day] = 'وقت البداية يجب أن يكون قبل النهاية'
    })
    return errs
  }, [week])

  const enabledDays = DISPLAY_ORDER.filter((d) => week[d].enabled)
  const dirty = saved !== null && JSON.stringify(week) !== saved
  const hasErrors = Object.keys(dayErrors).length > 0

  const applyToAll = () => {
    const source = week[enabledDays[0]]
    setWeek((w) => {
      const next = { ...w }
      enabledDays.forEach((d) => { next[d] = { ...next[d], startTime: source.startTime, endTime: source.endTime } })
      return next
    })
  }

  const save = async () => {
    if (hasErrors) return
    setSaving(true)
    setSaveError('')
    try {
      const days = Object.entries(week)
        .filter(([, d]) => d.enabled)
        .map(([day, d]) => ({ dayOfWeek: Number(day), startTime: d.startTime, endTime: d.endTime }))
      await api.put('/working-hours', { days })
      setSaved(JSON.stringify(week))
      setToast('تم حفظ أوقات العمل')
      setTimeout(() => setToast(''), 2500)
    } catch (err) {
      setSaveError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout active="hours">
      <main className="flex-1 p-lg sm:p-xl lg:p-2xl  w-full mx-auto flex flex-col gap-xl">
        <header>
          <h1 className="font-title text-page-title text-on-surface">أوقات العمل</h1>
          <p className="font-body text-body-md text-on-surface-secondary">حدد أيام وساعات عملك الأسبوعية. العملاء يحجزون ضمن هذه الأوقات فقط.</p>
        </header>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={load} />
        ) : (
          <>
            <section className="bg-surface border border-border rounded-card divide-y divide-border">
              {DISPLAY_ORDER.map((day) => {
                const d = week[day]
                const err = dayErrors[day]
                return (
                  <div key={day} className="p-lg flex flex-col sm:flex-row sm:items-center gap-md">
                    <label className="flex items-center gap-md sm:w-[160px] shrink-0 cursor-pointer">
                      <input
                        type="checkbox" checked={d.enabled} onChange={(e) => update(day, { enabled: e.target.checked })}
                        className="w-5 h-5 rounded-sm border-border-strong text-primary focus:ring-primary"
                      />
                      <span className={`font-body text-body-md ${d.enabled ? 'text-on-surface' : 'text-on-surface-hint'}`}>{DAY_NAMES[day]}</span>
                    </label>

                    {d.enabled ? (
                      <div className="flex flex-col gap-xs flex-1">
                        <div className="flex items-center gap-sm">
                          <input
                            type="time" value={d.startTime} onChange={(e) => update(day, { startTime: e.target.value })}
                            aria-label={`بداية ${DAY_NAMES[day]}`} dir="ltr"
                            className={fieldClass(!!err, 'min-h-11 px-md py-sm font-numeric text-numeric-md max-w-[150px]')}
                          />
                          <span className="font-body text-body-md text-on-surface-secondary">إلى</span>
                          <input
                            type="time" value={d.endTime} onChange={(e) => update(day, { endTime: e.target.value })}
                            aria-label={`نهاية ${DAY_NAMES[day]}`} dir="ltr"
                            className={fieldClass(!!err, 'min-h-11 px-md py-sm font-numeric text-numeric-md max-w-[150px]')}
                          />
                        </div>
                        {err && <span role="alert" className="font-caption text-caption text-status-cancelled">{err}</span>}
                      </div>
                    ) : (
                      <span className="font-body text-body-md text-on-surface-hint">عطلة</span>
                    )}
                  </div>
                )
              })}
            </section>

            {enabledDays.length === 0 && (
              <div className="flex items-start gap-sm p-md rounded-control bg-status-pending-bg text-on-surface">
                <Info className="w-4 h-4 text-status-pending shrink-0 mt-xs" aria-hidden="true" />
                <span className="font-caption text-caption">لا توجد أيام عمل مفعّلة، لن يتمكن العملاء من الحجز لديك.</span>
              </div>
            )}

            <div className="flex items-start gap-sm text-on-surface-secondary">
              <Info className="w-4 h-4 shrink-0 mt-xs" aria-hidden="true" />
              <span className="font-caption text-caption">تغيير أوقات العمل لا يؤثر على الحجوزات الموجودة، فقط على الحجوزات الجديدة.</span>
            </div>

            {saveError && <ErrorBox message={saveError} />}

            <footer className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-md">
              <button
                type="button" onClick={applyToAll} disabled={enabledDays.length < 2}
                className="inline-flex items-center justify-center gap-sm min-h-11 px-lg py-sm rounded-control border border-border text-on-surface hover:bg-surface-subtle disabled:opacity-50 disabled:cursor-not-allowed font-body text-body-md"
              >
                <CopyCheck className="w-4 h-4" aria-hidden="true" />
                تطبيق أوقات {enabledDays[0] !== undefined ? DAY_NAMES[enabledDays[0]] : 'أول يوم'} على كل الأيام
              </button>
              <button
                type="button" onClick={save} disabled={!dirty || hasErrors || saving}
                className="inline-flex items-center justify-center gap-sm min-h-11 px-xl py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed font-body text-body-md"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {dirty ? 'حفظ التغييرات' : 'لا توجد تغييرات'}
              </button>
            </footer>
          </>
        )}
      </main>

      <Toast message={toast} />
    </AdminLayout>
  )
}
