<div align="center">

<img src="docs/banner.jpg" alt="OS New Tab Banner" width="100%" />

<br />

<img src="docs/icon.png" alt="OS New Tab Icon" width="84" />

# OS New Tab

**A calm, multi-page Chrome New Tab workspace with smooth swipe navigation, independent per-page themes, full Arabic (RTL) & English (LTR) support, and a `Ctrl+K` Quick Launcher.**

**مساحة تبويب جديد متعددة الصفحات لمتصفح Chrome مع سحب سلس، ثيم مستقل لكل صفحة، دعم كامل للعربية والإنجليزية، ومنصّة انتقال سريع `Ctrl+K`.**

<p>
  <img src="https://img.shields.io/badge/Version-2.1.0-e6a972?style=flat-square&labelColor=241c1a" alt="Version 2.1.0" />
  <img src="https://img.shields.io/badge/Manifest-V3-60a5fa?style=flat-square&labelColor=131b26" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Mobile-PWA%20Ready-34d399?style=flat-square&labelColor=13221c" alt="PWA Ready" />
  <img src="https://img.shields.io/badge/Languages-AR%20%7C%20EN-c084fc?style=flat-square&labelColor=1f1829" alt="Arabic and English" />
  <img src="https://img.shields.io/badge/License-MIT-e6a972?style=flat-square&labelColor=241c1a" alt="MIT License" />
</p>

[Desktop Extension](#-desktop-chrome-extension) • [Mobile App (PWA)](#-mobile--android--ios-pwa-app) • [Screenshots](#-screenshots--لقطات-الشاشة) • [Development](#-development--التطوير-المحلي)

</div>

---

## ✨ Features / المميزات

| Feature | الوصف |
| :--- | :--- |
| **Multi-Page Workspaces** | Create unlimited named pages (Home, Work, Social, Gaming…) with a floating bottom navigation dock. |
| **Smooth Swipe Navigation** | Switch pages smoothly via touch swipe, mouse drag, horizontal trackpad scroll, or arrow keys. |
| **Custom Page Icons** | Pick from curated vector icons, emoji, or upload/paste any custom image for each tab. |
| **Independent Per-Page Themes** | Give every page its own dark or light preset (8 built-in presets), accent color, dim level, and custom wallpaper. |
| **Settings Panel** | Choose **Same Tab** (default) or **New Tab** link behavior, **12h / 24h** clock, Quick Links visibility, JSON Backup/Restore, and Reset. |
| **Arabic (RTL) & English (LTR)** | Switch languages live inside Settings — automatically mirrors layout direction, swipe track, arrows, and labels. |
| **`Ctrl+K` / `⌘+K` Quick Launcher** | Jump to any shortcut across all pages, switch pages, or run quick actions from the keyboard. |
| **Smart Search + AI Button** | Search Google, open URLs directly, or launch Google AI search in one click. |
| **Installable Mobile PWA** | Works offline and installs straight to the Android & iPhone home screen like a native app. |
| **Zero Tracking & Offline Ready** | Everything persists locally in `localStorage` with zero external accounts or extension permissions. |

---

## 📸 Screenshots / لقطات الشاشة

<div align="center">

### Default Home — Espresso Warm (Arabic RTL)
<img src="docs/preview-home.png" alt="OS New Tab Home - Espresso Warm Arabic RTL" width="92%" />

### Work Page — Slate Ocean (English LTR)
<img src="docs/preview-work-en.png" alt="OS New Tab Work - Slate Ocean English LTR" width="92%" />

### Quick Launcher (`Ctrl+K` / `⌘+K`)
<img src="docs/preview-command-palette.png" alt="OS New Tab Quick Launcher Command Palette" width="92%" />

### Light Theme — Cloud Daylight
<img src="docs/preview-light.png" alt="OS New Tab Light Theme Cloud Daylight" width="92%" />

### Mobile Responsive View
<img src="docs/preview-mobile.png" alt="OS New Tab Mobile View" width="280" />

</div>

---

## 📦 Release Downloads / ملفات الإصدار

| Platform | File | Notes |
| :--- | :--- | :--- |
| **Windows / Desktop (Chrome, Edge, Brave)** | `releases/chrome-extension-v2_windows.zip` | Unzip and load via `chrome://extensions/` → **Load unpacked** |
| **Android / iPhone (PWA Web App)** | `releases/chrome-extension-v2_android.zip` | Self-hostable PWA bundle (offline Service Worker + Home Screen icons) |

---

## 💻 Desktop Chrome Extension

The repo includes a **pre-built, ready-to-load** Chrome extension inside `chrome-extension-v2/` (and packaged in `releases/chrome-extension-v2_windows.zip`) — no Node.js or build step required.

1. Download `chrome-extension-v2_windows.zip` (from **Releases** or `releases/`) and unzip it.
2. Open Chrome and navigate to:
   ```text
   chrome://extensions/
   ```
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked**.
5. Select the extracted folder (`chrome-extension-v2`).
6. Open a new tab — **OS New Tab v2.1.0** is ready!

### التثبيت على الكمبيوتر (Chrome / Edge / Brave)

1. حمّل ملف `chrome-extension-v2_windows.zip` وفك الضغط عنه.
2. افتح `chrome://extensions/` وفعّل **وضع المطوّر (Developer mode)**.
3. اضغط **تحميل إضافة غير مضغوطة (Load unpacked)** واختر مجلد الإضافة.

---

## 📱 Mobile / Android & iOS (PWA App)

**OS New Tab** includes full **Progressive Web App (PWA)** support (Service Worker, offline cache, maskable icons, and an in-app **Install App** button inside Settings).

> **Best experience:** Enable **GitHub Pages** (`Settings → Pages → Source: GitHub Actions`). The included workflow `.github/workflows/pages-and-release.yml` automatically publishes the mobile web app to `https://<username>.github.io/<repo>/` so phone users never need to unzip anything!

- **Android (Chrome):** Open the live HTTPS link → tap **Settings → Install App** (or Chrome menu `⋮` → **Add to Home screen / Install app**).
- **iPhone / iPad (Safari):** Open the live HTTPS link → tap **Share** → **Add to Home Screen**.
- **Self-host from ZIP:** Upload the contents of `releases/chrome-extension-v2_android.zip` to any static HTTPS host (GitHub Pages, Netlify Drop, Cloudflare Pages, or Vercel). *(Note: PWAs require HTTPS or `localhost`; opening `index.html` over `file://` will not register the app icon or offline mode.)*

### التثبيت على الهاتف (Android / iPhone)

أسهل طريقة لمستخدمي الهاتف هي تفعيل **GitHub Pages** (`Settings → Pages → Source: GitHub Actions`) ليُنشئ GitHub رابطاً مباشراً (`https://<username>.github.io/<repo>/`) يفتحه المستخدم من هاتفه ويضغط **«تثبيت التطبيق»** أو **«إضافة إلى الشاشة الرئيسية»** ليظهر كأيقونة تطبيق مستقلة على سطح الهاتف وتعمل حتى بدون إنترنت.

---

## ⌨️ Keyboard Shortcuts / اختصارات لوحة المفاتيح

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+K` / `⌘+K` | Open Quick Launcher (search sites, pages & actions) |
| `Arrow Left` / `Arrow Right` | Switch between adjacent workspace pages |
| `Esc` | Close active modal or Quick Launcher |
| Drag & Drop | Reorder shortcut tiles inside any page |

---

## 🛠️ Development / التطوير المحلي

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Vite**, and **Lucide Icons**.

```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:3000)
npm run dev

