import { useCallback, useEffect, useState } from 'react'
import { Briefcase, Clock, Loader2, Pencil, Plus, X } from 'lucide-react'
import AdminLayout from '../components/AdminLayout'
import Dialog from '../components/Dialog'
import { Empty, ErrorBox, Loading, Toast } from '../components/States'
import { fieldClass } from '../components/ui'
import api, { getErrorMessage } from '../api/client'
import { formatPrice } from '../utils/format'

const LABEL = 'font-body text-body-md text-on-surface'
const ERR = 'font-caption text-caption text-status-cancelled'
const EMPTY_FORM = { name: '', description: '', price: '', durationMinutes: '30' }
const DURATIONS = [15, 20, 30, 45, 60, 90, 120]

const validate = (f) => ({
  name: !f.name.trim(),
  price: f.price === '' || isNaN(f.price) || Number(f.price) < 0,
  durationMinutes: !Number.isInteger(Number(f.durationMinutes)) || Number(f.durationMinutes) < 5 || Number(f.durationMinutes) > 480,
})

export default function AdminServices() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editing, setEditing] = useState(null) 
  const [form, setForm] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [togglingId, setTogglingId] = useState(null)
  const [toast, setToast] = useState({ message: '', tone: 'default' })

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/services/mine')
      setServices(data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const showToast = (message, tone = 'default') => {
    setToast({ message, tone })
    setTimeout(() => setToast({ message: '', tone: 'default' }), 2500)
  }

  const openNew = () => {
    setForm(EMPTY_FORM)
    setTouched(false)
    setFormError('')
    setEditing('new')
  }

  const openEdit = (s) => {
    setForm({ name: s.name, description: s.description || '', price: String(Number(s.price)), durationMinutes: String(s.durationMinutes) })
    setTouched(false)
    setFormError('')
    setEditing(s.serviceId)
  }

  const errors = validate(form)
  const show = (k) => touched && errors[k]
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setTouched(true)
    setFormError('')
    if (Object.values(errors).some(Boolean)) return

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      durationMinutes: Number(form.durationMinutes),
    }
    setSaving(true)
    try {
      if (editing === 'new') {
        const { data } = await api.post('/services', payload)
        setServices((list) => [data.data, ...list])
        showToast('تمت إضافة الخدمة')
      } else {
        const { data } = await api.put(`/services/${editing}`, payload)
        setServices((list) => list.map((s) => (s.serviceId === editing ? data.data : s)))
        showToast('تم حفظ التعديلات')
      }
      setEditing(null)
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (s) => {
    setTogglingId(s.serviceId)
    try {
      const { data } = await api.patch(`/services/${s.serviceId}/status`, { isActive: !s.isActive })
      setServices((list) => list.map((x) => (x.serviceId === s.serviceId ? data.data : x)))
      showToast(data.message)
    } catch (err) {
      showToast(getErrorMessage(err), 'error')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <AdminLayout active="services">
      <main className="flex-1 p-lg sm:p-xl lg:p-2xl h-full w-full mx-auto flex flex-col gap-xl">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div>
            <h1 className="font-title text-page-title text-on-surface">الخدمات</h1>
            <p className="font-body text-body-md text-on-surface-secondary">إضافة وتعديل الخدمات التي يحجزها العملاء</p>
          </div>
          <button type="button" onClick={openNew} className="inline-flex items-center justify-center gap-sm min-h-11 px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover self-start sm:self-auto">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-body text-body-md">إضافة خدمة</span>
          </button>
        </header>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorBox message={error} onRetry={load} />
        ) : services.length === 0 ? (
          <Empty Icon={Briefcase} text="لم تضف أي خدمة بعد. أضف خدمتك الأولى ليتمكن العملاء من الحجز.">
            <button type="button" onClick={openNew} className="inline-flex items-center gap-sm min-h-[40px] px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover font-body text-body-md">
              <Plus className="w-4 h-4" aria-hidden="true" /> إضافة خدمة
            </button>
          </Empty>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg items-stretch">
            {services.map((s) => (
              <article key={s.serviceId} className={`bg-surface border rounded-card-lg p-xl flex flex-col justify-between gap-lg ${s.isActive ? 'border-border' : 'border-dashed border-border-strong opacity-75'}`}>
                <header className="flex flex-col gap-xs">
                  <div className="flex items-start justify-between gap-md">
                    {/* الاسم */}
                    <h2 className="font-title text-section-title text-on-surface">{s.name}</h2>
                    {/* الحالة */}
                      <span className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-caption text-caption ${s.isActive ? 'bg-status-confirmed-bg text-on-surface' : 'bg-red-600/70 text-[#fefefe]'}`}>
                      {s.isActive && <span className="w-2 h-2 rounded-full bg-status-confirmed" aria-hidden="true" />}
                      {s.isActive ? 'متاحة للحجز' : 'موقوفة'}
                    </span>
                    
                  </div>
                  {/* الوصف */}
                  {s.description && <p className="font-body text-body-md text-on-surface-secondary">{s.description}</p>}
                  <div className="flex items-center gap-md pt-xs">
                    {/* السعر */}
                    <span className="font-numeric text-numeric-md text-gray-500 tabular-nums shrink-0 bg-gray-200 px-3 py-[1px] rounded-[48px]">{formatPrice(s.price)}</span>
                    {/* مدة الخدمة */}
                    <span className="inline-flex items-center gap-xs font-caption text-sm text-gray-500 bg-gray-200 px-3 py-[1px] rounded-[48px]">
                      <Clock className="w-3.5 h-3.5 text-on-surface-hint" aria-hidden="true" /> {s.durationMinutes} دقيقة
                    </span>
                  </div>
                </header>
                <footer className="flex items-center justify-end gap-sm pt-md border-t border-border">
                  {/* زر الالغاء */}
                  <button
                    type="button" onClick={() => toggleActive(s)} disabled={togglingId === s.serviceId}
                    className={`inline-flex items-center gap-xs px-4 py-1 rounded-[48px] border font-caption text-caption disabled:opacity-60 ${s.isActive ? 'border-border text-on-surface-secondary hover:bg-surface-subtle' : 'border-primary/30 text-primary-hover hover:bg-primary-soft'}`}
                  >
                    {togglingId === s.serviceId && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    {s.isActive ? 'إيقاف' : 'تفعيل'}
                  </button>
                  {/* زر التعديل */}
                  <button type="button" onClick={() => openEdit(s)} className="inline-flex items-center gap-xs px-5 py-1 rounded-[48px] bg-status-confirmed border border-border text-slate-100 hover:bg-status-confirmed/50 font-caption text-caption">
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> تعديل
                  </button>
                </footer>
              </article>
            ))}
          </section>
        )}
      </main>

      <Dialog open={editing !== null} onClose={() => setEditing(null)} className="rounded-card-lg bg-surface border border-border p-xl max-w-md w-full backdrop:bg-on-surface/30">
        <form onSubmit={save} noValidate className="flex flex-col gap-md">
          <header className="flex items-center justify-between pb-md border-b border-border">
            <h2 className="font-title text-section-title text-on-surface">{editing === 'new' ? 'إضافة خدمة' : 'تعديل الخدمة'}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="إغلاق" className="p-sm rounded-control border border-border text-on-surface-secondary hover:bg-surface-subtle"><X className="w-4 h-4" /></button>
          </header>

          <label className="flex flex-col gap-xs">
            <span className={LABEL}>اسم الخدمة</span>
            <input type="text" value={form.name} onChange={set('name')} placeholder="مثال: كشف عام" className={fieldClass(show('name'), 'px-lg py-md')} />
            {show('name') && <span role="alert" className={ERR}>اسم الخدمة مطلوب</span>}
          </label>

          <label className="flex flex-col gap-xs">
            <span className={LABEL}>الوصف <span className="text-on-surface-hint">(اختياري)</span></span>
            <textarea value={form.description} onChange={set('description')} rows={3} placeholder="وصف مختصر للخدمة" className={fieldClass(false, 'px-lg py-md resize-none')} />
          </label>

          <div className="grid grid-cols-2 gap-md">
            <label className="flex flex-col gap-xs">
              <span className={LABEL}>السعر (د.ل)</span>
              <input type="number" min="0" step="0.5" dir="ltr" value={form.price} onChange={set('price')} placeholder="50" className={fieldClass(show('price'), 'px-lg py-md text-right font-numeric text-numeric-md')} />
              {show('price') && <span role="alert" className={ERR}>أدخل سعراً صحيحاً</span>}
            </label>
            <label className="flex flex-col gap-xs">
              <span className={LABEL}>المدة (دقيقة)</span>
              <input type="number" min="5" max="480" step="5" dir="ltr" list="durations" value={form.durationMinutes} onChange={set('durationMinutes')} className={fieldClass(show('durationMinutes'), 'px-lg py-md text-right font-numeric text-numeric-md')} />
              <datalist id="durations">{DURATIONS.map((d) => <option key={d} value={d} />)}</datalist>
              {show('durationMinutes') && <span role="alert" className={ERR}>من 5 إلى 480 دقيقة</span>}
            </label>
          </div>

          {editing !== 'new' && (
            <p className="font-caption text-caption text-on-surface-secondary">تعديل المدة لا يغيّر الحجوزات الموجودة، فقط الحجوزات الجديدة.</p>
          )}
          {formError && <p role="alert" className={ERR}>{formError}</p>}

          <footer className="flex items-center justify-end gap-md pt-md">
            <button type="button" onClick={() => setEditing(null)} className="min-h-[40px] px-lg py-sm bg-surface text-on-surface border border-border rounded-control hover:bg-surface-subtle font-body text-body-md">إلغاء</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-sm min-h-[40px] px-lg py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover disabled:opacity-60 font-body text-body-md">
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {editing === 'new' ? 'إضافة' : 'حفظ'}
            </button>
          </footer>
        </form>
      </Dialog>

      <Toast message={toast.message} tone={toast.tone} />
    </AdminLayout>
  )
}
