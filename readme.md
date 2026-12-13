<h1 align="center">🚀 @eitaa/webapp-kit</h1>

<p align="center" dir="rtl">
  <b>لایهٔ runtime کامل، فوق‌العاده سبک و Tree-Shakeable برای کیت توسعهٔ برنامک ایتا (JsSDK)</b><br>
  لودر SDK، توابع خالص camelCase، هوک‌های React 19.2+ و ابزارهای سمت سرور — مکمل <code>@eitaa/webapp-types</code>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@eitaa/webapp-kit"><img src="https://img.shields.io/npm/v/@eitaa/webapp-kit?color=blue" alt="npm version"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="license"></a>
</p>

---

<div dir="rtl" align="right">

## 📖 دربارهٔ پکیج

این پکیج لایهٔ runtime رسمی و کامل برای **کیت توسعهٔ برنامک در پیام‌رسان ایتا (JsSDK)** و مکمل `@eitaa/webapp-types` است: لودر SDK، توابع خالص، هوک‌های بهینهٔ React، کامپوننت اسکریپت و ابزارهای سمت سرور (اعتبارسنجی `initData`، اصالت‌سنجی آنلاین hash و ارسال پیام) — بدون نیاز به دسترسی مستقیم به `window.Eitaa`.

تمام امضاها با **مستندات رسمی ایتا** و **تایپ‌های واقعیِ `@eitaa/webapp-types`** تطبیق داده شده‌اند. ورودی‌ها و خروجی‌های عمومی **camelCase** هستند و kit خودش آن‌ها را به شکل snake_case مورد انتظار SDK تبدیل می‌کند. اعضایی که فقط در سورس SDK هستند و در سایت مستندات نیامده‌اند، برچسب `[SDK-only]` دارند.

### ✨ ویژگی‌ها

- 🎯 **تایپ‌دهی کامل:** همه‌چیز با `EitaaWebApp` و `WebAppEventMap` رسمی تایپ شده و JSDoc کامل برای تک‌تک توابع و هوک‌ها.
- 💎 **صفر وابستگی runtime:** فقط `react` و `react-dom` به‌صورت peer اختیاری؛ `@eitaa/webapp-types` فقط تایپ است و چیزی به باندل اضافه نمی‌کند.
- 🌳 **ساختار Tree-Shakeable:** سه entry مستقل + `sideEffects: false` + خروجی فایل‌به‌فایل + آنوتیشن `@__PURE__` روی همهٔ فکتوری‌ها.
- ⚡ **سازگار با همهٔ باندلرها:** Webpack، Turbopack، Vite، Rollup و Bun.
- ⚛️ **سازگار با React 19.2+:** storeهای module-level بر پایهٔ `useSyncExternalStore` + `useEffectEvent` (بدون resubscribe) + async Actions در `useEitaaAction`.
- 🚀 **بدون re-render اضافه و بدون UI-block:** لود async اسکریپت با `react-dom/preinit`، هوک‌های رویداد/سنسور با صفر re-render.
- 🔁 **پایدار در navigation و SSR:** داده بین mount/unmount و routeهای Next از بین نمی‌رود؛ hydration و StrictMode امن.
- 🖥️ **سرور روی Web Crypto:** Node ‎20.19+‎، Bun و edge runtimeها — بدون هیچ `node:` import؛ مسیر اختیاریِ سریع‌تر با `Bun.CryptoHasher`.
- 🏷️ **نسخه‌ها مشخص است:** حداقل نسخهٔ SDK برای هر قابلیت در مستندات آمده؛ مثلاً سنسورها `1.3`، دانلود فایل `1.4` و بیومتریک `1.6`.

</div>

---

<div dir="rtl" align="right">

## 📦 نصب

این پکیج به‌عنوان **وابستگی اصلی (Dependency)** نصب می‌شود و تایپ‌ها (`@eitaa/webapp-types`) را به‌صورت خودکار همراه خود دارد:

| محیط | نسخهٔ لازم |
| --- | --- |
| `react` (برای هوک‌ها) | ‎`>= 19.2`‏ (به‌خاطر `useEffectEvent`) |
| `react-dom` (برای `EitaaScript`) | ‎`>= 19.2` |
| Next.js (اختیاری) | 15 یا 16 — App Router و Pages Router |
| Bun | هر نسخهٔ اخیر |
| Node.js (برای `/server`) | ‎`>= 20.19` |

</div>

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

<div dir="rtl" align="right">

## ⚙️ پیکربندی اولیه

### ۱. تنظیم `tsconfig.json`

برای عملکرد صحیح، این گزینه‌ها را در `tsconfig.json` داشته باشید. دقت کنید که `moduleResolution: "bundler"` حتماً به `module: "ESNext"` (یا `"preserve"`) نیاز دارد:

</div>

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

<div dir="rtl" align="right">

### ۲. راه‌اندازی در Next.js (App Router)

کامپوننت `EitaaScript` را **فقط در root layout** رندر کنید. این کامپوننت با `preconnect` + `preinit` خودِ `react-dom`، اسکریپت SDK را async و با اولویت بالا از همان ابتدا fetch می‌کند — بدون block شدن پارس یا hydration. چون SDK روی `<html>` متغیرهای CSS می‌نویسد، `suppressHydrationWarning` را اضافه کنید:

</div>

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

<div dir="rtl" align="right">

### ۳. راه‌اندازی در Next.js (Pages Router)

در Pages Router هم همان `EitaaScript` کافی است — آن را در `pages/_app.tsx` رندر کنید (`preinit` هنگام SSR، اسکریپت را به `<head>` منتقل می‌کند):

</div>

```tsx
// pages/_app.tsx
import type { AppProps } from 'next/app';
import { EitaaScript } from '@eitaa/webapp-kit/react';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <EitaaScript />
      <Component {...pageProps} />
    </>
  );
}
```

<div dir="rtl" align="right">

### ۴. راه‌اندازی در React خالص (Vite / CRA)

سریع‌ترین حالت، تگ استاتیک در `<head>` قبل از هر اسکریپت دیگر است (loader با همان `src` تشخیص می‌دهد و دوباره لود نمی‌کند):

</div>

```html
<link rel="preconnect" href="https://developer.eitaa.com" />
<script async src="https://developer.eitaa.com/eitaa-web-app.js"></script>
```

<div dir="rtl" align="right">

یا به‌صورت کامپوننتی / دستی:

</div>

```tsx
import { EitaaScript } from '@eitaa/webapp-kit/react';
// <EitaaScript /> در ریشهٔ اپ

// یا:
import { loadEitaa } from '@eitaa/webapp-kit';
await loadEitaa(); // فقط لود؛ ready/expand را خودتان صدا بزنید
```

<div dir="rtl" align="right">

> 🔔 **دو نکتهٔ مهم:** (۱) با ایمپورت هر بخش از kit، تایپ‌های سراسری `window.Eitaa` نیز به‌صورت خودکار (از `@eitaa/webapp-types`) فعال می‌شوند. (۲) `window.Eitaa` اختیاری تایپ شده، چون فقط داخل محیط ایتا وجود دارد؛ توابع kit خودشان این گارد را دارند و خارج از ایتا بی‌خطر هستند.

</div>

---

<div dir="rtl" align="right">

## 🚀 نحوهٔ استفاده

### ۱. استفادهٔ سراسری (پیشنهادی)

هوک‌ها و توابع آماده، بدون نیاز به `window.Eitaa`:

</div>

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

<div dir="rtl" align="right">

### ۲. ایمپورت ماژولار (Tree-Shakeable)

اگر فقط به بخش خاصی نیاز دارید، همان را جداگانه ایمپورت کنید تا باندلر فقط فایل‌های مورد نیاز را پردازش کند:

</div>

```ts
import { getEitaa, isEitaaAvailable, eitaaShowConfirm } from '@eitaa/webapp-kit';
import { useEitaa, useEitaaMainButton, EitaaScript } from '@eitaa/webapp-kit/react';
import { validateEitaaInitData } from '@eitaa/webapp-kit/server';
import type { WebAppUser, ThemeParams } from '@eitaa/webapp-kit';
```

---

<div dir="rtl" align="right">

## 📚 مرجع کامل API — هسته (`@eitaa/webapp-kit`)

توابع خالص و camelCase. همهٔ توابع تا پیش از لود SDK **no-op** هستند و خارج از ایتا مقدار امن برمی‌گردانند؛ هیچ‌کدام throw نمی‌کنند مگر آنکه صریحاً گفته شود.

