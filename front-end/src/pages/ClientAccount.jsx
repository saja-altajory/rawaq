import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import ClientLayout from "../components/ClientLayout";
import PasswordField from "../components/PasswordField";
import { fieldClass } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/client";

const LABEL = "font-body text-body-md text-on-surface";
const ERR = "font-caption text-caption text-status-cancelled";
const SECTION_TITLE = "font-title text-section-title text-on-surface";

const FIELD = "flex flex-col gap-sm";

const initialForm = (user) => ({
  fullName: user?.fullName || "",
  phone: user?.phone || "",
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});


export default function ClientAccount() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState(() => initialForm(user));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setResult(null);
  };

  const changingPassword = Boolean(form.currentPassword || form.newPassword || form.confirmPassword);

  const errors = {
    fullName: form.fullName.trim().length < 3,
    phone: !/^09\d{8}$/.test(form.phone.trim()),
    currentPassword: changingPassword && !form.currentPassword,
    newPassword: changingPassword && form.newPassword.length < 8,
    confirmPassword: changingPassword && form.newPassword !== form.confirmPassword,
  };
  const show = (key) => submitted && errors[key];

  const original = initialForm(user);
  const dirty =
    changingPassword || ["fullName", "phone"].some((k) => form[k].trim() !== original[k]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setResult(null);
    if (Object.values(errors).some(Boolean)) return;

    setSaving(true);
    try {
      const { data } = await api.put("/auth/me", {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        ...(changingPassword && {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      updateUser(data.data);
      setForm(initialForm(data.data));
      setSubmitted(false);
      setResult({
        ok: true,
        message: changingPassword ? "تم حفظ التغييرات وتغيير كلمة المرور" : "تم حفظ التغييرات",
      });
    } catch (err) {
      setResult({ ok: false, message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };


  return (
    <ClientLayout active="account">
      <header>
        <h1 className="font-bold text-3xl text-on-surface mb-3">حسابي</h1>
        <p className="font-body text-base text-on-surface-secondary">إدارة بياناتك الشخصية وكلمة المرور</p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="bg-surface border border-border rounded-card-lg p-xl flex flex-col gap-sm">
        {/*  البيانات الشخصية  */}
        <div className="my-2">
          <h2 className={SECTION_TITLE}>البيانات الشخصية</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className={FIELD}>
            <span className={LABEL}>الاسم الكامل</span>
            <input type="text" value={form.fullName} onChange={set("fullName")} autoComplete="name" className={fieldClass(show("fullName"), "px-lg py-md")} />
            {show("fullName") && <span role="alert" className={ERR}>الاسم يجب أن يكون 3 أحرف على الأقل</span>}
          </label>

          <label className={FIELD}>
            <span className={LABEL}>رقم الهاتف</span>
            <input type="tel" dir="ltr" inputMode="numeric" value={form.phone} onChange={set("phone")} className={fieldClass(show("phone"), "px-lg py-md text-right font-numeric text-numeric-md")} />
            {show("phone") && <span role="alert" className={ERR}>رقم الهاتف يجب أن يكون 10 أرقام ويبدأ بـ 09</span>}
          </label>
        </div>

        <label className={FIELD}>
          <span className={LABEL}>البريد الإلكتروني</span>
          <input type="email" dir="ltr" value={user?.email || ""} disabled className={fieldClass(false, "px-lg py-md text-right bg-surface-subtle text-on-surface-secondary cursor-not-allowed")} />
          <span className="font-caption text-caption text-on-surface-hint pb-3">لا يمكن تغيير البريد الإلكتروني</span>
        </label>

        <hr className="border-border" />

        {/*  كلمة المرور */}
        <div className="my-2">
          <h2 className={SECTION_TITLE}>تغيير كلمة المرور</h2>
        </div>

        <div className={FIELD}>
          <label htmlFor="pw-current" className={LABEL}>كلمة المرور الحالية</label>
          <PasswordField id="pw-current" value={form.currentPassword} onChange={set("currentPassword")} autoComplete="current-password" error={show("currentPassword")} placeholder="ادخل كلمة المرور الحالية" />
          {show("currentPassword") && <span role="alert" className={ERR}>أدخل كلمة المرور الحالية</span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm mb-">
          <div className={FIELD}>
            <label htmlFor="pw-next" className={LABEL}>كلمة المرور الجديدة</label>
            <PasswordField id="pw-next" value={form.newPassword} onChange={set("newPassword")} autoComplete="new-password" error={show("newPassword")} placeholder="يجب ان تتكون من 8 احرف على الاقل" />
            {show("newPassword") && <span role="alert" className={ERR}>كلمة المرور يجب أن تكون 8 أحرف على الأقل</span>}
          </div>

          <div className={FIELD}>
            <label htmlFor="pw-confirm" className={LABEL}>تأكيد كلمة المرور الجديدة</label>
            <PasswordField id="pw-confirm" value={form.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" error={show("confirmPassword")} placeholder="يجب ان تكون مطابقة لكلمة المرور الجديدة" />
            {show("confirmPassword") && <span role="alert" className={ERR}>كلمتا المرور غير متطابقتين</span>}
          </div>
        </div>

        {/*  زر الحفظ  */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-sm pt-3">
          <button
            type="submit"
            disabled={saving || !dirty}
            className="inline-flex items-center justify-center gap-sm min-h-[44px] px-xl py-sm bg-primary text-on-primary rounded-control hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed font-body text-body-md"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            حفظ التغييرات
          </button>
          {result &&
            (result.ok ? (
              <p role="status" className="flex items-center gap-xs font-caption text-caption text-primary-hover">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {result.message}
              </p>
            ) : (
              <p role="alert" className={ERR}>{result.message}</p>
            ))}
        </div>
      </form>
    </ClientLayout>
  );
}
