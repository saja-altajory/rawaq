import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { fieldClass } from './ui'

export default function PasswordField({ id, value, onChange, placeholder, autoComplete, inputClass = 'pl-3xl pr-lg py-md text-right', error = false, children }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative flex items-center">
      {children}
      <input
        id={id}
        type={show ? 'text' : 'password'}
        dir="ltr"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={fieldClass(error, inputClass)}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        className="absolute left-md p-xs text-on-surface-hint hover:text-on-surface transition-colors duration-state-change rounded-sm"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  )
}
