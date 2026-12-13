<h1 align="center">🚀 @eitaa/webapp-kit</h1>

<p align="center" dir="rtl">
  <b>لایهٔ runtime سبک، سریع و Tree-Shakeable برای کیت توسعهٔ برنامک ایتا (JsSDK)</b><br>
  لودر SDK، توابع خالص camelCase، هوک‌های بهینهٔ React و ابزارهای سمت سرور — مکمل <code>@eitaa/webapp-types</code>
</p>

<div align="center">

[![npm](https://img.shields.io/npm/v/@eitaa/webapp-kit)](https://www.npmjs.com/package/@eitaa/webapp-kit)
[![types](https://img.shields.io/npm/v/@eitaa/webapp-types?label=types)](https://www.npmjs.com/package/@eitaa/webapp-types)
[![license](https://img.shields.io/badge/license-MIT-yellow)](./LICENSE)

</div>

---

## 📖 دربارهٔ پکیج

این پکیج لایهٔ runtime رسمی برای **کیت توسعهٔ برنامک در پیام‌رسان ایتا (JsSDK)** است: لودر SDK، توابع خالص، هوک‌های React، کامپوننت اسکریپت و ابزارهای سمت سرور (اعتبارسنجی `initData`، اصالت‌سنجی آنلاین hash و ارسال پیام) — بدون نیاز به دسترسی مستقیم به `window.Eitaa`.

تمام امضاها با **مستندات رسمی ایتا** و **تایپ‌های واقعیِ `@eitaa/webapp-types`** تطبیق داده شده‌اند. ورودی‌ها و خروجی‌های عمومی **camelCase** هستند و kit خودش آن‌ها را به snake_case مورد انتظار SDK تبدیل می‌کند. اعضایی که فقط در سورس SDK هستند و در سایت مستندات نیامده‌اند، برچسب `[SDK-only]` دارند.

### ✨ ویژگی‌ها

- 🎯 **تایپ‌دهی کامل:** همه‌چیز با `EitaaWebApp` و `WebAppEventMap` رسمی تایپ شده و JSDoc برای تک‌تک توابع و هوک‌ها نوشته شده است.
- 💎 **صفر وابستگی runtime:** تنها `react` و `react-dom` به‌صورت peer اختیاری؛ `@eitaa/webapp-types` فقط تایپ است و چیزی به باندل اضافه نمی‌کند.
- 🌳 **ساختار Tree-Shakeable:** سه entry مستقل، خروجی فایل‌به‌فایل، `sideEffects` محدود به گارد سمت سرور، و آنوتیشن `@__PURE__` روی فکتوری‌ها.
- ⚡ **سازگار با همهٔ باندلرها:** Webpack، Turbopack، Vite، Rollup و Bun.
- ⚛️ **بدون re-render اضافه:** storeهای module-level بر پایهٔ `useSyncExternalStore`؛ هوک‌های رویداد و سنسور با `useEffectEvent` و صفر re-render.
- 🔁 **پایدار در navigation:** داده بین mount/unmount و routeهای Next.js از بین نمی‌رود؛ hydration و StrictMode امن.
- 🌐 **لودر مقاوم:** بدون مهلت مرگبار؛ کارهای منتظر هرگز دور ریخته نمی‌شوند و شکست لود با backoff تلاش مجدد می‌شود.
- 🖥️ **سرور روی Web Crypto:** با Node ‎20.19+‎، Bun و edge runtimeها — بدون هیچ `node:` import؛ مسیر اختیاریِ سریع‌تر با `Bun.CryptoHasher`.
- 🏷️ **نسخه‌ها مشخص است:** حداقل نسخهٔ SDK برای هر قابلیت در مرجع API آمده است.

---

## 📦 نصب

پکیج به‌عنوان **وابستگی اصلی** نصب می‌شود و تایپ‌ها را خودکار همراه خود دارد:

| محیط | نسخهٔ لازم |
| --- | --- |
| `react` (برای هوک‌ها) | `>= 19.2` — به‌خاطر `useEffectEvent` |
| `react-dom` (برای `EitaaScript`) | `>= 19.2` — به‌خاطر `preinit` |
| Next.js (اختیاری) | 15 یا 16 — App Router و Pages Router |
| Node.js (برای `/server`) | `>= 20.19` |
| Bun | هر نسخهٔ اخیر |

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

---

## ⚙️ پیکربندی اولیه

### ۱. تنظیم `tsconfig.json`

گزینهٔ `moduleResolution: "bundler"` به `module: "ESNext"` (یا `"preserve"`) نیاز دارد:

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

### ۲. راه‌اندازی در Next.js (App Router)

کامپوننت `EitaaScript` را **فقط در root layout** رندر کنید. این کامپوننت با `preconnect` و `preinit` خودِ `react-dom`، اسکریپت را async و با اولویت بالا fetch می‌کند؛ پارس و hydration بلاک نمی‌شوند. چون SDK روی `<html>` متغیر CSS می‌نویسد، `suppressHydrationWarning` لازم است:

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

### ۳. راه‌اندازی در React خالص (Vite / CRA)

سریع‌ترین حالت، تگ استاتیک در `<head>` پیش از هر اسکریپت دیگر است. لودر همان `src` را تشخیص می‌دهد و دوباره لود نمی‌کند:

```html
<link rel="preconnect" href="https://developer.eitaa.com" />
<script async src="https://developer.eitaa.com/eitaa-web-app.js"></script>
```

---

## 🚀 نحوهٔ استفاده

### ۱. استفادهٔ سراسری (پیشنهادی)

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

### ۲. ایمپورت ماژولار (Tree-Shakeable)

فقط بخشی را که لازم دارید ایمپورت کنید تا باندلر تنها فایل‌های مورد نیاز را پردازش کند:

```ts
import { getEitaa, isEitaaAvailable, eitaaShowConfirm } from '@eitaa/webapp-kit';
import { useEitaa, useEitaaMainButton, EitaaScript } from '@eitaa/webapp-kit/react';
import { validateEitaaInitData } from '@eitaa/webapp-kit/server';
import type { WebAppUser, ThemeParams } from '@eitaa/webapp-kit';
```

---

## 📚 مرجع هسته

توابع خالص و camelCase. تا پیش از لود SDK **no-op** هستند و خارج از ایتا مقدار امن برمی‌گردانند.

> ⚠️ **استثنا:** توابعی که به قابلیت native وابسته‌اند (`eitaaSetFullscreen`، `eitaaToggleSpeaker`، `eitaaAddToHomeScreen`، `eitaaShowScanQrPopup`، `eitaaCloseScanQrPopup` و `eitaaOpenBiometricSettings`) روی مرورگر معمولی یا کلاینت قدیمی ممکن است از سمت خودِ SDK خطا پرتاب کنند. آن‌ها را در `try/catch` یا پس از بررسی `isEitaaVersionAtLeast` صدا بزنید.

### 🔎 دسترسی و تشخیص

| تابع | توضیح کوتاه |
| --- | --- |
| `getEitaa(): EitaaWebApp \| undefined` | دسترسی SSR-safe به خودِ SDK؛ روی سرور یا پیش از لود `undefined`. |
| `getEitaaClient(): EitaaWebApp \| undefined` | SDK فقط داخل کلاینت واقعی ایتا؛ در مرورگر معمولی (`platform: 'unknown'`) مقدار `undefined`. |
| `isEitaaAvailable(): boolean` | آیا داخل کلاینت واقعی ایتا هستیم؟ |
| `isEitaaVersionAtLeast(version): boolean` | آیا نسخهٔ SDK حداقل `version` است؟ بدون SDK مقدار `false`. |

### ⏳ لودر

| عضو | توضیح کوتاه |
| --- | --- |
| `loadEitaa(options?): Promise<EitaaWebApp>` | ابتدا SDK را یک‌بار لود می‌کند و promise را بین همهٔ صداکننده‌ها مشترک می‌گذارد. |
| `withEitaa(setup): () => void` | اجرای `setup` به‌محض آماده‌شدن SDK؛ خروجی یک disposer ایدمپوتنت است. |
| `LoadEitaaOptions.nonce` | رشتهٔ CSP nonce برای اسکریپت تزریقی. |
| `LoadEitaaOptions.timeoutMs` | **منسوخ و نادیده گرفته می‌شود.** لودر دیگر مهلت مرگبار ندارد. |

قواعد لودر:

- اگر `<script>` با همان `SDK_URL` از قبل باشد (مثلاً کارِ `EitaaScript`) دوباره استفاده می‌شود؛ وگرنه اسکریپت `async` تزریق می‌شود.
- `crossOrigin` هرگز ست نمی‌شود، چون سرور رسمی هدر CORS نمی‌دهد.
- **بدون مهلت:** کارهای منتظر هرگز دور ریخته نمی‌شوند؛ اسکریپت هر زمان برسد، صف اجرا می‌شود.
- تنها شکست قطعی اسکریپت reject می‌شود؛ آن تلاش فراموش می‌شود تا صدای بعدی retry کند. `withEitaa` خودش با backoff (۱ تا ۳۰ ثانیه) تلاش مجدد می‌کند.
- hash لانچ (`tgWebAppData`) در زمان evaluate ماژول نگه داشته می‌شود و اگر router پیش از اجرای SDK پاکش کند، با `replaceState` برگردانده و پس از خوانده‌شدن دوباره تمیز می‌شود.

### 🗂️ رویدادها

`onEitaaEvent(type, handler): () => void` — به یک رویداد SDK گوش می‌دهد و در صورت نیاز منتظر لود می‌ماند. کلیدهای payload در handler شما **camelCase** هستند. خروجی unsubscribe است و صدا زدنش پیش از لود SDK هم بی‌خطر است.

> ⚠️ اگر handler وسط اجرای رویداد خودش را unsubscribe کند، به‌دلیل رفتار پیمایش آرایه در SDK ممکن است listener بعدی آن رویداد را از دست بدهد. برای منطق حساس، unsubscribe را به تأخیر بیندازید (مثلاً در `queueMicrotask`).

جدول کامل رویدادها (payloadها در kit به camelCase تبدیل می‌شوند):

| رویداد | payload | توضیح کوتاه |
| --- | --- | --- |
| `themeChanged` | — | تم تغییر کرد؛ `themeParams` و `colorScheme` را بخوانید. |
| `viewportChanged` | `{ isStateStable }` | تغییر اندازه؛ `isStateStable` یعنی پایان تغییر. |
| `activated` | — | برنامک فعال یا فوکوس شد. |
| `deactivated` | — | برنامک غیرفعال یا مینیمایز شد. |
| `safeAreaChanged` | — | safe area دستگاه تغییر کرد. |
| `contentSafeAreaChanged` | — | safe area محتوای ایتا تغییر کرد. |
| `mainButtonClicked` | — | دکمهٔ اصلی فشرده شد. |
| `secondaryButtonClicked` `[SDK-only]` | — | دکمهٔ ثانویه فشرده شد. |
| `backButtonClicked` | — | دکمهٔ بازگشت فشرده شد. |
| `settingsButtonClicked` | — | آیتم تنظیمات فشرده شد. |
| `popupClosed` | `{ buttonId }` | پاپ‌آپ بسته شد؛ `null` یعنی دکمه‌ای فشرده نشد. |
| `qrTextReceived` | `{ data }` | متن QR خوانده شد. |
| `scanQrPopupClosed` | — | اسکنر QR توسط کاربر بسته شد. |
| `writeAccessRequested` | `{ status }` | درخواست دسترسی ارسال تمام شد. |
| `contactRequested` | `RequestedContact` | درخواست شماره تمام شد. |
| `fullscreenChanged` | — | ورود یا خروج از تمام‌صفحه. |
| `fullscreenFailed` | `{ error }` | شکست درخواست تمام‌صفحه. |
| `homeScreenAdded` | — | به صفحهٔ اصلی اضافه شد. |
| `homeScreenChecked` | `{ status }` | وضعیت صفحهٔ اصلی بررسی شد. |
| `speakerChanged` `[SDK-only]` | — | خروجی صدا جابه‌جا شد. |
| `speakerFailed` `[SDK-only]` | `{ error }` | شکست تغییر بلندگو. |
| `fileDownloadRequested` `[SDK-only]` | `{ status }` | درخواست دانلود تمام شد. |
| `biometricManagerUpdated` `[SDK-only]` | — | وضعیت بیومتریک به‌روز شد. |
| `biometricAuthRequested` `[SDK-only]` | `{ isAuthenticated, biometricToken? }` | احراز بیومتریک تمام شد. |
| `biometricTokenUpdated` `[SDK-only]` | `{ isUpdated }` | توکن بیومتریک ذخیره یا حذف شد. |
| `accelerometerStarted` `[SDK-only]` | — | شتاب‌سنج شروع شد. |
| `accelerometerStopped` `[SDK-only]` | — | شتاب‌سنج متوقف شد. |
| `accelerometerChanged` `[SDK-only]` | — | دادهٔ شتاب‌سنج تغییر کرد. |
| `accelerometerFailed` `[SDK-only]` | `{ error }` | خطای شتاب‌سنج. |
| `deviceOrientationStarted` `[SDK-only]` | — | جهت‌یاب شروع شد. |
| `deviceOrientationStopped` `[SDK-only]` | — | جهت‌یاب متوقف شد. |
| `deviceOrientationChanged` `[SDK-only]` | — | دادهٔ جهت‌یاب تغییر کرد. |
| `deviceOrientationFailed` `[SDK-only]` | `{ error }` | خطای جهت‌یاب. |
| `gyroscopeStarted` `[SDK-only]` | — | ژیروسکوپ شروع شد. |
| `gyroscopeStopped` `[SDK-only]` | — | ژیروسکوپ متوقف شد. |
| `gyroscopeChanged` `[SDK-only]` | — | دادهٔ ژیروسکوپ تغییر کرد. |
| `gyroscopeFailed` `[SDK-only]` | `{ error }` | خطای ژیروسکوپ. |

### 🪟 پنجره و چرخهٔ حیات

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaReady()` | placeholder لودینگ ایتا را مخفی می‌کند؛ وقتی اولین UI معنادار آماده است صدایش بزنید. |
| `eitaaExpand()` | برنامک را به حداکثر ارتفاع گسترش می‌دهد. |
| `eitaaClose(options?)` | برنامک را می‌بندد؛ `returnBack` `[SDK-only]` به activity قبلی برمی‌گردد. |
| `eitaaSetHeaderColor(color)` | رنگ هدر: `#RRGGBB` یا `bg_color` یا `secondary_bg_color`. |
| `eitaaSetBackgroundColor(color)` | رنگ پس‌زمینه با همان مقادیر پذیرفته‌شده. |
| `eitaaSetBottomBarColor(color)` | رنگ نوار پایین با همان مقادیر پذیرفته‌شده. |
| `eitaaSetClosingConfirmation(isEnabled)` | پرامپت «مطمئنید می‌خواهید ببندید؟» را روشن یا خاموش می‌کند. |
| `eitaaSetVerticalSwipes(isEnabled)` | بستن و مینیمایز با سوایپ عمودی؛ SDK خودش ابتدا خاموشش می‌کند. |
| `eitaaSetWindowSecure(isEnabled)` | جلوگیری از اسکرین‌شات و ضبط صفحه. |
| `eitaaSetOrientationLock(isLocked)` | قفل چرخش صفحه. |
| `eitaaSetFullscreen(isFullscreen)` | ورود یا خروج از تمام‌صفحه — **SDK ≥ 1.3**؛ نتیجه با `fullscreenChanged` یا `fullscreenFailed` می‌رسد. |
| `eitaaToggleSpeaker()` | جابه‌جایی صدا بین بلندگو و earpiece — **SDK ≥ 1.6**. |
| `eitaaAddToHomeScreen()` | درخواست افزودن میان‌بر به صفحهٔ اصلی — **SDK ≥ 1.3**. |

### 🔘 دکمه‌ها

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaSetButton(name, params)` | پارامترهای camelCase را روی `MainButton` یا `SecondaryButton` اعمال می‌کند؛ فیلدهای `undefined` دست‌نخورده می‌مانند. |
| `eitaaSetButtonLoading(name, isLoading)` | اسپینر لودینگ را نشان یا پنهان می‌کند. |

قواعد `BottomButtonParams`:

| فیلد | توضیح کوتاه |
| --- | --- |
| `text` | ۱ تا ۶۴ کاراکتر؛ برای نمایش باید غیرخالی باشد. |
| `color` / `textColor` | `#RRGGBB`؛ مقدار `false` یا `null` رنگ را به پیش‌فرض تم برمی‌گرداند. |
| `isActive` | قابل کلیک بودن. |
| `isVisible` | نمایش دکمه. |
| `position` | `'left' \| 'right' \| 'top' \| 'bottom'` — فقط دکمهٔ ثانویه. |
| `hasShineEffect` | افکت درخشش — فقط دکمهٔ ثانویه. |

### 💬 پاپ‌آپ‌ها

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaShowAlert(message, options?)` | هشدار ساده؛ پس از بسته‌شدن resolve می‌شود. خارج از ایتا فوراً resolve. |
| `eitaaShowConfirm(message, options?)` | تأیید ساده؛ `true` یا `false`. خارج از ایتا `false`. |
| `eitaaShowPopup(params, options?)` | پاپ‌آپ چنددکمه‌ای؛ `id` دکمهٔ فشرده‌شده یا `undefined`. |
| `eitaaShowScanQrPopup(params, onScan)` | اسکنر QR؛ callback-based چون یک جلسه چند اسکن می‌دهد.返回 `true` از `onScan` اسکنر را می‌بندد. |
| `eitaaCloseScanQrPopup()` | اسکنر QR را می‌بندد. |

`options` از نوع `{ timeoutMs?: number }` است:

- پیش‌فرض `0` یعنی بی‌نهایت منتظر می‌ماند، چون UI.native منطقاً منتظر کاربر است.
- با مقدار مثبت، اگر callback هرگز صدا نشود (bridge گیرکرده) promise به‌جای hang شدن reject می‌شود.
- callback تکراری نادیده گرفته می‌شود و خطای همزمان SDK به reject تبدیل می‌شود.

قواعد `PopupParams`: `title` حداکثر ۶۴ کاراکتر، `message` الزامی و ۱ تا ۲۵۶ کاراکتر، `buttons` یک تا سه دکمه با `type` یکی از `default`، `ok`، `close`، `cancel` یا `destructive`. فیلد `text` فقط برای `default` و `destructive` الزامی است. مقادیر نامعتبر باعث throw شدن خودِ SDK می‌شوند.

### 📳 بازخورد لمسی

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaHapticImpact(style?)` | بازخورد ضربه: `light`، `medium` (پیش‌فرض)، `heavy`، `rigid`، `soft`. |
| `eitaaHapticNotification(type)` | بازخورد اعلان: `success`، `error`، `warning`. |
| `eitaaHapticSelection()` | بازخورد تغییر انتخاب؛ فقط هنگام تغییر (مثلاً اسکرول picker)، نه هنگام تأیید. |

### 🔗 لینک، دانلود و اشتراک‌گذاری

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaOpenLink(url, options?)` | لینک خارجی را باز می‌کند؛ `tryInstantView` و `tryBrowser` (نیازمند SDK ≥ 1.3). |
| `eitaaOpenEitaaLink(url, options?)` | لینک `eitaa.com` را داخل ایتا باز می‌کند؛ `forceRequest` `[SDK-only]`. |
| `eitaaDownloadFile(params)` | دانلود فایل با `url` (HTTPS) و `fileName` — **SDK ≥ 1.4**؛ خارج از ایتا `false`. |
| `buildEitaaShareUrl(url, text?)` | لینک اشتراک را می‌سازد؛ خالص و SSR-safe. |
| `eitaaShare(url, text?)` | دیالوگ اشتراک را باز می‌کند؛ برای اشتراک متن تنها، خودِ متن را جای `url` بدهید. |
| `buildEitaaAppLink(options)` | دیپ‌لینک برنامک با `username`، `shortName`، `startParam` و `buttonText`؛ خالص و SSR-safe. |
| `getEitaaStartParam()` | پارامتر ورودی؛ اول `initDataUnsafe.start_param` و در نبودش `?tgWebAppStartParam=`. |

> 💳 **درگاه پرداخت الزاماً** با `eitaaOpenLink(url, { tryBrowser: true })` و در پاسخ به تعامل کاربر باز شود.

### 🔐 دسترسی‌ها

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaRequestWriteAccess()` | اجازهٔ ارسال پیام از برنامک به کاربر؛ خارج از ایتا `false`. |
| `eitaaRequestContact()` | درخواست شمارهٔ تلفن؛ خروجی `{ isShared, contact? }`. |
| `eitaaCheckHomeScreenStatus()` | وضعیت میان‌بر: `unsupported`، `unknown`، `added`، `missed` — **SDK ≥ 1.3**. |
| `eitaaInvokeCustomMethod(method, params?)` | متد سفارشی سمت سرور `[SDK-only]`؛ با رشتهٔ خطای SDK reject می‌شود. |

> 🔐 مقدار `contact.response` امضاشده است و باید مثل `initData` در سرور اعتبارسنجی شود. به `responseUnsafe` هرگز اعتماد نکنید و شماره را تنها عامل ورود قرار ندهید.

### 🧭 سنسورها — SDK ≥ 1.3

| تابع | توضیح کوتاه |
| --- | --- |
| `watchEitaaAccelerometer(onChange, options?)` | شتاب‌سنج بر حسب m/s²؛ خروجی تابع stop. |
| `watchEitaaGyroscope(onChange, options?)` | ژیروسکوپ بر حسب rad/s؛ خروجی تابع stop. |
| `watchEitaaDeviceOrientation(onChange, options?)` | جهت دستگاه بر حسب رادیان؛ `needAbsolute` برای جهت مطلق. |

قواعد مشترک: `refreshRate` بین ۲۰ تا ۱۰۰۰ میلی‌ثانیه (پیش‌فرض ۱۰۰۰). سنسور مشترک است، پس گزینه‌های اولین watcher تا توقف آخرین watcher اعمال می‌شود. مقادیر `null` تا اولین خواندن فیلتر می‌شوند.

> ⚠️ رویدادهای `*Failed` در watcherها مصرف نمی‌شوند. برای دیدن خطا (مثلاً رد شدن مجوز) خودتان با `onEitaaEvent('accelerometerFailed', …)` گوش بدهید.

### 🫆 بیومتریک — اندروید، SDK ≥ 1.6

ابتدا `eitaaInitBiometric()` را صدا بزنید؛ سایر توابع به manager مقداردهی‌شده نیاز دارند.

| تابع | توضیح کوتاه |
| --- | --- |
| `eitaaInitBiometric()` | مقداردهی اولیه و بازگرداندن `BiometricState`؛ در نبود پشتیبانی `undefined`. |
| `eitaaRequestBiometricAccess(reason?)` | درخواست دسترسی؛ `reason` حداکثر ۱۲۸ کاراکتر. |
| `eitaaAuthenticateBiometric(reason?)` | احراز با اثر انگشت یا چهره؛ خروجی `{ isAuthenticated, token? }`. |
| `eitaaUpdateBiometricToken(token)` | ذخیرهٔ توکن در secure storage (حداکثر ۱۰۲۴ کاراکتر)؛ رشتهٔ خالی حذفش می‌کند. |
| `eitaaOpenBiometricSettings()` | باز کردن تنظیمات دسترسی؛ **فقط در پاسخ مستقیم به تعامل کاربر**. |

`BiometricState` شامل `isInited`، `isBiometricAvailable`، `biometricType` (`unknown`، `finger`، `face`)، `isAccessRequested`، `isAccessGranted`، `isBiometricTokenSaved` و `deviceId` است.

### 📌 ثابت‌ها

`SDK_URL` برابر `https://developer.eitaa.com/eitaa-web-app.js` است. همیشه از همین آدرس لود کنید؛ هرگز self-host یا باندل نکنید.

---

## ⚛️ مرجع هوک‌ها

همهٔ هوک‌ها `'use client'` هستند، بر پایهٔ `useSyncExternalStore` با کش module-level کار می‌کنند، داده را بین mount/unmount و routeهای Next نگه می‌دارند و در SSR و hydration امن‌اند. هوک‌های رویداد و سنسور **صفر re-render** دارند.

### کامپوننت و وضعیت پایه

| عضو | توضیح کوتاه |
| --- | --- |
| `EitaaScript({ nonce? })` | چیزی رندر نمی‌کند؛ با `preconnect` و `preinit` اسکریپت را زود و بدون بلاک کردن پارس لود می‌کند. یک‌بار در root layout یا `_app`. |
| `useEitaa()` | خودِ نمونهٔ SDK؛ تا پیش از لود `undefined` و پس از لود یک‌بار به‌روز می‌شود. |
| `useEitaaAvailable()` | آیا داخل کلاینت واقعی ایتا هستیم؟ تا مشخص‌شدن `false`. |
| `useEitaaActive()` | آیا برنامک فوکوس دارد؟ برای توقف کارها هنگام مینیمایز؛ پیش‌فرض `true`. |
| `useEitaaFullscreen()` | آیا برنامک تمام‌صفحه است؟ با `fullscreenChanged` به‌روز می‌شود؛ پیش‌فرض `false`. |
| `useEitaaReady({ expand? })` | به‌محض mount و لود SDK، دستور `ready()` و به‌صورت پیش‌فرض `expand()` را اجرا می‌کند. |

### appearance و layout

| هوک | توضیح کوتاه |
| --- | --- |
| `useEitaaColorScheme()` | `'light'` یا `'dark'`؛ تا پیش از لود `'light'`. |
| `useEitaaTheme()` | رنگ‌های تم با کلید camelCase؛ با `themeChanged` به‌روز می‌شود و تا رنگی واقعاً عوض نشود re-render نمی‌کند. |
| `useEitaaViewport()` | `{ height, stableHeight, isExpanded }`؛ هنگام drag پیوسته تغییر می‌کند. |
| `useEitaaSafeArea()` | insetهای safe area دستگاه (notch و نوارهای سیستم)؛ پیش‌فرض همه صفر. |
| `useEitaaContentSafeArea()` | insetهای ناشی از UI خودِ ایتا؛ با `contentSafeAreaChanged` به‌روز می‌شود. |

### دادهٔ ورودی

| هوک | توضیح کوتاه |
| --- | --- |
| `useEitaaInitData()` | `{ initData, initDataUnsafe, user }`؛ یک‌بار در هر session خوانده می‌شود و `authDate` عدد است. |
| `useEitaaStartParam()` | پارامتر دیپ‌لینک؛ در وب خالص هم `?tgWebAppStartParam=` را می‌بیند و پس از لود SDK به مقدار SDK ارتقا می‌یابد. |

> 🔐 رشتهٔ خام `initData` را به سرور بفرستید و با `validateEitaaInitData` اعتبارسنجی کنید. `initDataUnsafe` فقط برای نمایش است.

### رویداد و اکشن

| هوک | توضیح کوتاه |
| --- | --- |
| `useEitaaEvent(type, handler)` | برای طول عمر کامپوننت گوش می‌دهد، بدون re-render؛ با `useEffectEvent` همیشه props و state تازه را می‌بیند و تغییر handler هرگز resubscribe نمی‌کند. |
| `useEitaaAction(action)` | اکشن async را اجرا می‌کند و `[run, isPending]` می‌دهد؛ خطاها promise برگشتی را reject می‌کنند و اجراهای هم‌زمان شمرده می‌شوند. |

> ⚡ `useEitaaAction` عمداً از `useState` استفاده می‌کند، نه `useTransition`. React همهٔ transitionهای در حال اجرا را با هم batch می‌کند، پس یک پاپ‌آپ طولانی می‌توانست transitionهای نامرتبط و navigation را نگه دارد. با state معمولی، بقیهٔ UI روان می‌ماند. آپدیت‌های سنگین state را خودتان در `startTransition` بگذارید.

### دکمه‌ها

| هوک | توضیح کوتاه |
| --- | --- |
| `useEitaaMainButton(options)` | دکمهٔ اصلی را تا وقتی mount است declarative کنترل می‌کند. |
| `useEitaaSecondaryButton(options)` | همان رفتار برای دکمهٔ ثانویه؛ `position` و `hasShineEffect` فقط اینجا معنا دارند. |
| `useEitaaBackButton(onClick?, isVisible?)` | دکمهٔ بازگشت هدر را نشان می‌دهد؛ پیش‌فرض `isVisible = true`. |
| `useEitaaSettingsButton(onClick?, isVisible?)` | آیتم تنظیمات را در منوی سه‌نقطه نشان می‌دهد. |

قواعد `BottomButtonOptions`:

- **مقدار `text` الزامی است.** SDK راهی برای ریست متن ندارد، پس هر owner باید صریحاً متن خودش را بدهد؛ همین جلوی نشت متن بین صفحه‌ها را می‌گیرد.
- مقادیر `isActive` و `isVisible` پیش‌فرض `true`؛ `isLoading` پیش‌فرض `false`.
- ترتیب اعمال امن است: اول progress و بعد یک `setParams` کامل. دکمهٔ غیرفعال هرگز با پایان لودینگ فعال نمی‌شود و `isLoading` همیشه بر `isActive` اولویت دارد.
- هنگام unmount، رنگ، افکت درخشش، موقعیت و نمایش ریست و دکمه hide می‌شود تا چیزی به صفحهٔ بعد نشت نکند.
- کلیک روی دکمهٔ غیرفعال یا در حال لود، handler شما را اجرا نمی‌کند.
- **در هر صفحه یک owner داشته باشید.**

قواعد دکمه‌های هدر: handlerها در یک **پشتهٔ LIFO** ثبت می‌شوند، پس با یک کلیک فقط آخرین owner فعال اجرا می‌شود و با unmount آن، owner قبلی برمی‌گردد. نمایش دکمه **مرجع‌شماری** می‌شود، بنابراین رفتن یک کامپوننت دکمه را برای بقیه خاموش نمی‌کند.

> ⚠️ `useEitaaBackButton` را در صفحهٔ اصلی استفاده نکنید تا ناوبری بازگشت دستگاه درست بماند.

### سنسورها — SDK ≥ 1.3

| هوک | توضیح کوتاه |
| --- | --- |
| `useEitaaAccelerometer(onChange, options?)` | خواندن‌ها را به callback می‌دهد؛ خود هوک هرگز re-render نمی‌کند. |
| `useEitaaGyroscope(onChange, options?)` | همان رفتار برای ژیروسکوپ. |
| `useEitaaDeviceOrientation(onChange, options?)` | همان رفتار برای جهت دستگاه؛ `needAbsolute` را هم می‌پذیرد. |

`MotionSensorOptions` شامل `refreshRate` (۲۰ تا ۱۰۰۰، پیش‌فرض ۱۰۰۰) و `isEnabled` (پیش‌فرض `true`) است. تغییر callback باعث resubscribe نمی‌شود.

---

## 🖥️ مرجع سرور

فقط سمت سرور؛ توکن شما در این فراخوانی‌ها حمل می‌شود. روی Web Crypto کار می‌کند (Node ‎20.19+‎، Bun و edge) و هیچ `node:` import ندارد.

> 🔒 این entry در `exports` شرط `browser` دارد؛ اگر در باندل کلاینت import شود، به یک ماژول خطادار resolve می‌شود و به‌جای نشت توکن، فوراً خطا می‌گیرید.

| تابع | توضیح کوتاه |
| --- | --- |
| `validateEitaaInitData(initData, token, options?)` | امضا و تازگی `initData` را بررسی می‌کند و خروجی camelCase می‌دهد؛ برای هر چیز نامعتبر `null`. |
| `verifyEitaaHash({ token, hash, ip, timeoutMs? })` | بررسی آنلاین اختیاری و یک‌بارمصرف؛ rate-limited. خروجی `boolean`. |
| `sendEitaaMessage({ token, chatId, text, timeoutMs? })` | ارسال پیام به کاربری که دسترسی ارسال داده است (API اپ ایتا). خروجی `boolean`. |
| `sendEitaayarMessage(params)` | پیام متنی به کانال یا گروه از طریق API پنل Eitaayar. خروجی `boolean`. |
| `sendEitaayarFile(params)` | فایل به کانال یا گروه با `multipart/form-data`. خروجی `boolean`. |
| `preconnectEitaayar(options?)` | گرم کردن اتصال به `eitaayar.ir` برای کاهش هزینهٔ اولین درخواست. خروجی `boolean`. |

### `validateEitaaInitData`

```ts
interface ValidateInitDataOptions {
  maxAgeSeconds?: number; // پیش‌فرض 3600؛ Infinity برای غیرفعال کردن
  useBun?: boolean;       // پیش‌فرض false؛ مسیر native با Bun.CryptoHasher
}
```

الگوریتم: `HMAC_SHA256(key = "WebAppData", msg = token)`-secret، سپس `HMAC_SHA256(secret, checkString)` که `checkString` از جفت‌های `key=value` مرتب‌شده با `\n` و بدون `hash` ساخته می‌شود. مقایسه **constant-time** است (`crypto.subtle.verify` یا XOR دستی در مسیر Bun). تازگی `auth_date` با ۶۰ ثانیه clock-skew سنجیده می‌شود.

- `useBun: true` مسیر همگام و سریع‌تر `Bun.CryptoHasher` را فعال می‌کند؛ روی Node و edge نادیده گرفته می‌شود و هرگز throw نمی‌کند.
- **`maxAgeSeconds` نامعتبر** (`NaN`، منفی یا غیرعدد) به‌جای خاموش کردن بی‌صدای بررسی انقضا، `TypeError` پرتاب می‌کند. این جلوی خطای رایج env خالی را می‌گیرد.
- احراز هویت ≠ مجوز؛ دسترسی `user.id` را جداگانه بررسی کنید.

### ارسال پیام

`sendEitaaMessage` از توکن بات و مقصد کاربر اپ استفاده می‌کند. `sendEitaayarMessage` و `sendEitaayarFile` از **توکن پنل** و مقصد کانال یا گروه استفاده می‌کنند.

`EitaayarSendOptions` مشترک:

| فیلد | توضیح کوتاه |
| --- | --- |
| `title` | عنوان فقط برای پنل (جست‌وجو و لیست پیام). |
| `disableNotification` | ارسال بی‌صدا. |
| `replyToMessageId` | پاسخ به پیام مشخص. |
| `date` | زمان‌بندی ارسال (Unix seconds، UTC). |
| `pin` | پین کردن پس از ارسال. |
| `viewCountForDelete` | حذف خودکار پس از این تعداد بازدید؛ در wire همان camelCase می‌ماند. |

`sendEitaayarFile` علاوه بر این‌ها `file` (از نوع `Blob`؛ `File` هم `Blob` است)، `fileName` (پیش‌فرض `file.name` یا `'file'`)، `caption` و `timeoutMs` (پیش‌فرض ۳۰۰۰۰) دارد. فایل آخر append می‌شود و boundary را خود fetch ست می‌کند. برای رندر درست، GIF را `*.gif` و استیکر را `*.webp` نام‌گذاری کنید.

> ⚠️ توابع `send*` و `verifyEitaaHash` فقط `boolean` برمی‌گردانند؛ خطای API یعنی `false` و خطای شبکه یا timeout باعث reject می‌شود. علت دقیق خطا و پاسخ سرور در دسترس نیست، پس برای retry هوشمند، لاگ سمت سرور خودتان را اضافه کنید.

### `preconnectEitaayar`

`ttlMs` (پیش‌فرض ۳۰۰۰۰) فاصلهٔ مجاز بین warm-upهای موفق و `timeoutMs` (پیش‌فرض ۵۰۰۰) مهلت درخواست در Node و edge است. در Bun از `fetch.preconnect` واقعی استفاده می‌شود؛ در Node و edge یک `HEAD` کوچک از همان global fetch تا سوکت در keep-alive pool بماند. هرگز reject نمی‌شود، صداکننده‌های هم‌زمان dedupe می‌شوند و warm-up موفق throttle می‌شود.

> 💡 در startup صدا بزنید (`instrumentation.ts`، module scope یک route handler، یا پیش از `Bun.serve`). بلافاصله قبل از request سودی ندارد؛ برد از head start است. روی Node ممکن است اثر محدودی داشته باشد، چون اتصال بیکار زود بسته می‌شود.

---

## 📝 نمونه‌کدهای کاربردی

### مثال ۱: راه‌اندازی اولیهٔ برنامک

```tsx
'use client';
import { useEitaaReady } from '@eitaa/webapp-kit/react';

export function Bootstrap() {
  useEitaaReady(); // ready() و expand() به‌محض mount و لود SDK
  return null;
}
```

### مثال ۲: دکمهٔ ارسال با وضعیت لودینگ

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

### مثال ۳: گوش دادن به رویدادها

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

### مثال ۴: پاپ‌آپ با مهلت اختیاری

```ts
import { eitaaShowPopup, eitaaShowAlert, eitaaShowConfirm } from '@eitaa/webapp-kit';

const buttonId = await eitaaShowPopup(
  {
    title: 'تأیید عملیات',
    message: 'آیا از انجام این操作 مطمئن هستید؟',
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

### مثال ۵: لینک و اشتراک‌گذاری

```ts
import { eitaaOpenLink, eitaaOpenEitaaLink, eitaaShare } from '@eitaa/webapp-kit';

// درگاه پرداخت: خارج از ایتا و در پاسخ به کلیک کاربر
eitaaOpenLink('https://example.com/payment', { tryBrowser: true });

eitaaOpenEitaaLink('https://eitaa.com/channel_name');
eitaaShare('سلام! این یک پیام از برنامک من است.');
eitaaShare('https://example.com/product/123', 'این محصول را ببینید:');
```

### مثال ۶: احراز هویت سمت سرور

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

### مثال ۷: بازخورد لمسی و سنسور

```tsx
'use client';
import { useEitaaAccelerometer } from '@eitaa/webapp-kit/react';
import { eitaaHapticImpact, onEitaaEvent } from '@eitaa/webapp-kit';
import { useEffect } from 'react';

export function Motion() {
  useEitaaAccelerometer(() => eitaaHapticImpact('light'), { refreshRate: 100 });

  // خطاهای سنسور را خودتان گوش بدهید
  useEffect(() => onEitaaEvent('accelerometerFailed', ({ error }) => console.warn(error)), []);

  return null;
}
```

### مثال ۸: احراز هویت بیومتریک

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

---

## 🤖 استفاده با AI Agent

اگر با agentهایی مثل Claude Code یا Cursor کار می‌کنید، به agent بسپارید به‌جای تکیه بر دانش قبلی، مستندات همین پکیج را بخواند. در `CLAUDE.md`، `AGENTS.md` یا `.cursorrules` پروژه این بخش را اضافه کنید:

```md
## Eitaa WebApp
Before writing any Eitaa WebApp code, READ the @eitaa/webapp-kit README
and the official docs: https://developer.eitaa.com/docs/Develop/JsSDK/
Do NOT rely on prior or Telegram knowledge; the Eitaa API differs.
The kit API is camelCase (tryBrowser, buttonColor). There is NO setColor/setTextColor.
Bottom button hooks REQUIRE `text`. hideProgress() re-enables the button in the SDK.
Use @eitaa/webapp-kit/react hooks and @eitaa/webapp-kit/server for validation.
```

دلیل این تأکید: API ایتا با تلگرام تفاوت دارد و مدل‌ها اغلب چیزهایی پیشنهاد می‌دهند که در ایتا وجود ندارد؛ مثل `setColor` یا `readTextFromClipboard`.

---

## ⚠️ هشدارهای امنیتی

- 🔐 **اعتبارسنجی `initData` فقط در سرور:** رشتهٔ خام را به سرور بفرستید و همان‌جا با `validateEitaaInitData` بررسی کنید. هرگز به `initDataUnsafe` در کلاینت برای احراز هویت اعتماد نکنید.
- 🚫 **`initDataUnsafe` و `responseUnsafe` فقط برای نمایش‌اند،** نه تصمیم‌های امنیتی.
- 👤 **ورود فقط با Init Data:** شمارهٔ تلفن یا Contact Data جایگزین لاگین نیست؛ دریافت شماره فقط در صورت نیاز واقعی مجاز است.
- 🧮 **احراز هویت ≠ مجوز:** پس از تأیید امضا، دسترسی `user.id` را جداگانه بررسی کنید.
- 💳 **درگاه پرداخت خارج از ایتا:** با `eitaaOpenLink(url, { tryBrowser: true })` و در پاسخ به کلیک کاربر. اگر ممکن است پیش از لود کامل SDK این کار را بکنید، اول `await loadEitaa()`.
- 📜 **اسکریپت رسمی را self-host نکنید:** فایل `eitaa-web-app.js` همیشه از آدرس رسمی لود شود. kit آن را **classic** و بدون `crossOrigin` لود می‌کند، چون سرور رسمی هدر `Access-Control-Allow-Origin` نمی‌دهد و حالت CORS باعث بلاک شدن اسکریپت می‌شود.
- 🔑 **توکن هرگز به کلاینت نرود:** ماژول `/server` را فقط در route handler، server action یا server component import کنید.

---

## 👨‍💻 نویسنده

- GitHub: [@AliGhorbaniHMD](https://github.com/AliGhorbaniHMD)
- لایسنس: MIT

**⭐ اگر این پکیج برایتان مفید بود، در GitHub ستاره بدهید.**