### 🔎 دسترسی و تشخیص

#### `getEitaa`

</div>

```ts
function getEitaa(): EitaaWebApp | undefined;
```

<div dir="rtl" align="right">

دسترسی SSR-safe به خودِ SDK. روی سرور یا پیش از اجرای اسکریپت، `undefined` برمی‌گرداند.

- **خروجی:** `EitaaWebApp | undefined` — همان `window.Eitaa?.WebApp`.

</div>

#### `getEitaaClient`

</div>

```ts
function getEitaaClient(): EitaaWebApp | undefined;
```

<div dir="rtl" align="right">

SDK فقط وقتی داخل **کلاینت واقعی ایتا** اجرا می‌شوید. مرورگر معمولی `platform: 'unknown'` گزارش می‌کند و هرگز به درخواست‌های native پاسخ نمی‌دهد؛ در آن حالت `undefined` می‌گیرید.

- **خروجی:** `EitaaWebApp | undefined`.

</div>

#### `isEitaaAvailable`

</div>

```ts
function isEitaaAvailable(): boolean;
```

<div dir="rtl" align="right">

آیا برنامک داخل کلاینت واقعی ایتا اجرا می‌شود؟ معادل `getEitaaClient() !== undefined`.

- **خروجی:** `boolean`.

</div>

#### `isEitaaVersionAtLeast`

</div>

```ts
function isEitaaVersionAtLeast(version: string): boolean;
```

<div dir="rtl" align="right">

آیا نسخهٔ SDK کلاینت حداقل `version` است؟ بدون SDK، `false`.

- **پارامتر:** `version` — مثل `'1.3'` یا `'1.6'`.
- **خروجی:** `boolean`.

</div>

### ⏳ لودر

#### `loadEitaa`

</div>

```ts
function loadEitaa(options?: LoadEitaaOptions): Promise<EitaaWebApp>;

interface LoadEitaaOptions {
  nonce?: string;      // CSP nonce برای اسکریپت تزریقی
  timeoutMs?: number;  // پیش‌فرض 15000
}
```

<div dir="rtl" align="right">

SDK را **یک‌بار** لود می‌کند و promise را بین همهٔ صداکننده‌ها مشترک می‌گذارد. اگر `<script>` با همان `SDK_URL` از قبل وجود داشته باشد (مثلاً کارِ `EitaaScript`) دوباره استفاده می‌شود؛ وگرنه یک اسکریپت `async` تزریق می‌کند. `crossOrigin` هرگز ست نمی‌شود، چون سرور رسمی هدر CORS نمی‌دهد. تلاشِ شکست‌خورده یا timeout فراموش می‌شود تا صدای بعدی retry کند.

- **پارامترها:** `nonce` برای CSP؛ `timeoutMs` برای مهلت لود (پیش‌فرض ۱۵ ثانیه).
- **خروجی:** `Promise<EitaaWebApp>`.
- **خطا:** روی سرور یا شکست لود، reject می‌شود (`'[eitaa] …'`).

</div>

```ts
import { loadEitaa } from '@eitaa/webapp-kit';

const webApp = await loadEitaa();
webApp.ready();
```

<div dir="rtl" align="right">

#### `withEitaa`

</div>

```ts
function withEitaa(setup: (webApp: EitaaWebApp) => (() => void) | void): () => void;
```

<div dir="rtl" align="right">

`setup` را با SDK اجرا می‌کند: اگر SDK لود شده باشد **همان لحظه به‌صورت sync** (بدون flicker در navigation)، وگرنه بعد از لود. خروجی یک disposer است که یا setupِ در انتظار را لغو می‌کند یا cleanupِ برگشتی از setup را اجرا می‌کند. شکست لود، قابلیت را خاموش می‌گذارد؛ برای دیدن خطا، `loadEitaa()` را صدا بزنید.

- **پارامتر:** `setup` — تابعی که در صورت نیاز یک cleanup برمی‌گرداند.
- **خروجی:** `() => void` — لغوکننده/پاک‌کننده.

</div>

```ts
import { withEitaa } from '@eitaa/webapp-kit';

const dispose = withEitaa((webApp) => {
  webApp.onEvent('themeChanged', update);
  return () => webApp.offEvent('themeChanged', update);
});
// بعداً:
dispose();
```

<div dir="rtl" align="right">

### 🗂️ رویدادها

#### `onEitaaEvent`

</div>

```ts
function onEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: EitaaEventHandler<K>,
): () => void;
```

<div dir="rtl" align="right">

به یک رویداد SDK گوش می‌دهد و در صورت نیاز منتظر لود SDK می‌ماند. کلیدهای payload در handler شما **camelCase** هستند (مثلاً `buttonId` به‌جای `button_id`). خروجی یک unsubscribe است که حتی پیش از لود SDK هم صدا زدنش بی‌خطر است.

- **پارامترها:** `type` — نام رویداد؛ `handler` — دریافت‌کنندهٔ payload با تایپ دقیق.
- **خروجی:** `() => void` — لغو اشتراک.

جدول کامل رویدادها (۳۶ مورد؛ payloadها در kit به camelCase تبدیل می‌شوند):

| رویداد | payload (camelCase) | توضیح |
| --- | --- | --- |
| `themeChanged` | — | تم تغییر کرد؛ `themeParams`/`colorScheme` را بخوانید |
| `viewportChanged` | `{ isStateStable }` | تغییر اندازه؛ `isStateStable` یعنی پایان تغییر |
| `activated` | — | برنامک فعال/فوکوس شد |
| `deactivated` | — | برنامک غیرفعال/مینیمایز شد |
| `safeAreaChanged` | — | safe area دستگاه تغییر کرد |
| `contentSafeAreaChanged` | — | safe area محتوای ایتا تغییر کرد |
| `mainButtonClicked` | — | دکمهٔ اصلی فشرده شد |
| `secondaryButtonClicked` `[SDK-only]` | — | دکمهٔ ثانویه فشرده شد |
| `backButtonClicked` | — | دکمهٔ بازگشت فشرده شد |
| `settingsButtonClicked` | — | آیتم تنظیمات فشرده شد |
| `popupClosed` | `{ buttonId: string \| null }` | پاپ‌آپ بسته شد؛ `null` یعنی دکمه‌ای فشرده نشد |
| `qrTextReceived` | `{ data: string \| null }` | متن QR خوانده شد |
| `scanQrPopupClosed` | — | اسکنر QR توسط کاربر بسته شد |
| `writeAccessRequested` | `{ status: 'allowed' \| 'cancelled' }` | درخواست دسترسی ارسال تمام شد |
| `contactRequested` | `RequestedContact` | درخواست شماره تمام شد |
| `fullscreenChanged` | — | ورود/خروج از تمام‌صفحه |
| `fullscreenFailed` | `{ error }` | شکست درخواست تمام‌صفحه |
| `homeScreenAdded` | — | به صفحهٔ اصلی اضافه شد |
| `homeScreenChecked` | `{ status: HomeScreenStatus }` | وضعیت صفحهٔ اصلی بررسی شد |
| `speakerChanged` `[SDK-only]` | — | خروجی صدا جابه‌جا شد |
| `speakerFailed` `[SDK-only]` | `{ error }` | شکست تغییر بلندگو |
| `fileDownloadRequested` `[SDK-only]` | `{ status: 'downloading' \| 'cancelled' }` | درخواست دانلود تمام شد |
| `biometricManagerUpdated` `[SDK-only]` | — | وضعیت بیومتریک به‌روز شد |
| `biometricAuthRequested` `[SDK-only]` | `{ isAuthenticated, biometricToken? }` | احراز بیومتریک تمام شد |
| `biometricTokenUpdated` `[SDK-only]` | `{ isUpdated }` | توکن بیومتریک ذخیره/حذف شد |
| `accelerometerStarted` `[SDK-only]` | — | شتاب‌سنج شروع شد |
| `accelerometerStopped` `[SDK-only]` | — | شتاب‌سنج متوقف شد |
| `accelerometerChanged` `[SDK-only]` | — | دادهٔ شتاب‌سنج تغییر کرد |
| `accelerometerFailed` `[SDK-only]` | `{ error }` | خطای شتاب‌سنج |
| `deviceOrientationStarted` `[SDK-only]` | — | جهت‌یاب شروع شد |
| `deviceOrientationStopped` `[SDK-only]` | — | جهت‌یاب متوقف شد |
| `deviceOrientationChanged` `[SDK-only]` | — | دادهٔ جهت‌یاب تغییر کرد |
| `deviceOrientationFailed` `[SDK-only]` | `{ error }` | خطای جهت‌یاب |
| `gyroscopeStarted` `[SDK-only]` | — | ژیروسکوپ شروع شد |
| `gyroscopeStopped` `[SDK-only]` | — | ژیروسکوپ متوقف شد |
| `gyroscopeChanged` `[SDK-only]` | — | دادهٔ ژیروسکوپ تغییر کرد |
| `gyroscopeFailed` `[SDK-only]` | `{ error }` | خطای ژیروسکوپ |

