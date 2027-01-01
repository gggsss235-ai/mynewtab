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
  <img src="https://img.shields.io/badge/Languages-AR%20%7C%20EN-c084fc?style=flat-square&labelColor=1f1829" alt="Arabic and English" />
  <img src="https://img.shields.io/badge/License-MIT-34d399?style=flat-square&labelColor=13221c" alt="MIT License" />
</p>

[Install Extension](#-quick-install-in-chrome) • [التثبيت في Chrome](#-التثبيت-السريع-في-chrome) • [Screenshots](#-screenshots--لقطات-الشاشة) • [Development](#-development--التطوير-المحلي)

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

## 🚀 Quick Install in Chrome

The repo includes a **pre-built, ready-to-load** Chrome extension inside `chrome-extension-v2/` — no Node.js or build step required.

1. Download this repository (click **Code → Download ZIP** and unzip it, or run `git clone`).
2. Open Chrome and navigate to:
   ```text
   chrome://extensions/
   ```
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked**.
5. Select the **`chrome-extension-v2`** folder inside the project.
6. Open a new tab — **OS New Tab v2.1.0** is ready!

## 🇪🇬 التثبيت السريع في Chrome

يحتوي المستودع على نسخة **جاهزة ومبنية مسبقاً** داخل مجلد `chrome-extension-v2/` ولا تحتاج أي تثبيت أو أوامر برمجية.

1. حمّل المشروع عبر **Code → Download ZIP** وفك الضغط عن الملف.
2. افتح متصفح Chrome واذهب إلى الرابط:
   ```text
   chrome://extensions/
   ```
3. فعّل **وضع المطوّر (Developer mode)** أعلى الشاشة.
4. اضغط **تحميل إضافة غير مضغوطة (Load unpacked)**.
5. اختر مجلد **`chrome-extension-v2`** من داخل المشروع.
6. افتح تبويباً جديداً واستمتع بـ **OS New Tab v2.1.0**!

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

### Rebuilding the Chrome Extension folder

After running `npm run build`, copy the clean production artifacts into `chrome-extension-v2/`:

```bash
rm -rf chrome-extension-v2
mkdir -p chrome-extension-v2/assets chrome-extension-v2/icons
cp dist/manifest.json dist/index.html chrome-extension-v2/
cp dist/icons/* chrome-extension-v2/icons/
find dist/assets -maxdepth 1 -type f -exec cp {} chrome-extension-v2/assets/ \;
```

---

## 📂 Project Structure

```text
├── chrome-extension-v2/   # Ready-to-load Chrome MV3 extension (v2.1.0)
├── docs/                  # README banner, app icon, and real screenshots
├── public/
│   ├── icons/             # Extension PNG icons (16, 48, 128)
│   └── manifest.json      # Chrome Extension Manifest V3
├── src/
│   ├── components/        # TopBar, ShortcutsGrid, BottomDock, Modals, CommandPalette
│   ├── data/              # Default pages, shortcuts, theme presets & icons
│   ├── i18n/              # Arabic (RTL) & English (LTR) translations
│   └── utils/             # Pure workspace logic, unit tests & image compression
└── vite.config.ts         # Configured with base: './' for extension compatibility
```

---

## 🔒 Privacy

- **0 extension permissions** required in `manifest.json`.
- Your pages, shortcuts, custom wallpapers, and preferences stay **100% locally** in your browser's `localStorage`.
- Use **Settings → Export backup (JSON)** anytime to back up or move your workspace between browsers.

## 📄 License

Released under the [MIT License](LICENSE).
