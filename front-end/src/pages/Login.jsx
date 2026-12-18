import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2, Lock, Mail } from 'lucide-react'
import Logo from '../components/Logo'
import PasswordField from '../components/PasswordField'
import { fieldClass } from '../components/ui'
import { homePath, useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/client'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: false, password: false })
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = { email: !/^\S+@\S+\.\S+$/.test(email.trim()), password: !password }
    setErrors(next)
    setServerError('')
    if (next.email || next.password) return

    setLoading(true)
    try {
      const user = await login(email.trim(), password)
      const from = location.state?.from
      const home = homePath(user.role)
      navigate(from && from.startsWith(home) ? from : home, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
      setLoading(false)
    }
  }

  return (
    <div className="bg-background text-on-background font-body antialiased">
      <main className="min-h-[884px] flex flex-col items-center justify-center px-lg py-2xl">
        <section className="w-full max-w-[400px] bg-surface border border-border rounded-card-lg p-xl sm:p-2xl">
          <header className="flex flex-col items-center text-center mb-2xl">
            <Logo className="w-14 h-14 mb-lg" />
            <h1 className="font-title text-page-title text-on-surface mb-xs">رواق للمواعيد</h1>
            <p className="font-body text-body-md text-on-surface-secondary">أهلاً بك، سجّل دخولك لإدارة مواعيدك بسهولة</p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-lg" noValidate>
            <label className="flex flex-col gap-sm w-full">
              <span className="font-body text-body-md text-on-surface">البريد الإلكتروني</span>
              <div className="relative flex items-center">
                <span aria-hidden="true" className="absolute right-lg text-on-surface-hint pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com" inputMode="email" autoComplete="email"
                  className={fieldClass(errors.email, 'pr-3xl pl-lg py-md text-right')}
                />
              </div>
              {errors.email && <span role="alert" className="font-caption text-caption text-status-cancelled">يرجى إدخال بريد إلكتروني صحيح</span>}
            </label>

            <div className="flex flex-col gap-sm w-full">
              <label htmlFor="login-password" className="font-body text-body-md text-on-surface">كلمة المرور</label>
              <PasswordField
                id="login-password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" autoComplete="current-password" error={errors.password}
                inputClass="pr-3xl pl-3xl py-md text-right"
              >
                <span aria-hidden="true" className="absolute right-lg text-on-surface-hint pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
              </PasswordField>
              {errors.password && <span role="alert" className="font-caption text-caption text-status-cancelled">يرجى إدخال كلمة المرور</span>}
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
              <span className="font-body text-body-lg">{loading ? 'جاري الدخول...' : 'تسجيل الدخول'}</span>
            </button>
          </form>

          <footer className="mt-xl pt-lg border-t border-border text-center">
            <p className="font-body text-body-md text-on-surface-secondary">
              ليس لديك حساب؟{' '}
              <Link to="/signup" className="text-primary-hover underline-offset-4 hover:underline transition-colors duration-state-change">إنشاء حساب</Link>
            </p>
          </footer>
        </section>
      </main>
    </div>
  )
}