</div>

```ts
import { onEitaaEvent } from '@eitaa/webapp-kit';

const off = onEitaaEvent('popupClosed', ({ buttonId }) => {
  console.log('Pressed:', buttonId); // string | null
});
off();
```

<div dir="rtl" align="right">

### 🪟 پنجره و چرخهٔ حیات

#### `eitaaReady`

</div>

```ts
function eitaaReady(): void;
```

<div dir="rtl" align="right">

placeholder لودینگ ایتا را مخفی می‌کند. وقتی اولین UI معنادار شما آمادهٔ نمایش است صدایش بزنید.

</div>

#### `eitaaExpand`

</div>

```ts
function eitaaExpand(): void;
```

<div dir="rtl" align="right">

برنامک را به حداکثر ارتفاع گسترش می‌دهد.

</div>

#### `eitaaClose`

</div>

```ts
function eitaaClose(options?: CloseOptions): void;

interface CloseOptions {
  returnBack?: boolean; // [SDK-only] بازگشت به activity قبلی پس از بستن
}
```

<div dir="rtl" align="right">

برنامک را می‌بندد. `returnBack` فقط در سورس SDK است و در سایت مستندات نیامده.

</div>

#### `eitaaSetHeaderColor`

</div>

```ts
function eitaaSetHeaderColor(color: string): void;
```

<div dir="rtl" align="right">

رنگ هدر را تنظیم می‌کند: `#RRGGBB` یا `bg_color` یا `secondary_bg_color`.

</div>

#### `eitaaSetBackgroundColor`

</div>

```ts
function eitaaSetBackgroundColor(color: string): void;
```

<div dir="rtl" align="right">

رنگ پس‌زمینه را تنظیم می‌کند: `#RRGGBB` یا `bg_color` یا `secondary_bg_color`.

</div>

#### `eitaaSetBottomBarColor`

</div>

```ts
function eitaaSetBottomBarColor(color: string): void;
```

<div dir="rtl" align="right">

رنگ نوار پایین را تنظیم می‌کند: `#RRGGBB` یا `bg_color` یا `secondary_bg_color`.

</div>

#### `eitaaSetClosingConfirmation`

</div>

```ts
function eitaaSetClosingConfirmation(isEnabled: boolean): void;
```

<div dir="rtl" align="right">

پرامپت «مطمئنید می‌خواهید ببندید؟» را روشن/خاموش می‌کند.

</div>

#### `eitaaSetVerticalSwipes`

</div>

```ts
function eitaaSetVerticalSwipes(isEnabled: boolean): void;
```

<div dir="rtl" align="right">

بستن/مینیمایز با سوایپ عمودی را روشن/خاموش می‌کند. SDK خودش در ابتدا خاموشش می‌کند.

</div>

#### `eitaaSetWindowSecure`

</div>

```ts
function eitaaSetWindowSecure(isEnabled: boolean): void;
```

<div dir="rtl" align="right">

جلوگیری از اسکرین‌شات/ضبط صفحه را روشن/خاموش می‌کند.

</div>

#### `eitaaSetOrientationLock`

</div>

```ts
function eitaaSetOrientationLock(isLocked: boolean): void;
```

<div dir="rtl" align="right">

قفل چرخش صفحه را روشن/خاموش می‌کند.

</div>

#### `eitaaSetFullscreen`

</div>

```ts
function eitaaSetFullscreen(isFullscreen: boolean): void;
```

<div dir="rtl" align="right">

ورود/خروج از حالت تمام‌صفحه. **نیازمند SDK ‎`>= 1.3`**. نتیجه به‌صورت رویدادهای `fullscreenChanged` / `fullscreenFailed` می‌رسد.

</div>

#### `eitaaToggleSpeaker`

</div>

```ts
function eitaaToggleSpeaker(): void;
```

<div dir="rtl" align="right">

جابه‌جایی خروجی صدا بین بلندگو و earpiece. **نیازمند SDK ‎`>= 1.6`**.

</div>

#### `eitaaAddToHomeScreen`

</div>

```ts
function eitaaAddToHomeScreen(): void;
```

<div dir="rtl" align="right">

درخواست افزودن میان‌بر برنامک به صفحهٔ اصلی دستگاه. **نیازمند SDK ‎`>= 1.3`**.

</div>

### 🔘 دکمه‌ها

#### `eitaaSetButton`

</div>

```ts
type BottomButtonName = 'MainButton' | 'SecondaryButton';

function eitaaSetButton(name: BottomButtonName, params: BottomButtonParams): void;

interface BottomButtonParams {
  text?: string;                              // ۱ تا ۶۴ کاراکتر
  color?: string | false | null;              // #RRGGBB؛ false/null = رنگ پیش‌فرض تم
  textColor?: string | false | null;          // #RRGGBB؛ false/null = رنگ پیش‌فرض تم
  isActive?: boolean;                         // قابل کلیک بودن
  isVisible?: boolean;                        // نمایش؛ نیازمند text غیرخالی
  position?: 'left' | 'right' | 'top' | 'bottom'; // فقط دکمهٔ ثانویه
  hasShineEffect?: boolean;                   // افکت درخشش؛ فقط ثانویه
}
```

<div dir="rtl" align="right">

پارامترهای camelCase را روی دکمهٔ پایین اعمال می‌کند. فیلدهای `undefined` دست‌نخورده می‌مانند. متدهایی به نام `setColor`/`setTextColor` در SDK وجود ندارند؛ همه‌چیز با `setParams` انجام می‌شود.

- **پارامترها:** `name` — کدام دکمه؛ `params` — جدول بالا.

</div>

#### `eitaaSetButtonLoading`

</div>

```ts
function eitaaSetButtonLoading(name: BottomButtonName, isLoading: boolean): void;
```

<div dir="rtl" align="right">

اسپینر لودینگ دکمه را نشان/پنهان می‌کند (`showProgress`/`hideProgress`).

</div>

### 💬 پاپ‌آپ‌ها

#### `eitaaShowAlert`

</div>

```ts
function eitaaShowAlert(message: string): Promise<void>;
```

<div dir="rtl" align="right">

هشدار سادهٔ native. وقتی بسته شد resolve می‌شود. خارج از ایتا فوراً resolve می‌شود.

</div>

#### `eitaaShowConfirm`

</div>

```ts
function eitaaShowConfirm(message: string): Promise<boolean>;
```

<div dir="rtl" align="right">

تأیید سادهٔ native. اگر کاربر تأیید کند `true`، وگرنه `false`. خارج از ایتا `false`.

</div>

#### `eitaaShowPopup`

</div>

```ts
function eitaaShowPopup(params: PopupParams): Promise<string | undefined>;

interface PopupParams {
  title?: string;          // ۰ تا ۶۴ کاراکتر
  message: string;         // ۱ تا ۲۵۶ کاراکتر — الزامی
  buttons?: PopupButton[]; // ۱ تا ۳ دکمه؛ پیش‌فرض [{ type: 'close' }]
}

interface PopupButton {
  id?: string;   // ۰ تا ۶۴ کاراکتر؛ در callback و popupClosed برمی‌گردد
  type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive';
  text?: string; // برای 'default' و 'destructive' الزامی؛ برای بقیه نادیده گرفته می‌شود
}
```

<div dir="rtl" align="right">

پاپ‌آپ native با چند دکمه. خروجی، `id` دکمهٔ فشرده‌شده یا `undefined` اگر بسته شد. مقادیر نامعتبر باعث throw شدن خودِ SDK می‌شوند.

</div>

```ts
const buttonId = await eitaaShowPopup({
  title: 'تایید عملیات',
  message: 'آیا مطمئن هستید؟',
  buttons: [
    { id: 'confirm', type: 'default', text: 'تایید' },
    { id: 'cancel', type: 'cancel' },
  ],
});
if (buttonId === 'confirm') console.log('کاربر تایید کرد');
```

<div dir="rtl" align="right">

#### `eitaaShowScanQrPopup`

</div>

