# استقرار رایگان روی Render (بدون Vercel)

کد فروشگاه در همین پوشه آماده است. `npm run build` با موفقیت اجرا شده.

## چرا هنوز لینک عمومی نداریم؟

Render برای این نوع سایت حتماً به یک مخزن Git (معمولاً GitHub) وصل می‌شود. آپلود دستی ZIP روی Render برای Next.js پشتیبانی نمی‌شود.

## مرحله ۱ — اتصال GitHub (یک بار)

اگر در پنجرهٔ ترمینال کد یک‌بارمصرف دیدید:

1. در مرورگر باز کنید: https://github.com/login/device  
2. کد را وارد کنید (مثلاً همان که ترمینال نشان داد).  
3. دسترسی را تأیید کنید تا `gh` وارد GitHub شود.

یا در PowerShell داخل پوشهٔ `web`:

```powershell
gh auth login -h github.com -p https -w
```

## مرحله ۲ — ساخت مخزن و ارسال کد

در همان پوشهٔ `C:\Users\VAIO\Desktop\sabo\web`:

```powershell
git branch -M main
gh repo create caspian-demo --public --source=. --remote=origin --push
```

اگر نام دیگری خواستید، `caspian-demo` را عوض کنید. مخزن **public** برای آسان‌تر شدن اتصال Render کافی است (فقط نمایش سایت؛ دادهٔ سفارش روی سرور موقت است).

## مرحله ۳ — ساخت سرویس در Render

1. بروید به https://dashboard.render.com  
2. **New** → **Blueprint** (اگر `render.yaml` را می‌خواهید) **یا** **New** → **Web Service**  
3. **Connect GitHub** و مخزن `caspian-demo` (یا همان نامی که ساختید) را انتخاب کنید.  
4. تنظیمات در صورت ساخت دستی Web Service:

| فیلد | مقدار |
|------|--------|
| Branch | `main` |
| Root Directory | *(خالی — ریشهٔ مخزن همان اپ است)* |
| Runtime | Node |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Plan | **Free** |

5. **Create Web Service** / **Deploy Blueprint** را بزنید.  
6. بعد از سبز شدن Deploy، لینک شبیه `https://caspian-xxxx.onrender.com` می‌گیرید.  
7. آدرس فروشگاه: **`https://YOUR-URL.onrender.com/pt`**

## نکته‌های آزمایشی

- طرح رایگان بعد از ~۱۵ دقیقه بدون بازدید می‌خوابد؛ بار اول شاید ~۱ دقیقه طول بکشد.  
- فایل `data/store.json` روی دیسک Render موقت است؛ با ری‌استارت ممکن است سفارش‌های نمونه پاک شوند (برای دمو کافی است).

## اگر Blueprint

فایل `render.yaml` در ریشهٔ مخزن است. در Render: **New → Blueprint**، مخزن را وصل کنید، مسیر Blueprint را `render.yaml` بگذارید، **Deploy**.