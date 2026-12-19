# دليل نشر منصة لوا بالكامل على cPanel (`lua.sa` + `api.lua.sa`)

هذا الدليل يوضح تشغيل **الفرونت إند (Next.js)** على **`https://lua.sa`** و**الباك إند + لوحة التحكم المدمجة (Laravel)** على **`https://api.lua.sa`** و**`https://api.lua.sa/admin`** على نفس استضافة cPanel.

> **تنبيه مهم:** اترك صلاحيات الملفات والمجلدات على الإعدادات الافتراضية لـ cPanel ولا تقم بتشغيل أوامر `chmod` نهائياً.

---

## أولاً: الباك إند + لوحة التحكم (`api.lua.sa`)

1. **إصدار PHP:** من **MultiPHP Manager** اختَر للصب دومين `api.lua.sa` إصدار **PHP 8.4** (الحزم المثبتة تتطلب `PHP >= 8.4.1`).
2. **إنشاء الصب دومين وتوجيه Document Root:**
   - من **Domains → Create A New Domain** أدخل `api.lua.sa`.
   - ألغِ *Share document root* واجعل **Document Root** يشير إلى:
     ```text
     /home/YOUR_CPANEL_USER/api.lua.sa/public
     ```
   - فعّل SSL من **SSL/TLS Status → Run AutoSSL**.
3. **قاعدة بيانات MySQL:** من **MySQL® Databases** أنشئ قاعدة بيانات ومستخدماً بكلمة مرور قوية وامنحه **ALL PRIVILEGES**.
4. **رفع الملفات وإعداد `.env`:**
   - ارفع محتوى مجلد `backend/` داخل `/home/YOUR_CPANEL_USER/api.lua.sa/` (بما فيها `vendor/` و`public/admin-app/` و`public/images/`).
   - غيّر اسم `.env.cpanel.example` إلى `.env` وعدّل بيانات `DB_DATABASE` و`DB_USERNAME` و`DB_PASSWORD` (و`MAIL_*` عند التفعيل).
5. **أوامر التشغيل (من Terminal في cPanel — بدون أي `chmod`):**
   ```bash
   cd ~/api.lua.sa
   php artisan key:generate --force
   php artisan migrate --seed --force
   php artisan storage:link
   php artisan optimize
   ```
6. **الفحص:**
   - `https://api.lua.sa/api/v1/health` ← يرجّع `"status": "ok"`.
   - `https://api.lua.sa/admin` ← يفتح لوحة تحكم لوا الكاملة.

---

## ثانياً: الفرونت إند Next.js (`lua.sa`) عبر Setup Node.js App

### المتطلبات
- وجود خيار **Setup Node.js App** في cPanel مع إصدار **Node.js 20+** (أو **22**).

### خطوات التشغيل
1. ارفع ملفات الفرونت إند (منها `.next/`, `public/`, `package.json`, `package-lock.json`, `next.config.ts`, `server.js`) إلى مجلد مثل:
   ```text
   /home/YOUR_CPANEL_USER/lua-frontend
   ```
   *(استبعد مجلدات `backend/` و`node_modules/` و`.git/` وملفات `.zip`.)*
2. أنشئ ملف `.env.production` داخل المجلد نفسه (انسخه من `.env.production.example`):
   ```env
   NEXT_PUBLIC_API_URL=https://api.lua.sa/api/v1
   ```
3. افتح **cPanel → Setup Node.js App → Create Application**:
   - **Node.js version:** `20` أو `22`
   - **Application mode:** `Production`
   - **Application root:** `lua-frontend`
   - **Application URL:** `lua.sa`
   - **Application startup file:** `server.js`
   - **Environment variables:** أضف `NEXT_PUBLIC_API_URL` = `https://api.lua.sa/api/v1` و`NODE_ENV` = `production`
4. اضغط **Run NPM Install** داخل صفحة التطبيق (أو عبر Terminal بعد تفعيل بيئة nodeenv)، ثم اضغط **Restart**.
5. تأكد من تفعيل SSL لدومين `lua.sa` عبر **AutoSSL** وافتح:
   - `https://lua.sa` (واجهة العميل)
   - `https://lua.sa/account` (حساب العميل)
   - `https://api.lua.sa/admin` (لوحة التحكم الكاملة)