```ts
function eitaaShowScanQrPopup(
  params: ScanQrPopupParams,
  onScan: (data: string | null) => boolean | void,
): void;

interface ScanQrPopupParams {
  text?: string; // متن زیر عنوان «اسکن QR» — ۰ تا ۶۴ کاراکتر
}
```

<div dir="rtl" align="right">

اسکنر QR را باز می‌کند. چون یک جلسه می‌تواند چند اسکن تحویل دهد، callback-based نگه داشته شده؛ اگر از `onScan` مقدار `true` برگردانید، اسکنر بسته می‌شود. `data` وقتی payload غایب باشد `null` است.

</div>

#### `eitaaCloseScanQrPopup`

</div>

```ts
function eitaaCloseScanQrPopup(): void;
```

<div dir="rtl" align="right">

اسکنر QR را می‌بندد.

</div>

### 📳 بازخورد لمسی

#### `eitaaHapticImpact`

</div>

```ts
type HapticImpactStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';

function eitaaHapticImpact(style?: HapticImpactStyle): void; // پیش‌فرض 'medium'
```

<div dir="rtl" align="right">

بازخورد ضربه. مقدار نامعتبر باعث throw شدن SDK می‌شود.

</div>

#### `eitaaHapticNotification`

</div>

```ts
type HapticNotificationType = 'error' | 'success' | 'warning';

function eitaaHapticNotification(type: HapticNotificationType): void;
```

<div dir="rtl" align="right">

بازخورد اعلان (موفقیت/خطا/هشدار).

</div>

#### `eitaaHapticSelection`

</div>

```ts
function eitaaHapticSelection(): void;
```

<div dir="rtl" align="right">

بازخورد تغییر انتخاب. فقط هنگام **تغییر** انتخاب (مثلاً اسکرول یک picker) استفاده کنید، نه هنگام تأیید آن.

</div>

### 🔗 لینک، دانلود و اشتراک‌گذاری

#### `eitaaOpenLink`

</div>

```ts
function eitaaOpenLink(url: string, options?: OpenLinkOptions): void;

interface OpenLinkOptions {
  tryInstantView?: boolean; // تلاش برای Instant View
  tryBrowser?: boolean;     // تلاش برای مرورگر خارجی — نیازمند SDK >= 1.3
}
```

<div dir="rtl" align="right">

لینک خارجی را باز می‌کند. **درگاه پرداخت الزاماً باید با این تابع و `tryBrowser: true` و در پاسخ به تعامل کاربر باز شود.**

</div>

#### `eitaaOpenEitaaLink`

</div>

```ts
function eitaaOpenEitaaLink(url: string, options?: OpenEitaaLinkOptions): void;

interface OpenEitaaLinkOptions {
  forceRequest?: boolean; // [SDK-only] اجبار به باز کردن با request
}
```

<div dir="rtl" align="right">

لینک `eitaa.com` را داخل خود ایتا باز می‌کند.

</div>

#### `eitaaDownloadFile`

</div>

```ts
function eitaaDownloadFile(params: DownloadFileParams): Promise<boolean>;

interface DownloadFileParams {
  url: string;      // HTTPS — الزامی
  fileName: string; // نام فایل با پسوند — الزامی
}
```

<div dir="rtl" align="right">

درخواست دانلود فایل. **نیازمند SDK ‎`>= 1.4`**. وقتی دانلود شروع شود `true` resolve می‌شود؛ خارج از ایتا `false`.

</div>

#### `buildEitaaShareUrl`

</div>

```ts
function buildEitaaShareUrl(url: string, text?: string): string;
```

<div dir="rtl" align="right">

لینک اشتراک‌گذاری را به‌صورت **خالص و SSR-safe** می‌سازد. خروجی: `https://eitaa.com/share/url?url=…&text=…`.

</div>

#### `eitaaShare`

</div>

```ts
function eitaaShare(url: string, text?: string): void;
```

<div dir="rtl" align="right">

دیالوگ اشتراک را باز می‌کند. برای اشتراک **متن فقط**، خودِ متن را به‌جای `url` بدهید.

</div>

```ts
eitaaShare('سلام! این یک پیام از برنامک من است.');
eitaaShare('https://example.com/product/123', 'این محصول را ببینید:');
```

<div dir="rtl" align="right">

#### `buildEitaaAppLink`

</div>

```ts
function buildEitaaAppLink(options: EitaaAppLinkOptions): string;

interface EitaaAppLinkOptions {
  username: string;    // نام کاربری برنامک بدون @
  shortName?: string;  // نام کوتاه مینی‌اپ
  startParam?: string; // به‌صورت startParam به برنامک می‌رسد
  buttonText?: string; // برچسب دکمهٔ شیشه‌ای
}
```

<div dir="rtl" align="right">

دیپ‌لینک برنامک/مینی‌اپ را با دکمهٔ شیشه‌ای (`btn`) و دادهٔ ورودی (`startapp`) می‌سازد. خالص و SSR-safe.

</div>

```ts
const link = buildEitaaAppLink({
  username: 'store_app',
  shortName: 'app',
  startParam: 'product_123',
  buttonText: 'باز کردن',
});
// → https://eitaa.com/store_app/app?startapp=product_123&btn=...
```

<div dir="rtl" align="right">

#### `getEitaaStartParam`

</div>

```ts
function getEitaaStartParam(): string | undefined;
```

<div dir="rtl" align="right">

پارامتر ورودیِ دیپ‌لینک. اول از `initDataUnsafe.start_param` می‌خواند و اگر نبود، به `?tgWebAppStartParam=` در URL برمی‌گردد.

</div>

### 🔐 دسترسی‌ها

#### `eitaaRequestWriteAccess`

</div>

```ts
function eitaaRequestWriteAccess(): Promise<boolean>;
```

<div dir="rtl" align="right">

از کاربر می‌خواهد اجازه دهد برنامک به او پیام بدهد. خارج از ایتا `false`.

</div>

#### `eitaaRequestContact`

</div>

```ts
function eitaaRequestContact(): Promise<ContactResult>;

interface ContactResult {
  isShared: boolean;
  contact?: RequestedContact; // response را در سرور اعتبارسنجی کنید
}
```

<div dir="rtl" align="right">

شمارهٔ تلفن کاربر را درخواست می‌کند. **از آن به‌عنوان تنها عامل ورود استفاده نکنید.** `contact.response`.raw امضاشده است و باید مثل `initData` در سرور اعتبارسنجی شود؛ به `responseUnsafe` هرگز اعتماد نکنید.

</div>

#### `eitaaCheckHomeScreenStatus`

</div>

```ts
type HomeScreenStatus = 'unsupported' | 'unknown' | 'added' | 'missed';

function eitaaCheckHomeScreenStatus(): Promise<HomeScreenStatus>;
```

<div dir="rtl" align="right">

وضعیت میان‌بر صفحهٔ اصلی را بررسی می‌کند. **نیازمند SDK ‎`>= 1.3`**. خارج از ایتا `'unsupported'`.

</div>

#### `eitaaInvokeCustomMethod`

</div>

```ts
function eitaaInvokeCustomMethod(
  method: string,
  params?: Record<string, unknown>,
): Promise<unknown>;
```

<div dir="rtl" align="right">

یک متد سفارشیِ سمت سرور را صدا می‌زند. `[SDK-only]` — در مستندات عمومی نیست. با رشتهٔ خطای SDK reject می‌شود؛ خارج از ایتا `undefined` resolve می‌شود.

</div>

### 🧭 سنسورها

#### `watchEitaaAccelerometer`

</div>

```ts
interface MotionReading { x: number; y: number; z: number }

function watchEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  options?: AccelerometerOptions,
): () => void;

interface AccelerometerOptions {
  refreshRate?: number; // ۲۰ تا ۱۰۰۰ میلی‌ثانیه — پیش‌فرض ۱۰۰۰
}
```

<div dir="rtl" align="right">

شتاب‌سنج را دنبال می‌کند (m/s²). **نیازمند SDK ‎`>= 1.3`**. سنسور مشترک است: گزینه‌های اولین watcher تا وقتی همهٔ watcherها متوقف شوند اعمال می‌شود. مقادیر `null` تا اولین خواندن فیلتر می‌شوند. خروجی یک stop است.

</div>

#### `watchEitaaGyroscope`

</div>

```ts
function watchEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  options?: GyroscopeOptions,
): () => void;

interface GyroscopeOptions {
  refreshRate?: number; // ۲۰ تا ۱۰۰۰ میلی‌ثانیه — پیش‌فرض ۱۰۰۰
}
```

