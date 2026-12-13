<h1 align="center">🚀 @eitaa/webapp-kit</h1>

<p align="center" dir="rtl">
  <b>لایهٔ runtime سبک، سریع و Tree-Shakeable برای کیت توسعهٔ برنامک ایتا</b><br>
  لودر SDK، توابع خالص camelCase، هوک‌های بهینهٔ React و ابزارهای سمت سرور
</p>

<div align="center">

[![npm](https://img.shields.io/npm/v/@eitaa/webapp-kit)](https://www.npmjs.com/package/@eitaa/webapp-kit)
[![types](https://img.shields.io/npm/v/@eitaa/webapp-types?label=types)](https://www.npmjs.com/package/@eitaa/webapp-types)
[![license](https://img.shields.io/badge/license-MIT-yellow)](./LICENSE)

</div>

---

<div dir="rtl">

## 📖 دربارهٔ پکیج

این پکیج لایهٔ runtime رسمی برای **کیت توسعهٔ برنامک در پیام‌رسان ایتا** است: لودر SDK، توابع خالص، هوک‌های React، کامپوننت اسکریپت و ابزارهای سمت سرور (اعتبارسنجی، اصالت‌سنجی و ارسال پیام) — بدون نیاز به دسترسی مستقیم به <code dir="ltr">window.Eitaa</code>.

تمام امضاها با **مستندات رسمی ایتا** و **تایپ‌های واقعیِ <code dir="ltr">@eitaa/webapp-types</code>** تطبیق داده شده‌اند. ورودی‌ها و خروجی‌های عمومی **camelCase** هستند و kit خودش آن‌ها را به snake_case مورد انتظار SDK تبدیل می‌کند.

### ✨ ویژگی‌ها

- 🎯 **تایپ‌دهی کامل:** همه‌چیز با `EitaaWebApp` و `WebAppEventMap` رسمی تایپ شده و مستندات برای تک‌تک توابع و هوک‌ها نوشته شده است.
- 💎 **صفر وابستگی runtime:** تنها از توابع داخلی `react` و `react-dom` استفاده می‌کند و چیزی به باندل اضافه نمی‌کند.
- 🌳 **ساختاری Tree-Shakeable:** سه entry مستقل، خروجی فایل‌به‌فایل، `sideEffects` محدود به گارد سمت سرور.
- ⚡ **سازگار با همهٔ باندلرها:** Webpack، Turbopack، Vite، Rollup و Bun.
- ⚛️ **بدون re-render اضافه:** storeهای module-level بر پایهٔ `useSyncExternalStore`؛ هوک‌های رویداد و سنسور با `useEffectEvent` و صفر re-render.
- 🔁 **پایدار در navigation:** داده بین mount و unmount و routeهای Next.js از بین نمی‌رود؛ hydration و StrictMode امن.
- 🏷️ **نسخه‌ها مشخص است:** حداقل نسخهٔ SDK برای هر قابلیت در مرجع API آمده است.

---

## 📦 نصب

پکیج به‌عنوان **وابستگی اصلی** نصب می‌شود و تایپ‌ها را خودکار همراه خود دارد:

<div dir="rtl" align="center">

| محیط | نسخهٔ لازم |
| ---: | ---: |
| برای هوک‌ها | <code dir="ltr">React >= 19.2</code> |
| برای `EitaaScript` | <code dir="ltr">React Dom >= 19.2</code> |
| Next.js (اختیاری) | <code dir="ltr">Next >= 15.x.x</code> |
| برای `/server` | <code dir="ltr">Node >= 20.19</code> |
| Bun | هر نسخهٔ اخیر |

</div>

<br/>

<div dir="ltr">

```bash
# npm
npm add @eitaa/webapp-kit

# yarn
yarn add @eitaa/webapp-kit

# pnpm
pnpm add @eitaa/webapp-kit

# bun
bun add @eitaa/webapp-kit
```

</div>

---

## ⚙️ پیکربندی اولیه

### ۱. تنظیم <code dir="ltr">tsconfig.json</code>

گزینهٔ <code dir="ltr">moduleResolution: "bundler"</code> به <code dir="ltr">module: "ESNext"</code> (یا `"preserve"`) نیاز دارد:

<div dir="ltr">

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["DOM", "ESNext"],
    "strict": true
  }
}
```

</div>

### ۲. راه‌اندازی در Next.js (App Router)

کامپوننت `EitaaScript` را **فقط در root layout** رندر کنید. این کامپوننت با `preconnect` و `preinit` خودِ `react-dom`، اسکریپت را async و با اولویت بالا fetch می‌کند؛ پارس و hydration بلاک نمی‌شوند. چون SDK روی `<html>` متغیر CSS می‌نویسد، `suppressHydrationWarning` لازم است:

<div dir="ltr">

```tsx
// app/layout.tsx
import { EitaaScript } from '@eitaa/webapp-kit/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        {children}
        <EitaaScript />
      </body>
    </html>
  );
}
```

</div>

### ۳. راه‌اندازی در React خالص (Vite یا CRA)

سریع‌ترین حالت، تگ استاتیک در `<head>` پیش از هر اسکریپت دیگر است. لودر همان `src` را تشخیص می‌دهد و دوباره لود نمی‌کند:

<div dir="ltr">

```html
<link rel="preconnect" href="https://developer.eitaa.com" />
<script async src="https://developer.eitaa.com/eitaa-web-app.js"></script>
```

</div>

---

## 🚀 نحوهٔ استفاده

### ۱. استفادهٔ سراسری (پیشنهادی)

<div dir="ltr">

```tsx
'use client';
import { useEitaa, useEitaaTheme } from '@eitaa/webapp-kit/react';
import { eitaaShowConfirm } from '@eitaa/webapp-kit';

export function Profile() {
  const eitaa = useEitaa();
  const theme = useEitaaTheme();

  return (
    <button
      style={{ background: theme.buttonColor }}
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

فقط بخشی را که لازم دارید ایمپورت کنید تا باندلر تنها فایل‌های مورد نیاز را پردازش کند:

<div dir="ltr">

```ts
import { getEitaa, isEitaaAvailable, eitaaShowConfirm } from '@eitaa/webapp-kit';
import { useEitaa, useEitaaMainButton, EitaaScript } from '@eitaa/webapp-kit/react';
import { validateEitaaInitData } from '@eitaa/webapp-kit/server';
import type { WebAppUser, ThemeParams } from '@eitaa/webapp-kit';
```

</div>

---

## 📚 مرجع هسته — <code dir="ltr">@eitaa/webapp-kit</code>

توابع خالص و camelCase. تا پیش از لود SDK **no-op** هستند و خارج از ایتا مقدار امن برمی‌گردانند.

> ⚠️ **استثنا:** توابع <code dir="ltr">eitaaSetFullscreen</code>، <code dir="ltr">eitaaToggleSpeaker</code>، <code dir="ltr">eitaaAddToHomeScreen</code> و <code dir="ltr">eitaaOpenBiometricSettings</code> روی مرورگر معمولی یا کلاینت قدیمی ممکن است از سمت خودِ SDK خطا پرتاب کنند. آن‌ها را در <code dir="ltr">try/catch</code> یا پس از بررسی <code dir="ltr">isEitaaVersionAtLeast</code> صدا بزنید.

### 🔎 دسترسی و تشخیص

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">getEitaa()</code> | دسترسی SSR-safe به خودِ SDK؛ روی سرور یا پیش از لود، `undefined`. |
| <code dir="ltr">getEitaaClient()</code> | SDK فقط داخل کلاینت واقعی ایتا؛ در مرورگر معمولی `undefined`. |
| <code dir="ltr">isEitaaAvailable()</code> | آیا داخل کلاینت واقعی ایتا هستیم؟ |
| <code dir="ltr">isEitaaVersionAtLeast(version)</code> | آیا نسخهٔ SDK حداقل `version` است؟ بدون SDK مقدار `false`. |

### ⏳ لودر

| عضو | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">loadEitaa(options?)</code> | SDK را یک‌بار لود می‌کند و promise را بین همهٔ صداکننده‌ها مشترک می‌گذارد. |
| <code dir="ltr">withEitaa(setup)</code> | اجرای `setup` به‌محض آماده‌شدن SDK؛ خروجی یک disposer ایدمپوتنت است. |
| <code dir="ltr">LoadEitaaOptions.nonce</code> | رشتهٔ CSP nonce برای اسکریپت تزریقی. |
| <code dir="ltr">LoadEitaaOptions.timeoutMs</code> | **منسوخ و نادیده گرفته می‌شود.** لودر دیگر مهلت مرگبار ندارد. |

قواعد لودر:

- اگر اسکریپتی با همان `SDK_URL` از قبل باشد (مثلاً کارِ `EitaaScript`) دوباره استفاده می‌شود؛ وگرنه اسکریپت `async` تزریق می‌شود.
- صفت `crossOrigin` هرگز ست نمی‌شود، چون سرور رسمی هدر CORS نمی‌دهد.
- **بدون مهلت:** کارهای منتظر هرگز دور ریخته نمی‌شوند؛ اسکریپت هر زمان برسد، صف اجرا می‌شود.
- تنها شکست قطعی اسکریپت reject می‌شود؛ آن تلاش فراموش می‌شود تا صدای بعدی retry کند. تابع `withEitaa` خودش با backoff از ۱ تا ۳۰ ثانیه تلاش مجدد می‌کند.
- hash لانچ در زمان evaluate ماژول نگه داشته می‌شود؛ اگر router پیش از اجرای SDK پاکش کند، با `replaceState` برگردانده و پس از خوانده‌شدن دوباره تمیز می‌شود.

### 🗂️ رویدادها

تابع <code dir="ltr">onEitaaEvent(type, handler)</code> به یک رویداد SDK گوش می‌دهد و در صورت نیاز منتظر لود می‌ماند. کلیدهای payload در handler شما **camelCase** هستند. خروجی unsubscribe است و صدا زدنش پیش از لود SDK هم بی‌خطر است.

> ⚠️ اگر handler وسط اجرای رویداد خودش را unsubscribe کند، به‌دلیل رفتار پیمایش آرایه در SDK ممکن است listener بعدی آن رویداد را از دست بدهد. unsubscribe را به تأخیر بیندازید، مثلاً داخل <code dir="ltr">queueMicrotask</code>.

جدول کامل رویدادها:

| رویداد | payload | توضیح کوتاه |
| ---: | ---: | ---: |
| `themeChanged` | — | تم تغییر کرد؛ `themeParams` و `colorScheme` را بخوانید. |
| `viewportChanged` | <code dir="ltr">{ isStateStable }</code> | تغییر اندازه؛ `isStateStable` یعنی پایان تغییر. |
| `activated` | — | برنامک فعال یا فوکوس شد. |
| `deactivated` | — | برنامک غیرفعال یا مینیمایز شد. |
| `safeAreaChanged` | — | safe area دستگاه تغییر کرد. |
| `contentSafeAreaChanged` | — | safe area محتوای ایتا تغییر کرد. |
| `mainButtonClicked` | — | دکمهٔ اصلی فشرده شد. |
| `secondaryButtonClicked` | — | دکمهٔ ثانویه فشرده شد (فقط سورس SDK). |
| `backButtonClicked` | — | دکمهٔ بازگشت فشرده شد. |
| `settingsButtonClicked` | — | آیتم تنظیمات فشرده شد. |
| `popupClosed` | <code dir="ltr">{ buttonId }</code> | پاپ‌آپ بسته شد؛ `null` یعنی دکمه‌ای فشرده نشد. |
| `qrTextReceived` | <code dir="ltr">{ data }</code> | متن QR خوانده شد. |
| `scanQrPopupClosed` | — | اسکنر QR توسط کاربر بسته شد. |
| `writeAccessRequested` | <code dir="ltr">{ status }</code> | درخواست دسترسی ارسال تمام شد. |
| `contactRequested` | `RequestedContact` | درخواست شماره تمام شد. |
| `fullscreenChanged` | — | ورود یا خروج از تمام‌صفحه. |
| `fullscreenFailed` | <code dir="ltr">{ error }</code> | شکست درخواست تمام‌صفحه. |
| `homeScreenAdded` | — | به صفحهٔ اصلی اضافه شد. |
| `homeScreenChecked` | <code dir="ltr">{ status }</code> | وضعیت صفحهٔ اصلی بررسی شد. |
| `speakerChanged` | — | خروجی صدا جابه‌جا شد (فقط سورس SDK). |
| `speakerFailed` | <code dir="ltr">{ error }</code> | شکست تغییر بلندگو (فقط سورس SDK). |
| `fileDownloadRequested` | <code dir="ltr">{ status }</code> | درخواست دانلود تمام شد (فقط سورس SDK). |
| `biometricManagerUpdated` | — | وضعیت بیومتریک به‌روز شد (فقط سورس SDK). |
| `biometricAuthRequested` | <code dir="ltr">{ isAuthenticated, biometricToken? }</code> | احراز بیومتریک تمام شد (فقط سورس SDK). |
| `biometricTokenUpdated` | <code dir="ltr">{ isUpdated }</code> | توکن بیومتریک ذخیره یا حذف شد (فقط سورس SDK). |
| `accelerometerStarted` | — | شتاب‌سنج شروع شد (فقط سورس SDK). |
| `accelerometerStopped` | — | شتاب‌سنج متوقف شد (فقط سورس SDK). |
| `accelerometerChanged` | — | دادهٔ شتاب‌سنج تغییر کرد (فقط سورس SDK). |
| `accelerometerFailed` | <code dir="ltr">{ error }</code> | خطای شتاب‌سنج (فقط سورس SDK). |
| `deviceOrientationStarted` | — | جهت‌یاب شروع شد (فقط سورس SDK). |
| `deviceOrientationStopped` | — | جهت‌یاب متوقف شد (فقط سورس SDK). |
| `deviceOrientationChanged` | — | دادهٔ جهت‌یاب تغییر کرد (فقط سورس SDK). |
| `deviceOrientationFailed` | <code dir="ltr">{ error }</code> | خطای جهت‌یاب (فقط سورس SDK). |
| `gyroscopeStarted` | — | ژیروسکوپ شروع شد (فقط سورس SDK). |
| `gyroscopeStopped` | — | ژیروسکوپ متوقف شد (فقط سورس SDK). |
| `gyroscopeChanged` | — | دادهٔ ژیروسکوپ تغییر کرد (فقط سورس SDK). |
| `gyroscopeFailed` | <code dir="ltr">{ error }</code> | خطای ژیروسکوپ (فقط سورس SDK). |

### 🪟 پنجره و چرخهٔ حیات

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaReady()</code> | placeholder لودینگ ایتا را مخفی می‌کند؛ وقتی اولین UI معنادار آماده است صدایش بزنید. |
| <code dir="ltr">eitaaExpand()</code> | برنامک را به حداکثر ارتفاع گسترش می‌دهد. |
| <code dir="ltr">eitaaClose(options?)</code> | برنامک را می‌بندد؛ `returnBack` به activity قبلی برمی‌گردد (فقط سورس SDK). |
| <code dir="ltr">eitaaSetHeaderColor(color)</code> | رنگ هدر: `#RRGGBB` یا `bg_color` یا `secondary_bg_color`. |
| <code dir="ltr">eitaaSetBackgroundColor(color)</code> | رنگ پس‌زمینه با همان مقادیر پذیرفته‌شده. |
| <code dir="ltr">eitaaSetBottomBarColor(color)</code> | رنگ نوار پایین با همان مقادیر پذیرفته‌شده. |
| <code dir="ltr">eitaaSetClosingConfirmation(isEnabled)</code> | پرامپت «مطمئنید می‌خواهید ببندید؟» را روشن یا خاموش می‌کند. |
| <code dir="ltr">eitaaSetVerticalSwipes(isEnabled)</code> | بستن و مینیمایز با سوایپ عمودی؛ SDK خودش ابتدا خاموشش می‌کند. |
| <code dir="ltr">eitaaSetWindowSecure(isEnabled)</code> | جلوگیری از اسکرین‌شات و ضبط صفحه. |
| <code dir="ltr">eitaaSetOrientationLock(isLocked)</code> | قفل چرخش صفحه. |
| <code dir="ltr">eitaaSetFullscreen(isFullscreen)</code> | ورود یا خروج از تمام‌صفحه — **SDK ≥ 1.3**؛ نتیجه با رویداد می‌رسد. |
| <code dir="ltr">eitaaToggleSpeaker()</code> | جابه‌جایی صدا بین بلندگو و earpiece — **SDK ≥ 1.6**. |
| <code dir="ltr">eitaaAddToHomeScreen()</code> | درخواست افزودن میان‌بر به صفحهٔ اصلی — **SDK ≥ 1.3**. |

### 🔘 دکمه‌ها

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaSetButton(name, params)</code> | پارامترهای camelCase را روی `MainButton` یا `SecondaryButton` اعمال می‌کند؛ فیلدهای `undefined` دست‌نخورده می‌مانند. |
| <code dir="ltr">eitaaSetButtonLoading(name, isLoading)</code> | اسپینر لودینگ را نشان یا پنهان می‌کند. |

فیلدهای `BottomButtonParams`:

| فیلد | توضیح کوتاه |
| ---: | ---: |
| `text` | ۱ تا ۶۴ کاراکتر؛ برای نمایش باید غیرخالی باشد. |
| `color` و `textColor` | `#RRGGBB`؛ مقدار `false` یا `null` رنگ را به پیش‌فرض تم برمی‌گرداند. |
| `isActive` | قابل کلیک بودن. |
| `isVisible` | نمایش دکمه. |
| `position` | یکی از `left`، `right`، `top` یا `bottom` — فقط دکمهٔ ثانویه. |
| `hasShineEffect` | افکت درخشش — فقط دکمهٔ ثانویه. |

> ⚠️ **رفتار SDK:** متد <code dir="ltr">hideProgress()</code> دکمه را دوباره فعال می‌کند و متدهای `setColor` یا `setTextColor` وجود ندارند. اگر مستقیم با این توابع کار می‌کنید، ترتیب امن این است: اول progress، بعد `setParams` با <code dir="ltr">is_active: isActive && !isLoading</code> و ارسال صریح <code dir="ltr">color: false</code> و <code dir="ltr">has_shine_effect: false</code> برای ریست. هوک‌های دکمه این ترتیب را خودکار رعایت می‌کنند.

### 💬 پاپ‌آپ‌ها

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaShowAlert(message, options?)</code> | هشدار ساده؛ پس از بسته‌شدن resolve می‌شود. خارج از ایتا فوراً resolve. |
| <code dir="ltr">eitaaShowConfirm(message, options?)</code> | تأیید ساده؛ `true` یا `false`. خارج از ایتا `false`. |
| <code dir="ltr">eitaaShowPopup(params, options?)</code> | پاپ‌آپ چنددکمه‌ای؛ `id` دکمهٔ فشرده‌شده یا `undefined`. |
| <code dir="ltr">eitaaShowScanQrPopup(params, onScan)</code> | اسکنر QR؛ callback-based چون یک جلسه چند اسکن می‌دهد. خارج از ایتا no-op امن. |
| <code dir="ltr">eitaaCloseScanQrPopup()</code> | اسکنر QR را می‌بندد؛ خارج از ایتا no-op امن. |

گزینهٔ <code dir="ltr">{ timeoutMs?: number }</code>:

- پیش‌فرض `0` یعنی بی‌نهایت منتظر می‌ماند، چون UI بومی منطقاً منتظر کاربر است.
- با مقدار مثبت، اگر callback هرگز صدا نشود (bridge گیرکرده) promise به‌جای hang شدن reject می‌شود.
- همه callback های تکراری نادیده گرفته می‌شود و خطای همزمان SDK به reject تبدیل می‌شود.

قواعد `PopupParams`: عنوان حداکثر ۶۴ کاراکتر، `message` الزامی و ۱ تا ۲۵۶ کاراکتر، و `buttons` یک تا سه دکمه با `type` یکی از `default`، `ok`، `close`، `cancel` یا `destructive`. فیلد `text` فقط برای `default` و `destructive` الزامی است. مقادیر نامعتبر باعث throw شدن خودِ SDK می‌شوند.

### 📳 بازخورد لمسی

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaHapticImpact(style?)</code> | بازخورد ضربه: `light`، `medium` (پیش‌فرض)، `heavy`، `rigid` یا `soft`. |
| <code dir="ltr">eitaaHapticNotification(type)</code> | بازخورد اعلان: `success`، `error` یا `warning`. |
| <code dir="ltr">eitaaHapticSelection()</code> | بازخورد تغییر انتخاب؛ فقط هنگام تغییر، نه هنگام تأیید. |

### 🔗 لینک، دانلود و اشتراک‌گذاری

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaOpenLink(url, options?)</code> | لینک خارجی را باز می‌کند؛ `tryInstantView` و `tryBrowser` (نیازمند SDK ≥ 1.3). |
| <code dir="ltr">eitaaOpenEitaaLink(url, options?)</code> | لینک `eitaa.com` را داخل ایتا باز می‌کند؛ `forceRequest` فقط در سورس SDK. |
| <code dir="ltr">eitaaDownloadFile(params)</code> | دانلود فایل با `url` و `fileName` — **SDK ≥ 1.4**؛ خارج از ایتا `false`. |
| <code dir="ltr">buildEitaaShareUrl(url, text?)</code> | لینک اشتراک را می‌سازد؛ خالص و SSR-safe. |
| <code dir="ltr">eitaaShare(url, text?)</code> | دیالوگ اشتراک را باز می‌کند؛ برای اشتراک متن تنها، خودِ متن را جای `url` بدهید. |
| <code dir="ltr">buildEitaaAppLink(options)</code> | دیپ‌لینک برنامک با `username`، `shortName`، `startParam` و `buttonText`؛ خالص و SSR-safe. |
| <code dir="ltr">getEitaaStartParam()</code> | پارامتر ورودی؛ اول از init data و در نبودش از <code dir="ltr">?tgWebAppStartParam=</code>. |

> 💳 **درگاه پرداخت الزاماً** با <code dir="ltr">eitaaOpenLink(url, { tryBrowser: true })</code> و در پاسخ به تعامل کاربر باز شود.

### 🔐 دسترسی‌ها

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaRequestWriteAccess()</code> | اجازهٔ ارسال پیام از برنامک به کاربر؛ خارج از ایتا `false`. |
| <code dir="ltr">eitaaRequestContact()</code> | درخواست شمارهٔ تلفن؛ خروجی شامل `isShared` و `contact`. |
| <code dir="ltr">eitaaCheckHomeScreenStatus()</code> | وضعیت میان‌بر: `unsupported`، `unknown`، `added` یا `missed` — **SDK ≥ 1.3**. |
| <code dir="ltr">eitaaInvokeCustomMethod(method, params?)</code> | متد سفارشی سمت سرور (فقط سورس SDK)؛ با رشتهٔ خطای SDK reject می‌شود. |

> 🔐 مقدار <code dir="ltr">contact.response</code> امضاشده است و باید مثل `initData` در سرور اعتبارسنجی شود. به `responseUnsafe` هرگز اعتماد نکنید و شماره را تنها عامل ورود قرار ندهید.

### 🧭 سنسورها — SDK ≥ 1.3

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">watchEitaaAccelerometer(onChange, options?)</code> | شتاب‌سنج بر حسب m/s²؛ خروجی تابع stop. |
| <code dir="ltr">watchEitaaGyroscope(onChange, options?)</code> | ژیروسکوپ بر حسب rad/s؛ خروجی تابع stop. |
| <code dir="ltr">watchEitaaDeviceOrientation(onChange, options?)</code> | جهت دستگاه بر حسب رادیان؛ `needAbsolute` برای جهت مطلق. |

قواعد مشترک: `refreshRate` بین ۲۰ تا ۱۰۰۰ میلی‌ثانیه با پیش‌فرض ۱۰۰۰. سنسور مشترک است، پس گزینه‌های اولین watcher تا توقف آخرین watcher اعمال می‌شود. مقادیر `null` تا اولین خواندن فیلتر می‌شوند.

> ⚠️ رویدادهای شکست سنسور در watcherها مصرف نمی‌شوند. برای دیدن خطا، خودتان با <code dir="ltr">onEitaaEvent('accelerometerFailed', …)</code> گوش بدهید.

### 🫆 بیومتریک — اندروید، SDK ≥ 1.6

ابتدا <code dir="ltr">eitaaInitBiometric()</code> را صدا بزنید؛ سایر توابع به manager مقداردهی‌شده نیاز دارند.

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">eitaaInitBiometric()</code> | مقداردهی اولیه و بازگرداندن `BiometricState`؛ در نبود پشتیبانی `undefined`. |
| <code dir="ltr">eitaaRequestBiometricAccess(reason?)</code> | درخواست دسترسی؛ `reason` حداکثر ۱۲۸ کاراکتر. |
| <code dir="ltr">eitaaAuthenticateBiometric(reason?)</code> | احراز با اثر انگشت یا چهره؛ خروجی `isAuthenticated` و `token`. |
| <code dir="ltr">eitaaUpdateBiometricToken(token)</code> | ذخیرهٔ توکن در secure storage تا ۱۰۲۴ کاراکتر؛ رشتهٔ خالی حذفش می‌کند. |
| <code dir="ltr">eitaaOpenBiometricSettings()</code> | باز کردن تنظیمات دسترسی؛ **فقط در پاسخ مستقیم به تعامل کاربر** و پس از init. |

فیلدهای `BiometricState` عبارت‌اند از `isInited`، `isBiometricAvailable`، `biometricType`، `isAccessRequested`، `isAccessGranted`، `isBiometricTokenSaved` و `deviceId`.

### 📌 ثابت‌ها

مقدار `SDK_URL` برابر <code dir="ltr">https://developer.eitaa.com/eitaa-web-app.js</code> است. همیشه از همین آدرس لود کنید؛ هرگز self-host یا باندل نکنید.

---

## ⚛️ مرجع هوک‌ها — <code dir="ltr">@eitaa/webapp-kit/react</code>

همهٔ هوک‌ها `'use client'` هستند، بر پایهٔ `useSyncExternalStore` با کش module-level کار می‌کنند، داده را بین mount و unmount و routeهای Next نگه می‌دارند و در SSR و hydration امن‌اند. هوک‌های رویداد و سنسور **صفر re-render** دارند.

### کامپوننت و وضعیت پایه

| عضو | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">EitaaScript({ nonce? })</code> | چیزی رندر نمی‌کند؛ اسکریپت را زود و بدون بلاک کردن پارس لود می‌کند. یک‌بار در root layout. |
| <code dir="ltr">useEitaa()</code> | خودِ نمونهٔ SDK؛ تا پیش از لود `undefined` و پس از لود یک‌بار به‌روز می‌شود. |
| <code dir="ltr">useEitaaAvailable()</code> | آیا داخل کلاینت واقعی ایتا هستیم؟ تا مشخص‌شدن `false`. |
| <code dir="ltr">useEitaaActive()</code> | آیا برنامک فوکوس دارد؟ برای توقف کارها هنگام مینیمایز؛ پیش‌فرض `true`. |
| <code dir="ltr">useEitaaFullscreen()</code> | آیا برنامک تمام‌صفحه است؟ با `fullscreenChanged` به‌روز می‌شود؛ پیش‌فرض `false`. |
| <code dir="ltr">useEitaaReady({ expand? })</code> | به‌محض mount و لود SDK، دستور `ready()` و به‌صورت پیش‌فرض `expand()` را اجرا می‌کند. |

### ظاهر و چیدمان

| هوک | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">useEitaaColorScheme()</code> | مقدار `light` یا `dark`؛ تا پیش از لود `light`. |
| <code dir="ltr">useEitaaTheme()</code> | رنگ‌های تم با کلید camelCase؛ تا رنگی واقعاً عوض نشود re-render نمی‌کند. |
| <code dir="ltr">useEitaaViewport()</code> | شامل `height`، `stableHeight` و `isExpanded`؛ هنگام drag پیوسته تغییر می‌کند. |
| <code dir="ltr">useEitaaSafeArea()</code> | insetهای safe area دستگاه مانند notch؛ پیش‌فرض همه صفر. |
| <code dir="ltr">useEitaaContentSafeArea()</code> | insetهای ناشی از UI خودِ ایتا؛ با `contentSafeAreaChanged` به‌روز می‌شود. |

> ⚡ **برای چیدمان از `useEitaaViewport` استفاده نکنید.** متغیرهای CSS خودِ SDK یعنی <code dir="ltr">--tg-viewport-height</code> و <code dir="ltr">--tg-viewport-stable-height</code> صفر re-render دارند. هوک را برای منطق جاوااسکریپتی نگه دارید.

### دادهٔ ورودی

| هوک | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">useEitaaInitData()</code> | شامل `initData`، `initDataUnsafe` و `user`؛ یک‌بار در هر session خوانده می‌شود. |
| <code dir="ltr">useEitaaStartParam()</code> | پارامتر دیپ‌لینک؛ در وب خالص هم query را می‌بیند و پس از لود SDK ارتقا می‌یابد. |

> 🔐 رشتهٔ خام `initData` را به سرور بفرستید و با `validateEitaaInitData` اعتبارسنجی کنید. `initDataUnsafe` فقط برای نمایش است.

### رویداد و اکشن

| هوک | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">useEitaaEvent(type, handler)</code> | برای طول عمر کامپوننت گوش می‌دهد، بدون re-render؛ تغییر handler هرگز resubscribe نمی‌کند. |
| <code dir="ltr">useEitaaAction(action)</code> | اکشن async را اجرا می‌کند و جفت `run` و `isPending` می‌دهد؛ اجراهای هم‌زمان شمرده می‌شوند. |

> ⚡ تابع `useEitaaAction` عمداً از `useState` استفاده می‌کند، نه `useTransition`. React همهٔ transitionهای در حال اجرا را با هم batch می‌کند، پس یک پاپ‌آپ طولانی می‌توانست transitionهای نامرتبط و navigation را نگه دارد. با state معمولی، بقیهٔ UI روان می‌ماند. آپدیت‌های سنگین state را خودتان در `startTransition` بگذارید.

### دکمه‌ها

| هوک | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">useEitaaMainButton(options)</code> | دکمهٔ اصلی را تا وقتی mount است به‌صورت declarative کنترل می‌کند. |
| <code dir="ltr">useEitaaSecondaryButton(options)</code> | همان رفتار برای دکمهٔ ثانویه؛ `position` و `hasShineEffect` فقط اینجا معنا دارند. |
| <code dir="ltr">useEitaaBackButton(onClick?, isVisible?)</code> | دکمهٔ بازگشت هدر را نشان می‌دهد؛ پیش‌فرض `isVisible` برابر `true`. |
| <code dir="ltr">useEitaaSettingsButton(onClick?, isVisible?)</code> | آیتم تنظیمات را در منوی سه‌نقطه نشان می‌دهد. |

قواعد `BottomButtonOptions`:

- **فیلد `text` الزامی است.** SDK راهی برای ریست متن ندارد، پس هر owner باید صریحاً متن خودش را بدهد؛ همین جلوی نشت متن بین صفحه‌ها را می‌گیرد.
- مقادیر `isActive` و `isVisible` پیش‌فرض `true` و `isLoading` پیش‌فرض `false` هستند.
- ترتیب اعمال امن است: اول progress و بعد یک `setParams` کامل. دکمهٔ غیرفعال هرگز با پایان لودینگ فعال نمی‌شود و `isLoading` همیشه بر `isActive` اولویت دارد.
- هنگام unmount، رنگ، افکت درخشش، موقعیت و نمایش ریست و دکمه hide می‌شود تا چیزی به صفحهٔ بعد نشت نکند.
- کلیک روی دکمهٔ غیرفعال یا در حال لود، handler شما را اجرا نمی‌کند.
- **در هر صفحه یک owner داشته باشید.**

قواعد دکمه‌های هدر: handlerها در یک **پشتهٔ LIFO** ثبت می‌شوند، پس با یک کلیک فقط آخرین owner فعال اجرا می‌شود و با unmount آن، owner قبلی برمی‌گردد. نمایش دکمه **مرجع‌شماری** می‌شود، بنابراین رفتن یک کامپوننت دکمه را برای بقیه خاموش نمی‌کند.

> ⚠️ هوک `useEitaaBackButton` را در صفحهٔ اصلی استفاده نکنید تا ناوبری بازگشت دستگاه درست بماند.

### سنسورها — SDK ≥ 1.3

| هوک | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">useEitaaAccelerometer(onChange, options?)</code> | خواندن‌ها را به callback می‌دهد؛ خود هوک هرگز re-render نمی‌کند. |
| <code dir="ltr">useEitaaGyroscope(onChange, options?)</code> | همان رفتار برای ژیروسکوپ. |
| <code dir="ltr">useEitaaDeviceOrientation(onChange, options?)</code> | همان رفتار برای جهت دستگاه؛ `needAbsolute` را هم می‌پذیرد. |

گزینهٔ `MotionSensorOptions` شامل `refreshRate` و `isEnabled` است. تغییر callback باعث resubscribe نمی‌شود.

---

## 🖥️ مرجع سرور — <code dir="ltr">@eitaa/webapp-kit/server</code>

فقط سمت سرور؛ توکن شما در این فراخوانی‌ها حمل می‌شود. روی Web Crypto کار می‌کند و هیچ <code dir="ltr">node:</code> import ندارد.

> 🔒 این entry در `exports` شرط `browser` دارد؛ اگر در باندل کلاینت import شود، به یک ماژول خطادار resolve می‌شود و به‌جای نشت توکن، فوراً خطا می‌گیرید.

| تابع | توضیح کوتاه |
| ---: | ---: |
| <code dir="ltr">validateEitaaInitData(initData, token, options?)</code> | امضا و تازگی را بررسی می‌کند و خروجی camelCase می‌دهد؛ برای هر چیز نامعتبر `null`. |
| <code dir="ltr">verifyEitaaHash({ token, hash, ip, timeoutMs? })</code> | بررسی آنلاین اختیاری و یک‌بارمصرف؛ rate-limited. خروجی `boolean`. |
| <code dir="ltr">sendEitaaMessage({ token, chatId, text, timeoutMs? })</code> | ارسال پیام به کاربری که دسترسی ارسال داده است. خروجی `boolean`. |
| <code dir="ltr">sendEitaayarMessage(params)</code> | پیام متنی به کانال یا گروه از طریق API پنل Eitaayar. خروجی `boolean`. |
| <code dir="ltr">sendEitaayarFile(params)</code> | فایل به کانال یا گروه با `multipart/form-data`. خروجی `boolean`. |
| <code dir="ltr">preconnectEitaayar(options?)</code> | گرم کردن اتصال به `eitaayar.ir` برای کاهش هزینهٔ اولین درخواست. خروجی `boolean`. |

### اعتبارسنجی init data

<div dir="ltr">

```ts
interface ValidateInitDataOptions {
  maxAgeSeconds?: number; // پیش‌فرض 3600؛ Infinity برای غیرفعال کردن
  useBun?: boolean;       // پیش‌فرض false؛ مسیر native با Bun.CryptoHasher
}
```

</div>

الگوریتم: نخست <code dir="ltr">HMAC_SHA256(key = "WebAppData", msg = token)</code> برای ساخت secret، سپس <code dir="ltr">HMAC_SHA256(secret, checkString)</code> که `checkString` از جفت‌های کلید و مقدار مرتب‌شده با newline و بدون `hash` ساخته می‌شود. مقایسه **constant-time** است. تازگی `auth_date` با ۶۰ ثانیه clock-skew سنجیده می‌شود.

- گزینهٔ <code dir="ltr">useBun: true</code> مسیر همگام و سریع‌تر را فعال می‌کند؛ روی Node و edge نادیده گرفته می‌شود و هرگز throw نمی‌کند.
- **مقدار نامعتبر `maxAgeSeconds`** مانند `NaN`، منفی یا غیرعدد، به‌جای خاموش کردن بی‌صدای بررسی انقضا، `TypeError` پرتاب می‌کند. این جلوی خطای رایج env خالی را می‌گیرد.
- احراز هویت با مجوز فرق دارد؛ دسترسی `user.id` را جداگانه بررسی کنید.

### ارسال پیام

تابع `sendEitaaMessage` از توکن بات و مقصد کاربر اپ استفاده می‌کند. توابع `sendEitaayarMessage` و `sendEitaayarFile` از **توکن پنل** و مقصد کانال یا گروه استفاده می‌کنند.

| گزینهٔ مشترک | توضیح کوتاه |
| ---: | ---: |
| `title` | عنوان فقط برای پنل، جهت جست‌وجو و لیست پیام. |
| `disableNotification` | ارسال بی‌صدا. |
| `replyToMessageId` | پاسخ به پیام مشخص. |
| `date` | زمان‌بندی ارسال بر حسب Unix seconds در UTC. |
| `pin` | پین کردن پس از ارسال. |
| `viewCountForDelete` | حذف خودکار پس از این تعداد بازدید؛ در wire همان camelCase می‌ماند. |

تابع `sendEitaayarFile` علاوه بر این‌ها `file` از نوع `Blob`، `fileName`، `caption` و `timeoutMs` با پیش‌فرض ۳۰۰۰۰ دارد. فایل آخر append می‌شود و boundary را خود fetch ست می‌کند. برای رندر درست، GIF را با پسوند `gif` و استیکر را با پسوند `webp` نام‌گذاری کنید.

> ⚠️ توابع ارسال و `verifyEitaaHash` فقط `boolean` برمی‌گردانند؛ خطای API یعنی `false` و خطای شبکه یا timeout باعث reject می‌شود. علت دقیق خطا و پاسخ سرور در دسترس نیست، پس برای retry هوشمند، لاگ سمت سرور خودتان را اضافه کنید.

### گرم کردن اتصال

گزینهٔ `ttlMs` با پیش‌فرض ۳۰۰۰۰ فاصلهٔ مجاز بین warm-upهای موفق و `timeoutMs` با پیش‌فرض ۵۰۰۰ مهلت درخواست در Node و edge است. در Bun از <code dir="ltr">fetch.preconnect</code> واقعی استفاده می‌شود؛ در Node و edge یک درخواست `HEAD` کوچک از همان global fetch تا سوکت در keep-alive pool بماند. هرگز reject نمی‌شود، صداکننده‌های هم‌زمان dedupe می‌شوند و warm-up موفق throttle می‌شود.

> 💡 در startup صدا بزنید، مثلاً در <code dir="ltr">instrumentation.ts</code> یا module scope یک route handler. بلافاصله قبل از request سودی ندارد؛ برد از head start است. روی Node ممکن است اثر محدودی داشته باشد، چون اتصال بیکار زود بسته می‌شود.

---

## 📝 نمونه‌کدهای کاربردی

### مثال ۱: راه‌اندازی اولیهٔ برنامک

<div dir="ltr">

```tsx
'use client';
import { useEitaaReady } from '@eitaa/webapp-kit/react';

export function Bootstrap() {
  useEitaaReady(); // ready() و expand() به‌محض mount و لود SDK
  return null;
}
```

</div>

### مثال ۲: دکمهٔ ارسال با وضعیت لودینگ

<div dir="ltr">

```tsx
'use client';
import { useEitaaMainButton, useEitaaBackButton, useEitaaAction } from '@eitaa/webapp-kit/react';
import { eitaaShowAlert } from '@eitaa/webapp-kit';

export function SubmitButton() {
  const [submit, isPending] = useEitaaAction(async () => {
    await eitaaShowAlert('داده‌ها با موفقیت ارسال شدند!');
  });

  // text الزامی است؛ هنگام لودینگ دکمه قابل کلیک نمی‌ماند
  useEitaaMainButton({
    text: 'ارسال اطلاعات',
    isActive: true,
    isLoading: isPending,
    onClick: submit,
  });

  useEitaaBackButton(() => history.back());
  return null;
}
```

</div>

### مثال ۳: گوش دادن به رویدادها

<div dir="ltr">

```tsx
'use client';
import { useEitaaEvent, useEitaaColorScheme } from '@eitaa/webapp-kit/react';

export function Watchers() {
  const colorScheme = useEitaaColorScheme();

  useEitaaEvent('themeChanged', () => console.log('تم تغییر کرد'));
  useEitaaEvent('mainButtonClicked', () => console.log('دکمهٔ اصلی فشرده شد'));

  return <div data-scheme={colorScheme} />;
}
```

</div>

### مثال ۴: پاپ‌آپ با مهلت اختیاری

<div dir="ltr">

```ts
import { eitaaShowPopup, eitaaShowAlert, eitaaShowConfirm } from '@eitaa/webapp-kit';

const buttonId = await eitaaShowPopup(
  {
    title: 'تأیید عملیات',
    message: 'آیا از انجام این عملیات مطمئن هستید؟',
    buttons: [
      { id: 'confirm', type: 'default', text: 'تأیید' },
      { id: 'cancel', type: 'cancel' },
    ],
  },
  { timeoutMs: 60_000 }, // در صورت گیر کردن bridge، به‌جای hang شدن reject می‌شود
);

if (buttonId === 'confirm') console.log('کاربر تأیید کرد');

await eitaaShowAlert('عملیات با موفقیت انجام شد!');
const confirmed = await eitaaShowConfirm('ادامه می‌دهید؟');
```

</div>

### مثال ۵: لینک و اشتراک‌گذاری

<div dir="ltr">

```ts
import { eitaaOpenLink, eitaaOpenEitaaLink, eitaaShare } from '@eitaa/webapp-kit';

// درگاه پرداخت: خارج از ایتا و در پاسخ به کلیک کاربر
eitaaOpenLink('https://example.com/payment', { tryBrowser: true });

eitaaOpenEitaaLink('https://eitaa.com/channel_name');
eitaaShare('سلام! این یک پیام از برنامک من است.');
eitaaShare('https://example.com/product/123', 'این محصول را ببینید:');
```

</div>

### مثال ۶: احراز هویت سمت سرور

<div dir="ltr">

```ts
// app/api/eitaa/auth/route.ts
import { validateEitaaInitData, sendEitaaMessage } from '@eitaa/webapp-kit/server';

export async function POST(request: Request) {
  const { initData } = (await request.json()) as { initData: string };
  const token = process.env.EITAA_BOT_TOKEN ?? '';

  const data = await validateEitaaInitData(initData, token, { maxAgeSeconds: 3600 });
  if (!data?.user) {
    return Response.json({ error: 'invalid initData' }, { status: 401 });
  }

  await sendEitaaMessage({ token, chatId: data.user.id, text: 'خوش آمدید! 🎉' });
  return Response.json({ user: data.user });
}
```

</div>

### مثال ۷: بازخورد لمسی و سنسور

<div dir="ltr">

```tsx
'use client';
import { useEffect } from 'react';
import { useEitaaAccelerometer } from '@eitaa/webapp-kit/react';
import { eitaaHapticImpact, onEitaaEvent } from '@eitaa/webapp-kit';

export function Motion() {
  useEitaaAccelerometer(() => eitaaHapticImpact('light'), { refreshRate: 100 });

  // خطاهای سنسور را خودتان گوش بدهید
  useEffect(() => onEitaaEvent('accelerometerFailed', ({ error }) => console.warn(error)), []);

  return null;
}
```

</div>

### مثال ۸: احراز هویت بیومتریک

<div dir="ltr">

```ts
import {
  eitaaInitBiometric,
  eitaaRequestBiometricAccess,
  eitaaAuthenticateBiometric,
  eitaaUpdateBiometricToken,
  isEitaaVersionAtLeast,
} from '@eitaa/webapp-kit';

if (isEitaaVersionAtLeast('1.6')) {
  const state = await eitaaInitBiometric();
  if (state?.isBiometricAvailable) {
    if (!state.isAccessGranted) await eitaaRequestBiometricAccess('ورود سریع');
    const { isAuthenticated, token } = await eitaaAuthenticateBiometric('ورود با اثر انگشت');
    if (isAuthenticated && token) await eitaaUpdateBiometricToken(token);
  }
}
```

</div>

---

## 🧩 محدودیت‌های شناخته‌شده

این موارد در نسخهٔ فعلی باز هستند و بهتر است در طراحی اپ لحاظ شوند:

- **رویدادها:** اگر handler وسط اجرا خودش را off کند، ممکن است listener بعدی آن رویداد را از دست بدهد.
- **توابع بومی خاص:** چند تابع پنجره و بیومتریک روی کلاینت ناسازگار از سمت SDK خطا می‌دهند؛ آن‌ها را محافظت کنید.
- **سنسورها:** رویدادهای شکست به‌صورت خودکار گزارش نمی‌شوند و باید دستی گوش داده شوند.
- **ارسال پیام:** خروجی فقط `boolean` است، پس علت خطا و پاسخ سرور در دسترس نیست.
- **گرم کردن اتصال:** روی Node ممکن است اثر محدودی داشته باشد.
- **تست:** اسکریپت تست فعلاً فقط بررسی تایپ است و تست رفتاری خودکار در ریپازیتوری وجود ندارد.

---

## 🤖 استفاده با AI Agent

اگر با agentهایی مثل Claude Code یا Cursor کار می‌کنید، به agent بسپارید به‌جای تکیه بر دانش قبلی، مستندات همین پکیج را بخواند. در <code dir="ltr">CLAUDE.md</code>، <code dir="ltr">AGENTS.md</code> یا <code dir="ltr">.cursorrules</code> پروژه این بخش را اضافه کنید:

<div dir="ltr">

```md
## Eitaa WebApp
Before writing any Eitaa WebApp code, READ the @eitaa/webapp-kit README
and the official docs: https://developer.eitaa.com/docs/Develop/JsSDK/
Do NOT rely on prior or Telegram knowledge; the Eitaa API differs.
The kit API is camelCase (tryBrowser, buttonColor). There is NO setColor/setTextColor.
Bottom button hooks REQUIRE `text`. hideProgress() re-enables the button in the SDK.
Use @eitaa/webapp-kit/react hooks and @eitaa/webapp-kit/server for validation.
```

</div>

دلیل این تأکید: API ایتا با تلگرام تفاوت دارد و مدل‌ها اغلب چیزهایی پیشنهاد می‌دهند که در ایتا وجود ندارد؛ مانند `setColor` یا `readTextFromClipboard`.

---

## ⚠️ هشدارهای امنیتی

- 🔐 **اعتبارسنجی `initData` فقط در سرور:** رشتهٔ خام را به سرور بفرستید و همان‌جا بررسی کنید. هرگز به `initDataUnsafe` در کلاینت برای احراز هویت اعتماد نکنید.
- 🚫 **مقادیر ناامن فقط برای نمایش‌اند:** `initDataUnsafe` و `responseUnsafe` مبنای تصمیم امنیتی نیستند.
- 👤 **ورود فقط با init data:** شمارهٔ تلفن یا contact data جایگزین لاگین نیست؛ دریافت شماره فقط در صورت نیاز واقعی مجاز است.
- 🧮 **احراز هویت با مجوز فرق دارد:** پس از تأیید امضا، دسترسی `user.id` را جداگانه بررسی کنید.
- 💳 **درگاه پرداخت خارج از ایتا:** اگر ممکن است پیش از لود کامل SDK این کار را بکنید، اول <code dir="ltr">await loadEitaa()</code>.
- 📜 **اسکریپت رسمی را self-host نکنید:** فایل SDK همیشه از آدرس رسمی و به‌صورت classic بدون `crossOrigin` لود شود، چون سرور رسمی هدر CORS نمی‌دهد.
- 🔑 **توکن هرگز به کلاینت نرود:** ماژول سرور را فقط در route handler، server action یا server component import کنید.

---

## 👨‍💻 نویسنده

- GitHub: <code dir="ltr">[@AliGhorbaniHMD](https://github.com/AliGhorbaniHMD)</code>

**⭐ اگر این پکیج برایتان مفید بود، در GitHub ستاره بدهید.**

</div>
