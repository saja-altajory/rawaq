# رواق — واجهات نظام حجز المواعيد (React + Tailwind)

## التشغيل
```bash
npm install
npm run dev      # للتطوير
npm run build    # للإنتاج (مجلد dist)
```

لازم الباك إند يكون شغّال. رابطه في ملف `.env`:
```
VITE_API_URL=http://localhost:3000/api
```
بعد تعديل `.env` أعد تشغيل `npm run dev`.

## هيكل المشروع
- `src/api/client.js` — نسخة axios موحّدة: تضيف التوكن لكل طلب، وتسجّل الخروج تلقائياً عند انتهاء الجلسة
- `src/context/AuthContext.jsx` — حالة تسجيل الدخول: `login`, `register`, `logout`, `updateUser`
- `src/components/RouteGuards.jsx` — حماية الصفحات حسب الدور (`client` / `provider`)
- `src/hooks/useProviderAppointments.js` — حجوزات المزوّد مع تغيير الحالة والإلغاء
- `src/utils/format.js` — تنسيق التاريخ والوقت والسعر
- `src/utils/categories.jsx` — التصنيفات: `useCategories`, `CategoryIcon`, `businessNameOf`
- `src/components/` — مكونات مشتركة: AdminLayout, ClientLayout, StatusBadge, Dialog, PasswordField, ServiceCard, States
- `src/pages/` — شاشة لكل ملف
- `tailwind.config.js` — ألوان وخطوط ومسافات التصميم

## المسارات
| المسار | الشاشة | الدور |
|---|---|---|
| `/login` | تسجيل الدخول | زائر |
| `/signup` | إنشاء حساب (عميل أو مزوّد خدمة) | زائر |
| `/admin` | لوحة التحكم | provider |
| `/admin/appointments` | إدارة المواعيد | provider |
| `/admin/services` | إدارة الخدمات | provider |
| `/admin/hours` | أوقات العمل | provider |
| `/admin/clients` | العملاء | provider |
| `/admin/account` | حسابي + بيانات النشاط والتصنيف | provider |
| `/client` | الرئيسية (الخدمات) | client |
| `/client/category/:categoryId` | المراكز داخل تصنيف | client |
| `/client/provider/:providerId` | صفحة المركز: أوقات العمل والخدمات | client |
| `/client/search` | البحث | client |
| `/client/booking/:serviceId` | حجز موعد | client |
| `/client/appointments` | مواعيدي | client |
| `/client/account` | حسابي | client |