<div dir="rtl" align="right">

ژیروسکوپ را دنبال می‌کند (rad/s). همان قواعد سنسورهای مشترک. **نیازمند SDK ‎`>= 1.3`**.

</div>

#### `watchEitaaDeviceOrientation`

</div>

```ts
interface OrientationReading {
  isAbsolute: boolean;
  alpha: number; // رادیان حول Z
  beta: number;  // رادیان حول X
  gamma: number; // رادیان حول Y
}

function watchEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  options?: DeviceOrientationOptions,
): () => void;

interface DeviceOrientationOptions {
  refreshRate?: number;   // ۲۰ تا ۱۰۰۰ میلی‌ثانیه — پیش‌فرض ۱۰۰۰
  needAbsolute?: boolean; // جهت مطلق نسبت به شمال مغناطیسی — پیش‌فرض false
}
```

<div dir="rtl" align="right">

جهت دستگاه را دنبال می‌کند (رادیان). حتی اگر `needAbsolute: true` بدهید، `isAbsolute` را در خواندن‌ها چک کنید. **نیازمند SDK ‎`>= 1.3`**.

</div>

### 🫆 بیومتریک

> فقط **اندروید**، **SDK ‎`>= 1.6`**. اول `eitaaInitBiometric` را صدا بزنید.

#### `eitaaInitBiometric`

</div>

```ts
interface BiometricState {
  isInited: boolean;
  isBiometricAvailable: boolean;
  biometricType: 'unknown' | 'finger' | 'face';
  isAccessRequested: boolean;
  isAccessGranted: boolean;
  isBiometricTokenSaved: boolean;
  deviceId: string;
}

function eitaaInitBiometric(): Promise<BiometricState | undefined>;
```

<div dir="rtl" align="right">

manager را مقداردهی اولیه می‌کند و وضعیتش را resolve می‌کند؛ اگر پشتیبانی نشود `undefined`. چون SDK برای managerِ از قبل init شده دوباره callback نمی‌دهد، kit خودش وضعیت را می‌خواند.

</div>

#### `eitaaRequestBiometricAccess`

</div>

```ts
function eitaaRequestBiometricAccess(reason?: string): Promise<boolean>;
```

<div dir="rtl" align="right">

درخواست دسترسی بیومتریک. `reason` در پاپ‌آپ نمایش داده می‌شود (حداکثر ۱۲۸ کاراکتر؛ بیشتر باعث throw شدن SDK می‌شود).

</div>

#### `eitaaAuthenticateBiometric`

</div>

```ts
interface BiometricAuthResult {
  isAuthenticated: boolean;
  token?: string; // توکن ذخیره‌شده در صورت موفقیت
}

function eitaaAuthenticateBiometric(reason?: string): Promise<BiometricAuthResult>;
```

<div dir="rtl" align="right">

احراز هویت با اثر انگشت/چهره. در شکست، `token` غایب است.

</div>

#### `eitaaUpdateBiometricToken`

</div>

```ts
function eitaaUpdateBiometricToken(token: string): Promise<boolean>;
```

<div dir="rtl" align="right">

توکن را در secure storage ذخیره می‌کند (حداکثر ۱۰۲۴ کاراکتر)؛ رشتهٔ خالی آن را حذف می‌کند.

</div>

#### `eitaaOpenBiometricSettings`

</div>

```ts
function eitaaOpenBiometricSettings(): void;
```

<div dir="rtl" align="right">

تنظیمات دسترسی بیومتریک را باز می‌کند. **فقط در پاسخ مستقیم به تعامل کاربر** (مثلاً کلیک) صدا بزنید.

</div>

### 📌 ثابت‌ها

#### `SDK_URL`

</div>

```ts
const SDK_URL = 'https://developer.eitaa.com/eitaa-web-app.js';
```

<div dir="rtl" align="right">

آدرس رسمی اسکریپت SDK. همیشه از همین‌جا لود کنید؛ هرگز self-host یا باندل نکنید.

</div>

### 🏷️ تایپ‌های عمومی

همهٔ تایپ‌های رسمی `@eitaa/webapp-types` از ریشهٔ پکیج 재-export می‌شوند و تایپ‌های camelCase مخصوص kit هم کنارشان هستند:

| تایپ | توضیح |
| --- | --- |
| `EitaaWebApp` | خودِ کنترلر SDK |
| `WebAppUser` | کاربر با کلیدهای camelCase (`firstName`, `lastName`, `languageCode`, `allowsWriteToPm`) |
| `WebAppInitData` | init data با کلیدهای camelCase (`authDate`, `queryId`, `chatType`, `chatInstance`, `startParam`, `deviceId`, `hash`) |
| `ThemeParams` | ۱۵ کلید رنگ با نام camelCase (`bgColor`, `buttonColor`, …) |
| `SafeAreaInset` | `top`/`bottom`/`left`/`right` |
| `PopupParams` / `PopupButton` / `ScanQrPopupParams` | پاپ‌آپ و اسکنر QR |
| `OpenLinkOptions` / `OpenEitaaLinkOptions` / `CloseOptions` / `DownloadFileParams` | لینک و دانلود |
| `BottomButtonParams` / `BottomButtonName` | دکمه‌های پایین |
| `AccelerometerOptions` / `GyroscopeOptions` / `DeviceOrientationOptions` | گزینه‌های سنسور |
| `MotionReading` / `OrientationReading` | خواندن سنسور |
| `BiometricState` / `BiometricAuthResult` | بیومتریک |
| `ContactResult` / `RequestedContact` | دسترسی شماره |
| `HomeScreenStatus` / `HapticImpactStyle` / `HapticNotificationType` | unionهای رسمی |
| `WebAppEventType` / `EitaaEventPayload<K>` / `EitaaEventHandler<K>` | رویدادها با payload camelCase |
| `LoadEitaaOptions` / `EitaaAppLinkOptions` | گزینه‌های لودر و دیپ‌لینک |

</div>

---

<div dir="rtl" align="right">

## ⚛️ مرجع کامل هوک‌ها (`@eitaa/webapp-kit/react`)

همهٔ هوک‌ها `'use client'` هستند، بر پایهٔ `useSyncExternalStore` با کش module-level کار می‌کنند، بین mount/unmount و routeهای Next داده را نگه می‌دارند و در SSR/hydration امن‌اند. هوک‌های رویداد/سنسور **صفر re-render** دارند.

#### `EitaaScript`

</div>

```tsx
function EitaaScript(props: { nonce?: string }): null;
```

<div dir="rtl" align="right">

کامپوننتی که هیچ‌چیز رندر نمی‌کند و SDK را در earliest حد ممکن و بدون block کردن پارس/hydration لود می‌کند: `preconnect` به origin رسمی + `preinit` خودِ اسکریپت (async، اولویت بالا). در Server Components، SSR و React خالص کار می‌کند. در Next یک‌بار در root layout (یا `_app`) رندر کنید و `suppressHydrationWarning` را روی `<html>` بگذارید.

- **پارامتر:** `nonce` — برای CSP.

</div>

#### `useEitaa`

</div>

```ts
function useEitaa(): EitaaWebApp | undefined;
```

<div dir="rtl" align="right">

خودِ نمونهٔ SDK؛ تا پیش از لود `undefined`. وقتی لود شد، یک‌بار به‌روز می‌شود.

</div>

#### `useEitaaAvailable`

</div>

```ts
function useEitaaAvailable(): boolean;
```

<div dir="rtl" align="right">

آیا داخل کلاینت واقعی ایتا هستیم؟ تا وقتی مشخص نشده `false`.

</div>

#### `useEitaaActive`

</div>

```ts
function useEitaaActive(): boolean;
```

<div dir="rtl" align="right">

آیا برنامک فوکوس دارد؟ برای توقف کارها هنگام مینیمایز مفید است. پیش‌فرض `true`.

</div>

#### `useEitaaFullscreen`

</div>

```ts
function useEitaaFullscreen(): boolean;
```

<div dir="rtl" align="right">

آیا برنامک تمام‌صفحه است؟ با رویداد `fullscreenChanged` به‌روز می‌شود. پیش‌فرض `false`.

</div>

#### `useEitaaColorScheme`

</div>

```ts
function useEitaaColorScheme(): 'light' | 'dark';
```

<div dir="rtl" align="right">

طرح رنگ فعلی؛ تا پیش از لود `'light'`. برای استایل‌دهی، متغیرهای CSS خود SDK را ترجیح دهید.

</div>

#### `useEitaaTheme`

</div>