# Run unit tests
npm test

# Type-check & build production bundle
npm run lint && npm run build
```

### Packaging both Windows Extension & Android PWA releases

```bash
npm run package:releases
```

This builds and validates both targets cleanly:
- `chrome-extension-v2/` + `releases/chrome-extension-v2_windows.zip` (pure MV3 Chrome extension)
- `pwa-app/` + `releases/chrome-extension-v2_android.zip` (installable PWA web app)

---

## 🏷️ Suggested GitHub Topics

Add these in your repo sidebar (**About ⚙ → Topics**):

`chrome-extension` `new-tab` `manifest-v3` `pwa` `progressive-web-app` `rtl` `arabic` `dashboard` `productivity` `react` `tailwindcss` `typescript` `vite`

---

## 📂 Project Structure

```text
├── .github/workflows/     # Auto-deploy Android PWA (Pages) & build GitHub Releases
├── chrome-extension-v2/   # Ready-to-load Chrome MV3 extension (v2.1.0)
├── pwa-app/               # Built installable PWA bundle for Android / iOS / Web
├── releases/              # Pre-built windows & android release .zip archives
├── scripts/               # Dual-target packaging & validation script
├── docs/                  # README banner, app icon, and real screenshots
├── public/
│   ├── icons/             # Extension & PWA PNG icons (16–512 + maskable + apple-touch)
│   └── manifest.json      # Chrome Extension Manifest V3
├── src/
│   ├── components/        # TopBar, ShortcutsGrid, BottomDock, Modals, CommandPalette, PWA
│   ├── hooks/             # usePWAInstall & useOnlineStatus
│   ├── data/              # Default pages, shortcuts, theme presets & icons
│   ├── i18n/              # Arabic (RTL) & English (LTR) translations
│   └── utils/             # Pure workspace logic, unit tests & image compression
└── vite.config.ts         # Dual-target config (BUILD_TARGET=extension | pwa)
```

---

## 🔒 Privacy

- **0 extension permissions** required in `manifest.json`.
- Your pages, shortcuts, custom wallpapers, and preferences stay **100% locally** in your browser's `localStorage`.
- Use **Settings → Export backup (JSON)** anytime to back up or move your workspace between browsers.

## 📄 License

Released under the [MIT License](LICENSE).
