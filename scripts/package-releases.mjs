import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RELEASES_DIR = path.join(ROOT, 'releases');
const EXT_DIR = path.join(ROOT, 'chrome-extension-v2');
const PWA_DIR = path.join(ROOT, 'pwa-app');
const DIST_DIR = path.join(ROOT, 'dist');

function run(cmd, env = {}) {
  execSync(cmd, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

function copyRootAssetFiles(srcAssets, destAssets) {
  fs.mkdirSync(destAssets, { recursive: true });
  for (const entry of fs.readdirSync(srcAssets, { withFileTypes: true })) {
    if (entry.isFile()) {
      fs.copyFileSync(path.join(srcAssets, entry.name), path.join(destAssets, entry.name));
    }
  }
}

function createZip(sourceDir, outZipPath) {
  fs.rmSync(outZipPath, { force: true });
  const py = `
import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for root, _, files in os.walk(src):
        for f in sorted(files):
            full = os.path.join(root, f)
            rel = os.path.relpath(full, src)
            zf.write(full, rel)
print('ZIP_CREATED:', out, os.path.getsize(out), 'bytes')
`.trim();
  execFileSync('python3', ['-c', py, sourceDir, outZipPath], { stdio: 'inherit' });
}

// 1. Build Pure Chrome Extension MV3 (Windows / Desktop)
console.log('\n=== Building Windows Chrome Extension MV3 ===');
run('npx vite build', { BUILD_TARGET: 'extension' });

fs.rmSync(EXT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(EXT_DIR, 'icons'), { recursive: true });

fs.copyFileSync(path.join(DIST_DIR, 'manifest.json'), path.join(EXT_DIR, 'manifest.json'));
fs.copyFileSync(path.join(DIST_DIR, 'index.html'), path.join(EXT_DIR, 'index.html'));
for (const icon of ['icon-16.png', 'icon-48.png', 'icon-128.png']) {
  const srcIcon = path.join(DIST_DIR, 'icons', icon);
  if (fs.existsSync(srcIcon)) {
    fs.copyFileSync(srcIcon, path.join(EXT_DIR, 'icons', icon));
  }
}
copyRootAssetFiles(path.join(DIST_DIR, 'assets'), path.join(EXT_DIR, 'assets'));

// 2. Build Installable PWA Web App (Android / iPhone / Any Phone)
console.log('\n=== Building Android / Mobile PWA Web App ===');
run('npx vite build', { BUILD_TARGET: 'pwa' });

fs.rmSync(PWA_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(PWA_DIR, 'icons'), { recursive: true });

fs.copyFileSync(path.join(DIST_DIR, 'index.html'), path.join(PWA_DIR, 'index.html'));
for (const file of fs.readdirSync(DIST_DIR, { withFileTypes: true })) {
  if (
    file.isFile() &&
    (file.name === 'pwa-manifest.webmanifest' ||
      file.name === 'sw.js' ||
      /^workbox-.*\.js$/.test(file.name))
  ) {
    fs.copyFileSync(path.join(DIST_DIR, file.name), path.join(PWA_DIR, file.name));
  }
}
for (const icon of [
  'icon-48.png',
  'apple-touch-icon.png',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'pwa-maskable-512x512.png',
]) {
  const srcIcon = path.join(DIST_DIR, 'icons', icon);
  if (fs.existsSync(srcIcon)) {
    fs.copyFileSync(srcIcon, path.join(PWA_DIR, 'icons', icon));
  }
}
copyRootAssetFiles(path.join(DIST_DIR, 'assets'), path.join(PWA_DIR, 'assets'));

// Friendly bilingual mobile install guide inside the Android/Mobile zip
fs.writeFileSync(
  path.join(PWA_DIR, 'INSTALL-MOBILE.txt'),
  `OS New Tab v2.1.0 — Android / iPhone (PWA App)
===============================================

BEST & EASIEST METHOD (Recommended):
Open the hosted GitHub Pages / HTTPS URL of this app directly on your phone:
  - Android (Chrome): Tap menu (⋮) -> "Install app" or "Add to Home screen".
    (Or tap Settings -> Install App inside OS New Tab.)
  - iPhone / iPad (Safari): Tap Share -> "Add to Home Screen".

HOSTING THIS FOLDER YOURSELF:
Upload the contents of this folder to any free static HTTPS host
(GitHub Pages, Netlify Drop, Cloudflare Pages, or Vercel).
Note: Chrome/Safari require HTTPS (or localhost) to install a PWA icon and
enable offline caching — opening index.html directly via file:// will NOT work.

-------------------------------------------------------------------------------

أسهل وأفضل طريقة للتثبيت على الهاتف (موصى بها):
افتح رابط الموقع المباشر عبر GitHub Pages أو أي استضافة HTTPS من هاتفك:
  - Android (Chrome): اضغط القائمة (⋮) <- "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".
    (أو من داخل التطبيق: الإعدادات <- تثبيت التطبيق.)
  - iPhone / iPad (Safari): اضغط زر المشاركة <- "إضافة إلى الشاشة الرئيسية".

يمكنك أيضاً رفع محتويات هذا المجلد مباشرة على أي استضافة مجانية مثل:
GitHub Pages أو Netlify Drop أو Cloudflare Pages أو Vercel.
ملاحظة: يتطلب تثبيت التطبيق (PWA) فتحه عبر HTTPS أو localhost وليس كملف محلي file://.
`,
  'utf8',
);

// 3. Create desktop release zip archive (mobile is served live via GitHub Pages)
fs.mkdirSync(RELEASES_DIR, { recursive: true });
fs.rmSync(path.join(RELEASES_DIR, 'chrome-extension-v2_android.zip'), { force: true });
createZip(EXT_DIR, path.join(RELEASES_DIR, 'chrome-extension-v2_windows.zip'));

// 4. Validate both outputs
const extManifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'manifest.json'), 'utf8'));
const extHtml = fs.readFileSync(path.join(EXT_DIR, 'index.html'), 'utf8');
if (extManifest.manifest_version !== 3) throw new Error('Extension manifest must be MV3');
if (extHtml.includes('pwa-manifest.webmanifest')) {
  throw new Error('Extension HTML must NOT reference pwa-manifest.webmanifest');
}
if (fs.existsSync(path.join(EXT_DIR, 'sw.js'))) {
  throw new Error('Extension folder must NOT include web sw.js');
}

const pwaManifestPath = path.join(PWA_DIR, 'pwa-manifest.webmanifest');
const pwaManifest = JSON.parse(fs.readFileSync(pwaManifestPath, 'utf8'));
if (!pwaManifest.icons?.some((i) => i.sizes === '192x192')) {
  throw new Error('PWA manifest missing 192x192 icon');
}
if (!pwaManifest.icons?.some((i) => i.sizes === '512x512' && i.purpose === 'maskable')) {
  throw new Error('PWA manifest missing maskable 512x512 icon');
}
if (!fs.existsSync(path.join(PWA_DIR, 'sw.js'))) {
  throw new Error('PWA folder missing generated sw.js');
}
if (fs.existsSync(path.join(PWA_DIR, 'manifest.json'))) {
  throw new Error('PWA folder should not contain Chrome extension manifest.json');
}

console.log('\nRELEASE_PACKAGES_OK:', {
  extensionVersion: extManifest.version,
  pwaShortName: pwaManifest.short_name,
  pwaIcons: pwaManifest.icons.map((i) => `${i.sizes}:${i.purpose}`),
  zips: fs.readdirSync(RELEASES_DIR),
});