```ts
function useEitaaTheme(): ThemeParams;
```

<div dir="rtl" align="right">

رنگ‌های تم با کلیدهای camelCase (`bgColor`, `buttonTextColor`, …). با `themeChanged` به‌روز می‌شود و تا وقتی رنگی واقعاً عوض نشده re-render نمی‌کند.

</div>

#### `useEitaaViewport`

</div>

```ts
interface EitaaViewport {
  height: number;
  stableHeight: number;
  isExpanded: boolean;
}

function useEitaaViewport(): EitaaViewport;
```

<div dir="rtl" align="right">

اندازهٔ viewport. هنگام drag پیوسته تغییر می‌کند؛ **برای layout فقط** از متغیرهای CSS خود SDK (`--tg-viewport-height` / `--tg-viewport-stable-height`) استفاده کنید تا صفر re-render داشته باشید. برای layout از هوک استفاده نکنید.

</div>

#### `useEitaaSafeArea`

</div>

```ts
function useEitaaSafeArea(): SafeAreaInset;
```

<div dir="rtl" align="right">

insetهای safe area دستگاه (notch، نوارهای سیستم). با `safeAreaChanged` به‌روز می‌شود. پیش‌فرض همه صفر.

</div>

#### `useEitaaContentSafeArea`

</div>

```ts
function useEitaaContentSafeArea(): SafeAreaInset;
```

<div dir="rtl" align="right">

insetهایی که از UI خودِ ایتا فاصله می‌گیرند. با `contentSafeAreaChanged` به‌روز می‌شود.

</div>

#### `useEitaaInitData`

</div>

```ts
interface EitaaInitData {
  initData: string;              // رشتهٔ خام امضاشده — به سرور بفرستید
  initDataUnsafe: WebAppInitData; // فقط برای نمایش
  user: WebAppInitData['user'];
}

function useEitaaInitData(): EitaaInitData | undefined;
```

<div dir="rtl" align="right">

دادهٔ ورودی، یک‌بار در هر session خوانده می‌شود. `authDate` به number تبدیل شده است. **هرگز از `initDataUnsafe` برای احراز هویت استفاده نکنید**؛ `initData` را با `/server` اعتبارسنجی کنید.

</div>

#### `useEitaaStartParam`

</div>

```ts
function useEitaaStartParam(): string | undefined;
```

<div dir="rtl" align="right">

پارامتر ورودیِ دیپ‌لینک. حتی در وب خالص (بدون SDK) هم `?tgWebAppStartParam=` را می‌بیند و وقتی SDK لود شد به مقدار SDK ارتقا می‌دهد.

</div>

#### `useEitaaReady`

</div>

```ts
function useEitaaReady(options?: { expand?: boolean }): void;
```

<div dir="rtl" align="right">

به‌محض mount و لود SDK، `ready()` و به‌صورت پیش‌فرض `expand()` را صدا می‌زند. در کامپوننتی بگذارید که اولین UI معنادار شما را رندر می‌کند.

- **پارامتر:** `expand` — پیش‌فرض `true`.

</div>

#### `useEitaaEvent`

</div>

```ts
function useEitaaEvent<K extends WebAppEventType>(
  type: K,
  handler: EitaaEventHandler<K>,
): void;
```

<div dir="rtl" align="right">

برای طول عمر کامپوننت گوش می‌دهد، **بدون ایجاد re-render**. با `useEffectEvent`، handler همیشه props/state تازه را می‌بیند و تغییرش هرگز resubscribe نمی‌کند. آپدیت‌های سنگین state را داخل `startTransition` بگذارید.

</div>

```tsx
useEitaaEvent('mainButtonClicked', () => submit());
```

<div dir="rtl" align="right">

#### `useEitaaAction`

</div>

```ts
function useEitaaAction<A extends unknown[], R>(
  action: (...args: A) => Promise<R>,
): [run: (...args: A) => Promise<R>, isPending: boolean];
```

<div dir="rtl" align="right">

یک اکشن async را داخل transition اجرا می‌کند و وضعیت pending آن را بیرون می‌دهد (async Actions در React 19). خطاها promise برگشتی را reject می‌کنند. آپدیت‌های state بعد از `await` در کد خودتان، `startTransition` جدا می‌خواهند.

</div>

```tsx
const [confirm, isPending] = useEitaaAction(eitaaShowConfirm);
const ok = await confirm('حذف شود؟');
```

<div dir="rtl" align="right">

#### `useEitaaMainButton`

</div>

```ts
interface BottomButtonOptions extends BottomButtonParams {
  isLoading?: boolean; // پیش‌فرض false — اسپینر + بلاک کلیک
  onClick?: () => void;
}

function useEitaaMainButton(options?: BottomButtonOptions): void;
```

<div dir="rtl" align="right">

دکمهٔ اصلی را به‌صورت declarative تا وقتی mount است کنترل می‌کند. listener در طول mount ثبت می‌شود و در unmount دکمه hide می‌شود؛ پارامترهای تغییریافته بدون flickerِ hide/show در جا اعمال می‌شوند. **در هر صفحه یک owner داشته باشید.**

</div>

```tsx
useEitaaMainButton({ text: 'پرداخت', isLoading: isPending, onClick: pay });
```

<div dir="rtl" align="right">

#### `useEitaaSecondaryButton`

</div>

```ts
function useEitaaSecondaryButton(options?: BottomButtonOptions): void;
```

<div dir="rtl" align="right">

همان رفتار برای دکمهٔ ثانویه. `position` و `hasShineEffect` فقط برای همین دکمه معنا دارند.

</div>

#### `useEitaaBackButton`

</div>

```ts
function useEitaaBackButton(onClick?: () => void, isVisible?: boolean): void;
```

<div dir="rtl" align="right">

دکمهٔ بازگشت هدر را تا وقتی mount است نشان می‌دهد (پیش‌فرض `isVisible = true`). **در صفحهٔ اصلی استفاده نکنید** تا ناوبری بازگشت دستگاه درست بماند. با مرجع‌شماری، رفتن یک کامپوننت دکمه را برای بقیه خاموش نمی‌کند.

</div>

#### `useEitaaSettingsButton`

</div>

```ts
function useEitaaSettingsButton(onClick?: () => void, isVisible?: boolean): void;
```

<div dir="rtl" align="right">

آیتم تنظیمات را در منوی context (سه‌نقطه) تا وقتی mount است نشان می‌دهد.

</div>

#### `useEitaaAccelerometer`

</div>

```ts
interface MotionSensorOptions {
  refreshRate?: number; // ۲۰ تا ۱۰۰۰ میلی‌ثانیه — پیش‌فرض ۱۰۰۰
  isEnabled?: boolean;  // پیش‌فرض true
}

function useEitaaAccelerometer(
  onChange: (reading: MotionReading) => void,
  options?: MotionSensorOptions,
): void;
```

<div dir="rtl" align="right">

خواندن‌ها را به callback می‌دهد؛ **خود هوک هرگز re-render نمی‌کند**. تغییر callback باعث resubscribe نمی‌شود. **نیازمند SDK ‎`>= 1.3`**.

</div>

#### `useEitaaGyroscope`

</div>

```ts
function useEitaaGyroscope(
  onChange: (reading: MotionReading) => void,
  options?: MotionSensorOptions,
): void;
```

<div dir="rtl" align="right">

همان رفتار برای ژیروسکوپ. **نیازمند SDK ‎`>= 1.3`**.

</div>

#### `useEitaaDeviceOrientation`

</div>

```ts
function useEitaaDeviceOrientation(
  onChange: (reading: OrientationReading) => void,
  options?: DeviceOrientationOptions & { isEnabled?: boolean },
): void;
```

<div dir="rtl" align="right">

همان رفتار برای جهت دستگاه؛ `needAbsolute` را هم می‌پذیرد. **نیازمند SDK ‎`>= 1.3`**.

</div>

---

<div dir="rtl" align="right">

## 🖥️ مرجع کامل سرور (`@eitaa/webapp-kit/server`)

فقط سمت سرور — توکن شما در این فراخوانی‌ها حمل می‌شود. روی Web Crypto کار می‌کند (Node ‎20.19+‎، Bun، edge) و هیچ `node:` import ندارد.

#### `validateEitaaInitData`

</div>

```ts
interface ValidateInitDataOptions {
  maxAgeSeconds?: number; // پیش‌فرض 3600؛ Infinity برای غیرفعال کردن
  useBun?: boolean;       // پیش‌فرض false — مسیر native با Bun.CryptoHasher
}

function validateEitaaInitData(
  initData: string,
  token: string,
  options?: ValidateInitDataOptions,
): Promise<WebAppInitData | null>;
```

