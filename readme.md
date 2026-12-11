<div dir="rtl" align="right">
<div align="center">

<div dir="ltr" align="center">

# 🚀 @eitaa/webapp-kit
</div>

**توابع، هوک‌ها و کامپوننت‌های فوق‌العاده سبک و کامل برای کیت توسعه برنامک در پیام‌رسان ایتا**

[![npm](https://img.shields.io/npm/v/@eitaa/webapp-kit.svg)](https://www.npmjs.com/package/@eitaa/webapp-kit)
[![license](https://img.shields.io/npm/l/@eitaa/webapp-kit.svg)](https://github.com/eitaa-dev/kit/blob/main/LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-eitaa--dev%2Fkit-blue)](https://github.com/eitaa-dev/kit)

نصب • نحوه استفاده • مستندات • نمونه‌ها

</div>

## 📖 درباره پکیج

این پکیج لایهٔ runtime رسمی و کامل برای **کیت توسعه برنامک در پیام‌رسان ایتا (JsSDK)** و مکمل [`@eitaa/webapp-types`](https://github.com/eitaa-dev/types) است: لودر SDK، توابع خالص، هوک‌های بهینهٔ React، کامپوننت‌های Next.js و ابزارهای سمت سرور (اعتبارسنجی، اصالت‌سنجی و ارسال پیام) — بدون نیاز به دسترسی مستقیم به `window.Eitaa`.

### ✨ ویژگی‌ها

- 🎯 **تایپ‌دهی کامل**: همه‌چیز با `EitaaWebApp` و `WebAppEventMap` رسمی تایپ شده و JSDoc کامل برای **تک‌تک توابع و هوک‌ها**
- 💎 **فوق‌العاده سبک**: فقط `react` + `next/script` + `react-dom`؛ بدون هیچ وابستگی اضافه
- 🌳 **ساختار Tree-Shakeable**: چهار entry مستقل + `sideEffects: false` + خروجی فایل‌به‌فایل
- ⚡ **سازگار با همه باندلرها**: Webpack، Turbopack، Vite، Rollup و Bun
- 🚀 **بدون re-render اضافه**: storeهای module-level بر پایهٔ `useSyncExternalStore`
- 🔁 **پایدار در navigation**: داده بین mount/unmount و routeهای Next از بین نمی‌رود و بین چند کامپوننت مشترک است
- 🎨 **تجربه توسعه‌دهنده عالی (DX)**: فعال‌سازی خودکار `window.Eitaa` + هوک‌های آماده
- 📚 **مستندات غنی**: JSDoc کامل با لینک مستقیم به مستندات رسمی ایتا

## 📦 نصب

این پکیج به عنوان **وابستگی اصلی (Dependency)** نصب می‌شود و تایپ‌ها (`@eitaa/webapp-types`) را به‌صورت خودکار همراه خود دارد:

### با npm
<div dir="ltr" align="left">

```bash
npm add @eitaa/webapp-kit
```
</div>

### با yarn
<div dir="ltr" align="left">

```bash
yarn add @eitaa/webapp-kit
```
</div>

### با pnpm
<div dir="ltr" align="left">

```bash
pnpm add @eitaa/webapp-kit
```
</div>

### با bun
<div dir="ltr" align="left">

```bash
bun add @eitaa/webapp-kit
```
</div>

## ⚙️ تنظیمات اولیه

### ۱. اطمینان از تنظیمات `tsconfig.json`

برای عملکرد صحیح، مطمئن شوید که در فایل `tsconfig.json` شما گزینه‌های زیر فعال باشند:

<div dir="ltr" align="left">

```json
{
  "compilerOptions": {
    "moduleResolution": "bundler",
    "lib": ["DOM", "ESNext"]
  }
}
```
</div>

### ۲. راه‌اندازی در Next.js (App Router)

کامپوننت `EitaaScript` را **فقط در root layout** قرار دهید. این کامپوننت یک `preconnect` به آدرس رسمی + اسکریپت SDK با `strategy="beforeInteractive"` تولید می‌کند که در `<head>` و پیش از هر کد Next لود می‌شود:

<div dir="ltr" align="left">

```tsx
// app/layout.tsx
import { EitaaScript } from '@eitaa/webapp-kit/next';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        {children}
        <EitaaScript />
      </body>
    </html>
  );
}
```
</div>

### ۳. راه‌اندازی در Next.js (Pages Router)

در Pages Router از `EitaaDocumentScript` داخل `pages/_document.tsx` استفاده کنید:

<div dir="ltr" align="left">

```tsx
// pages/_document.tsx
import { Html, Head, Main, NextScript } from 'next/document';
import { EitaaDocumentScript } from '@eitaa/webapp-kit/next';

export default function Document() {
  return (
    <Html lang="fa" dir="rtl">
      <Head />
      <body>
        <Main />
        <NextScript />
        <EitaaDocumentScript />
      </body>
    </Html>
  );
}
```
</div>

### ۴. راه‌اندازی در React خالص (Vite / CRA)

سریع‌ترین حالت، تگ استاتیک در `<head>` قبل از هر اسکریپت دیگر است (loader با همان `id` تشخیص می‌دهد و دوباره لود نمی‌کند):

<div dir="ltr" align="left">

```html
<link rel="preconnect" href="https://developer.eitaa.com" />
<script id="eitaa-sdk" src="https://developer.eitaa.com/eitaa-web-app.js"></script>
```
</div>

یا به‌صورت دستی / کامپوننتی:

<div dir="ltr" align="left">

```typescript
import { initEitaa } from '@eitaa/webapp-kit';
initEitaa(); // preconnect + load + expand
```
</div>

> نکته: با ایمپورت هر بخش از kit، تایپ‌های سراسری `window.Eitaa` نیز به‌صورت خودکار (از `@eitaa/webapp-types`) فعال می‌شوند.

## 🚀 نحوه استفاده

### ۱. استفاده سراسری (پیشنهادی)

هوک‌ها و توابع آماده، بدون نیاز به `window.Eitaa`:

<div dir="ltr" align="left">

```tsx
'use client';
import { useEitaa, useEitaaTheme } from '@eitaa/webapp-kit/react';
import { eitaaShowConfirm } from '@eitaa/webapp-kit';

export function Profile() {
  const eitaa = useEitaa();
  const theme = useEitaaTheme();

  return (
    <button
      style={{ background: theme.button_color }}
      onClick={async () => {
        if (await eitaaShowConfirm('ادامه می‌دهید؟')) eitaa?.close();
      }}
    >
      {eitaa?.initDataUnsafe.user?.first_name ?? 'کاربر'}
    </button>
  );
}
```
</div>

### ۲. ایمپورت ماژولار (Tree-Shakeable)

اگر فقط به بخش خاصی نیاز دارید، آن را جداگانه ایمپورت کنید تا باندلر (Webpack/Turbopack) فقط فایل‌های مورد نیاز را پردازش کند:

<div dir="ltr" align="left">

```typescript
import { getEitaa, isEitaaAvailable, eitaaShowConfirm } from '@eitaa/webapp-kit';
import { useEitaa, useEitaaMainButton } from '@eitaa/webapp-kit/react';
import { EitaaScript } from '@eitaa/webapp-kit/next';
import { authenticateEitaa } from '@eitaa/webapp-kit/server';
import type { WebAppUser, ThemeParams } from '@eitaa/webapp-kit';
```
</div>

## 🔐 هوک احراز هویت سفارشی

کیت داخلی برای دریافت کاربر تأیید شده ارائه نمی‌دهد، زیرا اعتبارسنجی `initData` **حتماً باید در سمت سرور** انجام شود.
در عوض، می‌توانید هوک خود را بسازید:

### الگوی پایه

<div dir="ltr" align="left">

```tsx
'use client';
import { useState, useEffect } from 'react';
import { useEitaaInitData } from '@eitaa/webapp-kit/react';

export function useEitaaVerifiedUser() {
  const initData = useEitaaInitData();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!initData) return;

    fetch('/api/eitaa/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData: initData.initData }),
    })
      .then(r => r.json())
      .then(data => setUser(data.user))
      .finally(() => setLoading(false));
  }, [initData]);

  return { user, loading };
}
```
</div>

### Route Handler

<div dir="ltr" align="left">

```ts
// app/api/eitaa/verify/route.ts
import { authenticateEitaa } from '@eitaa/webapp-kit/server';

export async function POST(request: Request) {
  const { initData } = await request.json();
  const data = await authenticateEitaa(initData, process.env.EITAA_BOT_TOKEN!, {
    maxAgeSeconds: 3600,
  });

  if (!data?.user) {
    return Response.json({ error: 'Invalid' }, { status: 401 });
  }

  return Response.json({ user: data.user });
}
```
</div>

### استفاده

<div dir="ltr" align="left">

```tsx
function Profile() {
  const { user, loading } = useEitaaVerifiedUser();
  if (loading) return <div>در حال تأیید...</div>;
  if (!user) return <div>کاربر تأیید نشد</div>;
  return <div>سلام {user.first_name}!</div>;
}
```
</div>

## 📝 نمونه کد کاربردی

### مثال ۱: راه‌اندازی اولیه برنامک

<div dir="ltr" align="left">

```tsx
'use client';
import { useEffect } from 'react';
import { useEitaa } from '@eitaa/webapp-kit/react';

export function Bootstrap() {
  const eitaa = useEitaa();

  useEffect(() => {
    if (!eitaa) return;
    eitaa.expand(); // گسترش به حداکثر ارتفاع
    eitaa.ready();  // مخفی کردن لودینگ
    console.log('تم فعلی:', eitaa.colorScheme);
  }, [eitaa]);

  return null;
}
```
</div>

### مثال ۲: پیکربندی دکمه‌ها

<div dir="ltr" align="left">

```tsx
'use client';
import { useEitaaMainButton, useEitaaBackButton } from '@eitaa/webapp-kit/react';
import { eitaaShowAlert } from '@eitaa/webapp-kit';

export function SubmitButton() {
  useEitaaMainButton({ text: 'ارسال اطلاعات', is_active: true }, async () => {
    await eitaaShowAlert('داده‌ها با موفقیت ارسال شدند!');
  });

  useEitaaBackButton(() => history.back());

  return null;
}
```
</div>

### مثال ۳: گوش دادن به رویدادها

<div dir="ltr" align="left">

```tsx
'use client';
import { useEitaaEvent, useEitaaColorScheme, useEitaaViewport } from '@eitaa/webapp-kit/react';

export function Watchers() {
  const colorScheme = useEitaaColorScheme();
  const { stableHeight } = useEitaaViewport();

  useEitaaEvent('themeChanged', () => console.log('تم تغییر کرد'));
  useEitaaEvent('mainButtonClicked', () => console.log('دکمه اصلی کلیک شد'));

  return <div style={{ minHeight: stableHeight }}>{colorScheme}</div>;
}
```
</div>

### مثال ۴: نمایش پاپ‌آپ‌ها

<div dir="ltr" align="left">

```typescript
import { eitaaShowPopup, eitaaShowAlert, eitaaShowConfirm } from '@eitaa/webapp-kit';

// پاپ‌آپ با چند دکمه (خروجی: شناسه دکمه فشرده‌شده یا undefined)
const buttonId = await eitaaShowPopup({
  title: 'تایید عملیات',
  message: 'آیا مطمئن هستید که می‌خواهید این عملیات را انجام دهید؟',
  buttons: [
    { id: 'confirm', type: 'default', text: 'تایید' },
    { id: 'cancel', type: 'cancel' },
  ],
});
if (buttonId === 'confirm') console.log('کاربر تایید کرد');

// هشدار ساده
await eitaaShowAlert('عملیات با موفقیت انجام شد!');

// تایید ساده
const confirmed = await eitaaShowConfirm('آیا می‌خواهید ادامه دهید؟');
```
</div>

### مثال ۵: باز کردن لینک و اشتراک‌گذاری

<div dir="ltr" align="left">

```typescript
import { eitaaOpenLink, eitaaOpenEitaaLink, eitaaShareText, eitaaShareUrl } from '@eitaa/webapp-kit';

// باز کردن لینک خارجی در مرورگر (الزامی برای درگاه پرداخت)
eitaaOpenLink('https://example.com/payment', { try_browser: true });

// باز کردن لینک ایتا داخل برنامه
eitaaOpenEitaaLink('https://eitaa.com/channel_name');

// اشتراک‌گذاری متن
eitaaShareText('سلام! این یک پیام از برنامک من است.');

// اشتراک‌گذاری لینک همراه با متن
eitaaShareUrl('https://example.com/product/123', 'این محصول را ببینید:');
```
</div>

### مثال ۶: احراز هویت و ارسال پیام (سمت سرور)

<div dir="ltr" align="left">

```typescript
// app/api/eitaa/auth/route.ts
import { NextResponse } from 'next/server';
import { authenticateEitaa, sendEitaaMessage } from '@eitaa/webapp-kit/server';

export async function POST(request: Request) {
  const { initData } = (await request.json()) as { initData: string };
  const token = process.env.EITAA_BOT_TOKEN!;

  // اعتبارسنجی HMAC + تازگی auth_date
  const data = await authenticateEitaa(initData, token, { maxAgeSeconds: 3600 });
  if (!data?.user) {
    return NextResponse.json({ error: 'invalid initData' }, { status: 401 });
  }

  // ارسال پیام خوش‌آمد (نیازمند دسترسی ارسال کاربر)
  await sendEitaaMessage({ token, chatId: data.user.id, text: 'خوش آمدید! 🎉' });

  return NextResponse.json({ user: data.user });
}
```
</div>

### مثال ۷: بازخورد لمسی (Haptic Feedback)

<div dir="ltr" align="left">

```typescript
import { eitaaHapticImpact, eitaaHapticNotification, eitaaHapticSelection } from '@eitaa/webapp-kit';

// بازخورد ضربه
eitaaHapticImpact('medium');

// بازخورد اعلان (موفقیت/خطا/هشدار)
eitaaHapticNotification('success');

// بازخورد تغییر انتخاب
eitaaHapticSelection();
```
</div>

### مثال ۸: دکمه شیشه‌ای و ارسال داده

<div dir="ltr" align="left">

```typescript
import { buildEitaaAppLink, getEitaaStartParam } from '@eitaa/webapp-kit';

// ساخت دیپ‌لینک با دکمه شیشه‌ای (btn) و داده ورودی (startapp)
const link = buildEitaaAppLink({
  username: 'store_app',
  shortName: 'app',
  startParam: 'product_123',
  buttonText: 'باز کردن',
});
// → https://eitaa.com/store_app/app?startapp=product_123&btn=...

// خواندن داده ورودی برنامک
const startParam = getEitaaStartParam();
```
</div>

## 📂 ساختار ماژولار پکیج

برای بهینه‌سازی و Tree-Shaking، می‌توانید هر بخش را جداگانه ایمپورت کنید:

| مسیر ایمپورت | محتوا |
| --- | --- |
| `@eitaa/webapp-kit` | توابع خالص + همه تایپ‌های رسمی + افزایش سراسری `window` |
| `@eitaa/webapp-kit/react` | هوک‌ها (`useEitaa`, `useEitaaTheme`, ...) + `EitaaScript` (SPA) |
| `@eitaa/webapp-kit/next` | `EitaaScript` (App Router) + `EitaaDocumentScript` (Pages Router) |
| `@eitaa/webapp-kit/server` | `validateEitaaInitData`, `authenticateEitaa`, `verifyEitaaHash`, `sendEitaaMessage` |

## 🔗 مستندات رسمی

برای مطالعه جزئیات بیشتر درباره رفتار هر متد و ویژگی، به مستندات رسمی ایتا مراجعه کنید:

- 📚 [مستندات کیت توسعه ایتا (JsSDK)](https://developer.eitaa.com/docs/Develop/JsSDK/)
- 🔐 [احراز هویت با hash](https://developer.eitaa.com/docs/Develop/AuthorizationViaHash)
- 🧾 [اصالت‌سنجی hash](https://developer.eitaa.com/docs/Develop/ValidateHash/)
- ✉️ [ارسال پیام به کاربر](https://developer.eitaa.com/docs/Develop/SendMassage/)
- 📦 [ارسال داده (start_param)](https://developer.eitaa.com/docs/Develop/SendData/)
- 🔘 [دکمه شیشه‌ای (FloatingButton)](https://developer.eitaa.com/docs/Develop/FloatingButton/)
- 🔗 [اشتراک‌گذاری متن](https://developer.eitaa.com/docs/Develop/ShareText/)
- ⚛️ [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) • [next/script](https://nextjs.org/docs/app/api-reference/components/script) • [preconnect](https://react.dev/reference/react-dom/preconnect)

## ⚠️ هشدار امنیتی مهم

### اعتبارسنجی initData

مقدار `initData` فقط باید در **سمت سرور (Backend)** اعتبارسنجی شود. هرگز به `initDataUnsafe` در سمت کلاینت برای احراز هویت اعتماد نکنید، زیرا این داده‌ها قابل دستکاری هستند.

<div dir="ltr" align="left">

```typescript
const userId = window.Eitaa?.WebApp.initDataUnsafe.user?.id; // ❌ اشتباه — اعتماد به داده کلاینت

// ✅ درست — اعتبارسنجی سمت سرور
import { authenticateEitaa } from '@eitaa/webapp-kit/server';
const data = await authenticateEitaa(initData, botToken, { maxAgeSeconds: 3600 });
```
</div>

### باز کردن درگاه پرداخت

درگاه پرداخت باید حتماً با `eitaaOpenLink()` و **خارج از محیط ایتا** و در پاسخ به تعامل کاربر باز شود:

<div dir="ltr" align="left">

```typescript
import { eitaaOpenLink } from '@eitaa/webapp-kit';

eitaaOpenLink('https://payment-gateway.com/pay', { try_browser: true });
```
</div>

### بارگذاری اسکریپت رسمی

فایل `eitaa-web-app.js` هرگز به‌صورت محلی ذخیره نشود و همیشه از آدرس رسمی لود شود. همچنین kit به‌صورت پیش‌فرض اسکریپت را **classic** (بدون `crossOrigin`) لود می‌کند، زیرا سرور رسمی هدر `Access-Control-Allow-Origin` ارسال نمی‌کند و حالت CORS باعث بلاک‌شدن اسکریپت می‌شود.

## 👨‍💻 نویسنده

<div dir="ltr" align="left">

- GitHub: [@AliGhorbaniHMD](https://github.com/AliGhorbaniHMD)
</div>

<div align="center">

**⭐ اگر این پکیج برای شما مفید بود، لطفاً در GitHub به من ستاره بدهید! ⭐**
</div>
</div>