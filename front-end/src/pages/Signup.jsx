import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Briefcase, Loader2, User, UserPlus } from 'lucide-react'
import PasswordField from '../components/PasswordField'
import { fieldClass } from '../components/ui'
import { homePath, useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/client'
import { CategoryIcon, useCategories } from '../utils/categories'

const LABEL = 'font-body text-body-md text-on-surface'
const ERR = 'font-caption text-caption text-status-cancelled'

const ROLES = [
  { value: 'client', label: 'عميل', hint: 'أحجز مواعيد', Icon: User },
  { value: 'provider', label: 'مزوّد خدمة', hint: 'أستقبل حجوزات', Icon: Briefcase },
]

export default function Signup() {
  const navigate = useNavigate()
  const { register, login } = useAuth()
  const { categories } = useCategories()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', role: 'client', businessName: '', categoryId: '' })
  const isProvider = form.role === 'provider'
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const errors = {
    name: form.name.trim().length < 3,
    email: !/^\S+@\S+\.\S+$/.test(form.email.trim()),
    phone: !/^09\d{8}$/.test(form.phone.trim()),
    password: form.password.length < 8,
    confirm: form.password !== form.confirm,
    businessName: isProvider && form.businessName.trim().length < 2,
    categoryId: isProvider && !form.categoryId,
  }
  const valid = !Object.values(errors).some(Boolean)
  const show = (key) => submitted && errors[key]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    setServerError('')
    if (!valid) return

    setLoading(true)
    try {
      await register({
        fullName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
        ...(isProvider && { businessName: form.businessName.trim(), categoryId: Number(form.categoryId) }),
      })
      const user = await login(form.email.trim(), form.password)
      navigate(homePath(user.role), { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setLoading(false)
    }
  }

  return (
    <div className="bg-background text-on-background font-body antialiased">
      <main className="min-h-[884px] flex flex-col items-center justify-center px-lg py-2xl">
        <section className="w-full max-w-[420px] bg-surface border border-border rounded-card-lg p-xl sm:p-2xl">
          <header className="flex flex-col items-center text-center mb-xl">
            <div className="w-11 h-11 rounded-card bg-primary-soft flex items-center justify-center mb-md" aria-hidden="true">
              <UserPlus className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-title text-page-title text-on-surface mb-xs">إنشاء حساب جديد</h1>
            <p className="font-body text-body-md text-on-surface-secondary">احجز مواعيدك أو استقبل حجوزات عملائك بسهولة</p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-md" noValidate>
            <fieldset className="flex flex-col gap-xs">
              <legend className={`${LABEL} mb-xs`}>نوع الحساب</legend>
              <div className="grid grid-cols-2 gap-sm">
                {ROLES.map(({ value, label, hint, Icon }) => {
                  const selected = form.role === value
                  return (
                    <button
                      key={value} type="button" aria-pressed={selected}
                      onClick={() => setForm({ ...form, role: value })}
                      className={`flex flex-col items-center gap-xs py-md px-sm rounded-control border transition-colors duration-state-change ${
                        selected ? 'border-primary bg-primary-soft text-on-primary-soft' : 'border-border bg-surface text-on-surface hover:border-primary'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${selected ? 'text-primary' : 'text-on-surface-hint'}`} aria-hidden="true" />
                      <span className="font-body text-body-md">{label}</span>
                      <span className="font-caption text-caption text-on-surface-secondary">{hint}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {isProvider && (
              <div className="flex flex-col gap-md p-md rounded-control bg-background border border-border">
                <label className="flex flex-col gap-xs w-full">
                  <span className={LABEL}>اسم النشاط</span>
                  <input type="text" value={form.businessName} onChange={set('businessName')} placeholder="مثال: عيادة الشفاء، مركز لمسة للتجميل" className={fieldClass(show('businessName'), 'px-lg py-md')} />
                  {show('businessName') && <span role="alert" className={ERR}>يرجى إدخال اسم النشاط</span>}
                </label>

                <fieldset className="flex flex-col gap-xs">
                  <legend className={`${LABEL} mb-xs`}>تصنيف النشاط</legend>
                  <div className="grid grid-cols-2 gap-sm">
                    {categories.map((c) => {
                      const selected = String(c.categoryId) === String(form.categoryId)
                      return (
                        <button
                          key={c.categoryId} type="button" aria-pressed={selected}
                          onClick={() => setForm({ ...form, categoryId: c.categoryId })}
                          className={`flex items-center gap-sm px-md py-sm rounded-control border text-right transition-colors duration-state-change ${
                            selected ? 'border-primary bg-primary-soft text-on-primary-soft' : 'border-border bg-surface text-on-surface hover:border-primary'
                          }`}
                        >
                          <span className={selected ? 'text-primary' : 'text-on-surface-hint'}><CategoryIcon name={c.icon} className="w-4 h-4" /></span>
                          <span className="font-caption text-caption">{c.name}</span>
                        </button>
                      )
                    })}
                  </div>
                  {show('categoryId') && <span role="alert" className={ERR}>يرجى اختيار تصنيف النشاط</span>}
                </fieldset>
              </div>
            )}

            <label className="flex flex-col gap-xs w-full">
              <span className={LABEL}>{isProvider ? 'اسم صاحب الحساب' : 'الاسم الكامل'}</span>
              <input type="text" value={form.name} onChange={set('name')} placeholder="مثال: سارة بن عمران" autoComplete="name" className={fieldClass(show('name'), 'px-lg py-md')} />
              {show('name') && <span role="alert" className={ERR}>يرجى إدخال الاسم الكامل (3 أحرف على الأقل)</span>}
            </label>

            <label className="flex flex-col gap-xs w-full">
              <span className={LABEL}>البريد الإلكتروني</span>
              <input type="email" dir="ltr" value={form.email} onChange={set('email')} placeholder="name@example.com" inputMode="email" autoComplete="email" className={fieldClass(show('email'), 'px-lg py-md text-right')} />
              {show('email') && <span role="alert" className={ERR}>صيغة البريد الإلكتروني غير صحيحة</span>}
            </label>

            <label className="flex flex-col gap-xs w-full">
              <span className={LABEL}>رقم الهاتف</span>
              <input type="tel" dir="ltr" inputMode="numeric" value={form.phone} onChange={set('phone')} placeholder="0912345678" autoComplete="tel" aria-invalid={show('phone')} className={fieldClass(show('phone'), 'px-lg py-md text-right font-numeric text-numeric-md')} />
              {show('phone') && <span role="alert" className={ERR}>يجب أن يتكون رقم الهاتف من 10 أرقام ويبدأ بـ 09 (مثال: 0912345678)</span>}
            </label>

            <div className="flex flex-col gap-xs w-full">
              <label htmlFor="signup-password" className={LABEL}>كلمة المرور</label>
              <PasswordField id="signup-password" value={form.password} onChange={set('password')} placeholder="8 أحرف على الأقل" autoComplete="new-password" error={show('password')} />
              {show('password')
                ? <span role="alert" className={ERR}>كلمة المرور يجب أن تكون 8 أحرف على الأقل</span>
                : <span className="font-caption text-caption text-on-surface-secondary">تحتوي على 8 أحرف على الأقل</span>}
            </div>

            <div className="flex flex-col gap-xs w-full">
              <label htmlFor="signup-confirm" className={LABEL}>تأكيد كلمة المرور</label>
              <PasswordField id="signup-confirm" value={form.confirm} onChange={set('confirm')} placeholder="أعد كتابة كلمة المرور" autoComplete="new-password" error={show('confirm')} />
              {show('confirm') && <span role="alert" className={ERR}>كلمتا المرور غير متطابقتين</span>}
            </div>

            {serverError && (
              <div role="alert" className="p-md rounded-control bg-status-cancelled-bg border border-status-cancelled/20 flex items-center gap-sm">
                <AlertCircle className="w-4 h-4 text-status-cancelled shrink-0" aria-hidden="true" />
                <span className="font-caption text-caption text-on-surface">{serverError}</span>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="mt-sm inline-flex items-center justify-center gap-sm w-full min-h-12 px-xl py-md bg-primary text-on-primary rounded-control hover:bg-primary-hover transition-colors duration-state-change disabled:opacity-70 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span className="font-body text-body-lg">{loading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}</span>
            </button>
          </form>

          <footer className="mt-xl pt-lg border-t border-border text-center">
            <p className="font-body text-body-md text-on-surface-secondary">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-primary-hover underline-offset-4 hover:underline transition-colors duration-state-change">تسجيل الدخول</Link>
            </p>
          </footer>
        </section>
      </main>
    </div>
  )
}