<div dir="rtl" align="right">

امضا و تازگی `initData` را بررسی می‌کند و آن را با کلیدهای camelCase parse‌شده برمی‌گرداند؛ برای هر چیز نامعتبر `null`. الگوریتم: `HMAC_SHA256(key="WebAppData", msg=token)` → secret؛ سپس `HMAC_SHA256(secret, checkString)` که checkString از جفت‌های `key=value` مرتب‌شده با `\n` ساخته می‌شود (بدون `hash`). مقایسه **constant-time** است (`crypto.subtle.verify` یا XOR دستی در مسیر Bun). تازگی `auth_date` با ۶۰ ثانیه clock-skew بررسی می‌شود.

- **پارامترها:** `initData` — رشتهٔ خام؛ `token` — توکن بات؛ `maxAgeSeconds` — حداکثر سن؛ `useBun` — مسیر سریع‌ترِ sync با `Bun.CryptoHasher` فقط وقتی روی Bun هستید (در Node/edge/مرورگر نادیده گرفته می‌شود و هرگز throw نمی‌کند).
- **خروجی:** `Promise<WebAppInitData | null>`.
- **نکته:** احراز هویت ≠ مجوز؛ دسترسی `user.id` را جداگانه چک کنید.

</div>

```ts
const data = await validateEitaaInitData(initData, process.env.EITAA_BOT_TOKEN!, {
  maxAgeSeconds: 3600,
});
if (!data?.user) return Response.json({ error: 'Invalid' }, { status: 401 });
```

<div dir="rtl" align="right">

#### `verifyEitaaHash`

</div>

```ts
interface VerifyEitaaHashParams {
  token: string;
  hash: string;
  ip: string;          // IP کاربر نهایی
  timeoutMs?: number;  // پیش‌فرض 10000
}

function verifyEitaaHash(params: VerifyEitaaHashParams): Promise<boolean>;
```

<div dir="rtl" align="right">

بررسی آنلاینِ اختیاری (یک‌بارمصرف، کوتاه‌مدت پس از ساخت، rate-limited). اعتبارسنجی محلی با `validateEitaaInitData` همچنان بررسی اصلی است. خطای شبکه و timeout reject می‌شوند.

</div>

#### `sendEitaaMessage`

</div>

```ts
interface SendEitaaMessageParams {
  token: string;
  chatId: number | string;
  text: string;
  timeoutMs?: number; // پیش‌فرض 10000
}

function sendEitaaMessage(params: SendEitaaMessageParams): Promise<boolean>;
```

<div dir="rtl" align="right">

به کاربری که دسترسی ارسال داده پیام می‌فرستد (API اپ ایتا). خطای شبکه و timeout reject می‌شوند؛ خطای API یعنی `false`.

</div>

#### `sendEitaayarMessage`

</div>

```ts
interface EitaayarSendOptions {
  title?: string;               // عنوان فقط برای پنل (جست‌وجو/لیست پیام)
  disableNotification?: boolean; // ارسال بی‌صدا
  replyToMessageId?: number;    // پاسخ به پیام مشخص
  date?: number;                // زمان‌بندی (Unix seconds, UTC)
  pin?: boolean;                // پین کردن پس از ارسال
  viewCountForDelete?: number;  // حذف خودکار پس از این تعداد بازدید
}

interface SendEitaayarMessageParams extends EitaayarSendOptions {
  token: string;            // توکن پنل eitaayar.ir
  chatId: number | string;  // id کانال/گروه یا username بدون @
  text: string;
  timeoutMs?: number;       // پیش‌فرض 10000
}

function sendEitaayarMessage(params: SendEitaayarMessageParams): Promise<boolean>;
```

<div dir="rtl" align="right">

پیام متنی به کانال/گروه از طریق **API پنل Eitaayar** (`/api/TOKEN/sendMessage`). برخلاف `sendEitaaMessage`، اینجا توکن پنل است و مقصد کانال/گروه است نه کاربر اپ. کلیدهای wire طبق PDF رسمی هستند؛ `viewCountForDelete` در wire همان camelCase می‌ماند. خطای API یعنی `false`؛ خطای شبکه/timeout reject.

</div>

```ts
await sendEitaayarMessage({ token, chatId: 'my_channel', text: 'سلام!', pin: true });
```

<div dir="rtl" align="right">

#### `sendEitaayarFile`

</div>

```ts
interface SendEitaayarFileParams extends EitaayarSendOptions {
  token: string;
  chatId: number | string;
  file: Blob;          // File هم یک Blob است؛ هر نوع رسانه/سند
  fileName?: string;   // پیش‌فرض file.name یا 'file'
  caption?: string;    // کپشن همراه فایل
  timeoutMs?: number;  // پیش‌فرض 30000
}

function sendEitaayarFile(params: SendEitaayarFileParams): Promise<boolean>;
```

<div dir="rtl" align="right">

فایل (عکس، ویدیو، صدا، سند، GIF، استیکر…) را به کانال/گروه از طریق API پنل (`/api/TOKEN/sendFile`) به‌صورت `multipart/form-data` می‌فرستد. فایل آخر append می‌شود و boundary را خود fetch ست می‌کند. برای رندر درست، GIF را `*.gif` و استیکر را `*.webp` نام‌گذاری کنید.

</div>

```ts
await sendEitaayarFile({
  token,
  chatId: 1404,
  file: new Blob([bytes]),
  fileName: 'photo.jpg',
  caption: 'گزارش امروز',
});
```

<div dir="rtl" align="right">

#### `preconnectEitaayar`

</div>

```ts
interface PreconnectEitaayarOptions {
  ttlMs?: number;     // پیش‌فرض 30000 — فاصلهٔ مجاز بین warm-upهای موفق
  timeoutMs?: number; // پیش‌فرض 5000 — مهلت درخواست warm-up در Node/edge
}

function preconnectEitaayar(options?: PreconnectEitaayarOptions): Promise<boolean>;
```

<div dir="rtl" align="right">

اتصال به `eitaayar.ir` را گرم می‌کند تا اولین `sendEitaa*`/`sendEitaayar*` از DNS + TCP + TLS صرف‌نظر کند:

- **Bun:** از `fetch.preconnect` واقعی (بدون هیچ درخواست HTTP).
- **Node.js / edge:** یک `HEAD` کوچک через همان global fetch تا سوکت در keep-alive pool بماند.

هرگز reject نمی‌شود؛ در شکست `false`. صداکننده‌های همزمان dedupe می‌شوند و warm-up موفق با `ttlMs` throttle می‌شود. در startup صدا بزنید (‏`instrumentation.ts`، module scope یک route handler، یا قبل از `Bun.serve`) — preconnect بلافاصله قبل از request سودی ندارد؛ برد از head start است.

</div>

```ts
void preconnectEitaayar(); // fire-and-forget در boot
```

---

<div dir="rtl" align="right">

## 📝 نمونه‌کدهای کاربردی

### مثال ۱: راه‌اندازی اولیهٔ برنامک

</div>

```tsx
'use client';
import { useEitaaReady } from '@eitaa/webapp-kit/react';

export function Bootstrap() {
  useEitaaReady(); // ready() + expand() به‌محض mount و لود SDK
  return null;
}
```

<div dir="rtl" align="right">

### مثال ۲: پیکربندی دکمه‌ها

</div>

```tsx
'use client';
import { useEitaaMainButton, useEitaaBackButton, useEitaaAction } from '@eitaa/webapp-kit/react';
import { eitaaShowAlert } from '@eitaa/webapp-kit';

export function SubmitButton() {
  const [submit, isPending] = useEitaaAction(async () => {
    await eitaaShowAlert('داده‌ها با موفقیت ارسال شدند!');
  });

  useEitaaMainButton({ text: 'ارسال اطلاعات', isActive: true, isLoading: isPending, onClick: submit });
  useEitaaBackButton(() => history.back());
  return null;
}
```

<div dir="rtl" align="right">

### مثال ۳: گوش دادن به رویدادها

</div>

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

<div dir="rtl" align="right">

### مثال ۴: نمایش پاپ‌آپ‌ها

</div>

