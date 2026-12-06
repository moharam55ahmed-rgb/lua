# LUA Car Rental — Laravel Backend & CMS API

الواجهة الخلفية (REST API) ولوحة إدارة المحتوى الخاصة بموقع **لوا لتأجير السيارات (LUA Car Rental)** مبنية بـ Laravel 13 + Sanctum.

## التشغيل محليًا (Local Development)

1. تأكد من وجود PHP 8.2+ و Composer.
2. شغّل خادم الـ API:

```bash
cd backend
php artisan serve
```

يعمل الخادم على: `http://127.0.0.1:8000`
ونقطة البداية للـ API هي: `http://127.0.0.1:8000/api/v1`

3. في نافذة طرفية ثانية، شغّل واجهة Next.js:

```bash
npm run dev
```

ثم افتح لوحة التحكم من المتصفح:
`http://localhost:3000/admin`

## بيانات الدخول الافتراضية للوحة التحكم

- **البريد الإلكتروني:** `admin@luacar.sa`
- **كلمة المرور:** `Lua@2026!`

> يُنصح بتغيير كلمة المرور بعد أول تسجيل دخول من داخل **محتوى الموقع والإعدادات ← حساب المدير**.

## المتغيرات البيئية (Environment Variables)

- في الواجهة الأمامية (Next.js): اضبط `NEXT_PUBLIC_API_URL` عند الرفع على استضافة (مثال: `https://api.luacar.sa/api/v1`). في البيئة المحلية يستخدم تلقائيًا `http://127.0.0.1:8000/api/v1`.
- في الخلفية (Laravel): يوجد ملف جاهز للإنتاج على MySQL في `backend/.env.production.example`.

## النشر على استضافة MySQL (cPanel / VPS)

1. انسخ `backend/.env.production.example` إلى `.env` واضبط بيانات قاعدة البيانات و`FRONTEND_URL`.
2. نفّذ:

```bash
composer install --no-dev --optimize-autoloader
php artisan key:generate
php artisan storage:link
php artisan migrate --seed --force
php artisan config:cache
php artisan route:cache
```

## أبرز نقاط الـ API (`/api/v1`)

- `GET /health` — فحص حالة الخادم
- `GET /bootstrap` — جلب جميع بيانات الموقع ديناميكيًا
- `GET /vehicles` و `GET /vehicles/{slug}` — سيارات الأسطول والتقييمات
- `POST /bookings` — إرسال طلب حجز جديد وتوليد رقم مرجعي
- `POST /inquiries` — إرسال رسائل التواصل
- `POST /vehicles/{slug}/reviews` — إضافة تقييم جديد للسيارة
- `POST /admin/login` — تسجيل دخول المدير (Sanctum Bearer Token)
- `/admin/vehicles`، `/admin/bookings`، `/admin/inquiries`، `/admin/reviews`، `/admin/services`، `/admin/cities`، `/admin/brands`، `/admin/faqs`، `/admin/settings`، `POST /admin/upload`، `GET /admin/sketchfab/search` — إدارة كاملة للموقع ورفع الصور وربط مجسمات 3D.