```ts
import { eitaaShowPopup, eitaaShowAlert, eitaaShowConfirm } from '@eitaa/webapp-kit';

const buttonId = await eitaaShowPopup({
  title: 'تایید عملیات',
  message: 'آیا مطمئن هستید که می‌خواهید این عملیات را انجام دهید؟',
  buttons: [
    { id: 'confirm', type: 'default', text: 'تایید' },
    { id: 'cancel', type: 'cancel' },
  ],
});
if (buttonId === 'confirm') console.log('کاربر تایید کرد');

await eitaaShowAlert('عملیات با موفقیت انجام شد!');
const confirmed = await eitaaShowConfirm('آیا می‌خواهید ادامه دهید؟');
```

<div dir="rtl" align="right">

### مثال ۵: باز کردن لینک و اشتراک‌گذاری

</div>

```ts
import { eitaaOpenLink, eitaaOpenEitaaLink, eitaaShare } from '@eitaa/webapp-kit';

// درگاه پرداخت الزاماً خارج از ایتا و در پاسخ به کلیک کاربر:
eitaaOpenLink('https://example.com/payment', { tryBrowser: true });

eitaaOpenEitaaLink('https://eitaa.com/channel_name');
eitaaShare('سلام! این یک پیام از برنامک من است.');
eitaaShare('https://example.com/product/123', 'این محصول را ببینید:');
```

<div dir="rtl" align="right">

### مثال ۶: احراز هویت و ارسال پیام (سمت سرور)

</div>

```ts
// app/api/eitaa/auth/route.ts
import { validateEitaaInitData, sendEitaaMessage } from '@eitaa/webapp-kit/server';

export async function POST(request: Request) {
  const { initData } = (await request.json()) as { initData: string };
  const token = process.env.EITAA_BOT_TOKEN!;

  const data = await validateEitaaInitData(initData, token, { maxAgeSeconds: 3600 });
  if (!data?.user) {
    return Response.json({ error: 'invalid initData' }, { status: 401 });
  }

  await sendEitaaMessage({ token, chatId: data.user.id, text: 'خوش آمدید! 🎉' });
  return Response.json({ user: data.user });
}
```

<div dir="rtl" align="right">

### مثال ۷: بازخورد لمسی و سنسورها

</div>

```ts
import { eitaaHapticImpact, eitaaHapticNotification, eitaaHapticSelection } from '@eitaa/webapp-kit';

eitaaHapticImpact('medium');
eitaaHapticNotification('success');
eitaaHapticSelection();
```

```tsx
'use client';
import { useEitaaAccelerometer } from '@eitaa/webapp-kit/react';

export function Motion() {
  useEitaaAccelerometer(({ x, y, z }) => {
    // خواندن‌ها مستقیم به callback می‌رسند؛ کامپوننت re-render نمی‌شود
  }, { refreshRate: 100 });
  return null;
}
```

<div dir="rtl" align="right">

### مثال ۸: احراز هویت بیومتریک

</div>

```ts
import {
  eitaaInitBiometric,
  eitaaRequestBiometricAccess,
  eitaaAuthenticateBiometric,
  eitaaUpdateBiometricToken,
} from '@eitaa/webapp-kit';

const state = await eitaaInitBiometric();
if (state?.isBiometricAvailable) {
  if (!state.isAccessGranted) await eitaaRequestBiometricAccess('ورود سریع');
  const { isAuthenticated, token } = await eitaaAuthenticateBiometric('ورود با اثر انگشت');
  if (isAuthenticated && token) await eitaaUpdateBiometricToken(token);
}
```

---

<div dir="rtl" align="right">

## 📂 ساختار ماژولار پکیج

برای بهینه‌سازی و Tree-Shaking، هر بخش را جداگانه ایمپورت کنید:

| مسیر ایمپورت | محتوا |
| --- | --- |
| `@eitaa/webapp-kit` | توابع خالص camelCase + لودر (`loadEitaa`, `withEitaa`) + همهٔ تایپ‌های رسمی + افزایش سراسری `window` |
| `@eitaa/webapp-kit/react` | هوک‌ها (`useEitaa`, `useEitaaTheme`, …) + `EitaaScript` (App Router، Pages Router و SPA) |
| `@eitaa/webapp-kit/server` | `validateEitaaInitData`, `verifyEitaaHash`, `sendEitaaMessage`, `sendEitaayarMessage`, `sendEitaayarFile`, `preconnectEitaayar` |
| `@eitaa/webapp-kit/package.json` | متادیتای پکیج |

</div>

---

<div dir="rtl" align="right">

## 📚 مستندات

برای جزئیات رفتار هر متد و ویژگی، به مستندات رسمی ایتا مراجعه کنید:

- 📚 کیت توسعهٔ ایتا (JsSDK)
- 🗂️ رویدادها
- 🔐 احراز هویت با hash
- 🧾 اصالت‌سنجی hash
- ✉️ ارسال پیام به کاربر
- 📦 ارسال داده (start_param)
- 🔘 دکمه شیشه‌ای (FloatingButton)
- 🔗 اشتراک‌گذاری متن
- 📄 PDF رسمی API پنل Eitaayar
- ⚛️ useSyncExternalStore • useEffectEvent • react-dom/preinit

</div>

---

<div dir="rtl" align="right">

## 🤖 استفاده با AI Agent (مهم)

اگر با agentهایی مثل Claude Code یا Cursor کار می‌کنید، یک کار مهم را فراموش نکنید: به agent بگویید به‌جای تکیه بر دانش قبلی‌اش، مستندات همین پکیج را بخواند. برای این کار، در `CLAUDE.md` یا `AGENTS.md` یا `.cursorrules` پروژه‌تان این بخش را اضافه کنید:

</div>

```md
## Eitaa WebApp
Before writing any Eitaa WebApp code, READ the @eitaa/webapp-kit README (this file)
and the official docs: https://developer.eitaa.com/docs/Develop/JsSDK/
Do NOT rely on prior or Telegram knowledge; the Eitaa API differs.
The kit API is camelCase (tryBrowser, buttonColor). There is NO setColor/setTextColor.
Use @eitaa/webapp-kit/react hooks and @eitaa/webapp-kit/server for validation.
```

<div dir="rtl" align="right">

چرا این‌قدر تأکید داریم؟ چون API ایتا با تلگرام فرق دارد و مدل‌ها معمولاً چیزهایی را پیشنهاد می‌دهند که اصلاً در ایتا وجود ندارد؛ مثل `setColor` یا `readTextFromClipboard`. با این ارجاع، agent به‌جای حدس زدن، مستندات دقیق و به‌روز را می‌خواند.

</div>

---

<div dir="rtl" align="right">

## ⚠️ هشدارهای امنیتی

- 🔐 **اعتبارسنجی `initData` فقط در سرور:** مقدار خام `initData` را به سرور بفرستید و همان‌جا با `validateEitaaInitData` اعتبارسنجی کنید. هرگز به `initDataUnsafe` در کلاینت برای احراز هویت اعتماد نکنید.
- 🚫 **به `initDataUnsafe` و `responseUnsafe` اعتماد نکنید:** این‌ها فقط برای نمایش اولیه‌اند، نه تصمیم‌های امنیتی.
- 👤 **ورود فقط با Init Data:** شماره تلفن یا Contact Data جایگزین لاگین نیست؛ دریافت شماره هم فقط در صورت نیاز واقعی مجاز است.
- 💳 **درگاه پرداخت خارج از ایتا:** حتماً با `eitaaOpenLink(..., { tryBrowser: true })` و در پاسخ به کلیک کاربر باز شود. اگر ممکن است پیش از لود کامل SDK این کار را بکنید، اول `await loadEitaa()`.
- 📜 **اسکریپت رسمی را self-host نکنید:** فایل `eitaa-web-app.js` همیشه از آدرس رسمی لود شود. kit به‌صورت پیش‌فرض آن را **classic** (بدون `crossOrigin`) لود می‌کند، چون سرور رسمی هدر `Access-Control-Allow-Origin` نمی‌دهد و حالت CORS باعث بلاک‌شدن اسکریپت می‌شود.

</div>

```ts
// Display-only. NEVER use this for authentication:
const userId = window.Eitaa?.WebApp.initDataUnsafe.user?.id;

// ✅ Correct — validate on the server:
import { validateEitaaInitData } from '@eitaa/webapp-kit/server';
const data = await validateEitaaInitData(initData, botToken, { maxAgeSeconds: 3600 });
```

---

<div dir="rtl" align="right">

## 👨‍💻 نویسنده

<div dir="ltr" align="left">

- GitHub: @AliGhorbaniHMD

</div>

**⭐ اگر این پکیج به کارتان آمد، لطفاً در GitHub به آن ستاره بدهید! ⭐**

</div>