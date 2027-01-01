import type { Language } from '../types';

export interface TranslationDict {
  appName: string;
  searchPlaceholder: string;
  searchAria: string;
  searchAiHint: string;
  aiSearchTitle: string;
  themeBtnTitle: string;
  settingsBtnTitle: string;
  quickJumpTitle: string;
  appsTitle: string;
  addSite: string;
  addSiteTo: (pageName: string) => string;
  editShortcutLabel: (title: string) => string;
  deleteShortcutLabel: (title: string) => string;
  siteCount: (count: number) => string;
  emptyTitle: string;
  emptySubtitle: (pageName: string) => string;
  addFirstSite: string;
  addPage: string;
  addPageTitle: string;
  editPageTitle: (name: string) => string;
  prevPage: string;
  nextPage: string;
  editCurrentPage: (name: string) => string;
  pagesNavAria: string;
  pagesTablistAria: string;
  swipeHint: string;
  close: string;
  cancel: string;
  save: string;
  confirm: string;
  undo: string;
  remove: string;
  reset: string;
  uploading: string;
  // Page Modal
  pageNameLabel: string;
  pageNamePlaceholder: string;
  pageIconLabel: string;
  iconTabIcons: string;
  iconTabEmoji: string;
  iconTabImage: string;
  customEmojiPlaceholder: string;
  customEmojiAria: string;
  iconUrlAria: string;
  uploadIconBtn: string;
  pageThemeLabel: string;
  modeDark: string;
  modeLight: string;
  modeDarkLong: string;
  modeLightLong: string;
  accentColorLabel: string;
  customBgLabel: string;
  changeBgLabel: string;
  orderLabel: string;
  moveEarlier: string;
  moveLater: string;
  deletePage: string;
  deletePageConfirm: string;
  createPageBtn: string;
  saveChangesBtn: string;
  errPageName: string;
  errIconImage: string;
  errIconUpload: string;
  errBgUpload: string;
  // Theme Modal
  themeModalTitle: (name: string) => string;
  themeModalSub: string;
  themePresetsLabel: string;
  overlayLabel: string;
  customBgSection: string;
  removeImage: string;
  uploadBgLong: string;
  pasteBgUrlLabel: string;
  saveThemeBtn: string;
  errImageRead: string;
  // Shortcut Modal
  addSiteModalTitle: string;
  editSiteModalTitle: string;
  nameLabel: string;
  urlLabel: string;
  customIconUrlLabel: string;
  customIconHint: string;
  iconBgColorLabel: string;
  pageLabel: string;
  saveShortcutBtn: string;
  errSiteName: string;
  errSiteUrl: string;
  // Settings Modal
  settingsTitle: string;
  settingsSubtitle: string;
  languageLabel: string;
  languageHint: string;
  linkBehaviorTitle: string;
  openSameTab: string;
  openNewTab: string;
  linkBehaviorHint: string;
  displayTitle: string;
  clockFormatLabel: string;
  clock12h: string;
  clock24h: string;
  quickLinksLabel: string;
  quickLinksHint: string;
  backupTitle: string;
  exportBackupBtn: string;
  importBackupBtn: string;
  backupSuccess: string;
  backupError: string;
  resetAllBtn: string;
  resetConfirmText: string;
  // Command Palette
  commandPlaceholder: string;
  commandEmpty: string;
  commandSectionSites: string;
  commandSectionPages: string;
  commandSectionActions: string;
  commandActionNewPage: string;
  commandActionAddSite: string;
  commandActionTheme: string;
  commandActionSettings: string;
  commandActionLanguage: string;
  commandActionLinkMode: (currentlyNewTab: boolean) => string;
  commandFooterHint: string;
  // Theme Preset Names
  themeNames: Record<string, string>;
  // Icon Option Labels
  iconLabels: Record<string, string>;
  storageFullWarning: string;
  defaultPageNames: Record<string, string>;
  // PWA & Offline
  pwaSectionTitle: string;
  pwaReadyHint: string;
  pwaGuideHint: string;
  pwaInstallBtn: string;
  pwaInstallShort: string;
  pwaHowToBtn: string;
  pwaAndroidTitle: string;
  pwaAndroidSteps: string;
  pwaIosTitle: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  offlineBanner: string;
}

const AR: TranslationDict = {
  appName: 'OS New Tab',
  searchPlaceholder: 'ابحث في Google أو أدخل رابطاً...',
  searchAria: 'ابحث في Google أو أدخل رابطاً',
  searchAiHint: 'اكتب سؤالك للبحث بالذكاء الاصطناعي...',
  aiSearchTitle: 'بحث Google AI',
  themeBtnTitle: 'تخصيص ثيم وخلفية الصفحة الحالية',
  settingsBtnTitle: 'الإعدادات',
  quickJumpTitle: 'الانتقال السريع (Ctrl+K)',
  appsTitle: 'تطبيقات Google',
  addSite: 'إضافة موقع',
  addSiteTo: (p) => `إضافة موقع إلى ${p}`,
  editShortcutLabel: (t) => `تعديل ${t}`,
  deleteShortcutLabel: (t) => `حذف ${t}`,
  siteCount: (n) =>
    n === 0 ? 'لا توجد مواقع' : n === 1 ? 'موقع واحد' : n === 2 ? 'موقعان' : `${n} مواقع`,
  emptyTitle: 'هذه الصفحة جاهزة لمواقعك المفضلة',
  emptySubtitle: (p) => `أضف أول اختصار لتنظيم قسم "${p}" بالطريقة التي تناسبك.`,
  addFirstSite: 'إضافة أول موقع',
  addPage: 'إضافة صفحة',
  addPageTitle: 'إضافة صفحة جديدة',
  editPageTitle: (n) => `تخصيص "${n}"`,
  prevPage: 'الصفحة السابقة',
  nextPage: 'الصفحة التالية',
  editCurrentPage: (n) => `تعديل الصفحة الحالية ${n}`,
  pagesNavAria: 'التنقل بين الصفحات',
  pagesTablistAria: 'الصفحات',
  swipeHint: 'اسحب أو اضغط Ctrl+K للتنقل السريع',
  close: 'إغلاق',
  cancel: 'إلغاء',
  save: 'حفظ',
  confirm: 'تأكيد',
  undo: 'تراجع',
  remove: 'إزالة',
  reset: 'إعادة ضبط',
  uploading: 'جارٍ التحميل...',
  pageNameLabel: 'اسم الصفحة',
  pageNamePlaceholder: 'مثال: العمل، التواصل، الألعاب...',
  pageIconLabel: 'أيقونة الصفحة',
  iconTabIcons: 'أيقونات',
  iconTabEmoji: 'إيموجي',
  iconTabImage: 'صورة',
  customEmojiPlaceholder: 'اكتب أي إيموجي مثل 🎯',
  customEmojiAria: 'إيموجي مخصص',
  iconUrlAria: 'رابط صورة الأيقونة',
  uploadIconBtn: 'رفع أيقونة من الجهاز',
  pageThemeLabel: 'ثيم الصفحة المستقل',
  modeDark: 'داكن',
  modeLight: 'فاتح',
  modeDarkLong: 'نص فاتح (داكن)',
  modeLightLong: 'نص داكن (فاتح)',
  accentColorLabel: 'لون التمييز',
  customBgLabel: 'خلفية مخصصة',
  changeBgLabel: 'تغيير الخلفية',
  orderLabel: 'ترتيب:',
  moveEarlier: 'تقديم',
  moveLater: 'تأخير',
  deletePage: 'حذف الصفحة',
  deletePageConfirm: 'حذف الصفحة ومواقعها؟',
  createPageBtn: 'إنشاء الصفحة',
  saveChangesBtn: 'حفظ التغييرات',
  errPageName: 'يرجى إدخال اسم للصفحة.',
  errIconImage: 'يرجى إدخال رابط صورة الأيقونة أو رفع صورة.',
  errIconUpload: 'تعذر تحميل صورة الأيقونة.',
  errBgUpload: 'تعذر تحميل صورة الخلفية.',
  themeModalTitle: (n) => `ثيم وخلفية "${n}"`,
  themeModalSub: 'يُطبَّق هذا الثيم على هذه الصفحة فقط دون التأثير على الصفحات الأخرى.',
  themePresetsLabel: 'ثيمات جاهزة',
  overlayLabel: 'تعتيم الخلفية',
  customBgSection: 'صورة خلفية مخصصة',
  removeImage: 'إزالة الصورة',
  uploadBgLong: 'رفع صورة من الجهاز (JPG, PNG, WebP)',
  pasteBgUrlLabel: 'أو الصق رابط صورة مباشر',
  saveThemeBtn: 'حفظ الثيم',
  errImageRead: 'تعذر قراءة الصورة. جرّب ملفاً آخر.',
  addSiteModalTitle: 'إضافة موقع',
  editSiteModalTitle: 'تعديل الاختصار',
  nameLabel: 'الاسم',
  urlLabel: 'الرابط (URL)',
  customIconUrlLabel: 'رابط أيقونة مخصصة (اختياري)',
  customIconHint: 'اتركه فارغاً لجلب أيقونة الموقع تلقائياً.',
  iconBgColorLabel: 'لون خلفية الأيقونة',
  pageLabel: 'الصفحة',
  saveShortcutBtn: 'حفظ الاختصار',
  errSiteName: 'يرجى إدخال اسم الموقع.',
  errSiteUrl: 'يرجى إدخال رابط الموقع.',
  settingsTitle: 'الإعدادات',
  settingsSubtitle: 'تحكّم في طريقة فتح الروابط، اللغة، والنسخ الاحتياطي.',
  languageLabel: 'اللغة',
  languageHint: 'يتم تغيير اتجاه الواجهة تلقائياً بين العربية (RTL) والإنجليزية (LTR).',
  linkBehaviorTitle: 'فتح الروابط والبحث',
  openSameTab: 'نفس التبويب',
  openNewTab: 'تبويب جديد',
  linkBehaviorHint: 'ينطبق هذا الخيار على الاختصارات وشريط البحث والروابط السريعة.',
  displayTitle: 'العرض',
  clockFormatLabel: 'صيغة الساعة',
  clock12h: '12 ساعة',
  clock24h: '24 ساعة',
  quickLinksLabel: 'إظهار روابط Gmail و Images و Apps',
  quickLinksHint: 'أخفِها لمظهر أكثر هدوءاً وبساطة أعلى الشاشة.',
  backupTitle: 'النسخ الاحتياطي',
  exportBackupBtn: 'تصدير نسخة احتياطية (JSON)',
  importBackupBtn: 'استيراد نسخة احتياطية',
  backupSuccess: 'تم استيراد النسخة الاحتياطية بنجاح.',
  backupError: 'ملف النسخة الاحتياطية غير صالح.',
  resetAllBtn: 'استعادة الإعدادات الافتراضية',
  resetConfirmText: 'حذف كل الصفحات المخصصة والعودة للبداية؟',
  commandPlaceholder: 'ابحث عن موقع، صفحة، أو إجراء... (Esc للإغلاق)',
  commandEmpty: 'لا توجد نتائج مطابقة.',
  commandSectionSites: 'المواقع',
  commandSectionPages: 'الصفحات',
  commandSectionActions: 'إجراءات سريعة',
  commandActionNewPage: 'إضافة صفحة جديدة',
  commandActionAddSite: 'إضافة موقع إلى الصفحة الحالية',
  commandActionTheme: 'تخصيص ثيم الصفحة الحالية',
  commandActionSettings: 'فتح الإعدادات',
  commandActionLanguage: 'التبديل إلى English',
  commandActionLinkMode: (newTab) =>
    newTab ? 'تحويل فتح الروابط إلى: نفس التبويب' : 'تحويل فتح الروابط إلى: تبويب جديد',
  commandFooterHint: 'استخدم ↑ ↓ للتنقل و Enter للفتح',
  themeNames: {
    'espresso-warm': 'إسبريسو دافئ',
    'slate-ocean': 'محيط العمل',
    'twilight-plum': 'مساء التواصل',
    'midnight-forest': 'غابة هادئة',
    'desert-dusk': 'رمال الغروب',
    'amber-glow': 'كهرمان ليلي',
    'cloud-daylight': 'نهار زجاجي',
    'obsidian-mono': 'فحمي أنيق',
  },
  iconLabels: {
    home: 'الرئيسية',
    briefcase: 'عمل',
    users: 'تواصل',
    'gamepad-2': 'ألعاب',
    'graduation-cap': 'تعلم',
    'code-2': 'برمجة',
    music: 'موسيقى',
    video: 'فيديو',
    'shopping-bag': 'تسوق',
    bookmark: 'مفضلة',
    globe: 'ويب',
    sparkles: 'ذكاء',
    palette: 'تصميم',
    folder: 'ملفات',
    star: 'نجوم',
    heart: 'اهتمامات',
    coffee: 'استراحة',
    compass: 'استكشاف',
    layers: 'مشاريع',
    terminal: 'طرفية',
    camera: 'تصوير',
    headphones: 'بودكاست',
    rocket: 'إنتاجية',
    newspaper: 'أخبار',
  },
  storageFullWarning: 'مساحة التخزين المحلي ممتلئة. جرّب صورة خلفية أصغر حجماً.',
  defaultPageNames: {
    page_home: 'الرئيسية',
    page_work: 'العمل',
    page_social: 'التواصل',
  },
  pwaSectionTitle: 'تثبيت التطبيق على الهاتف أو الحاسوب',
  pwaReadyHint: 'أضف OS New Tab إلى الشاشة الرئيسية ليفتح كتطبيق مستقل بدون شريط المتصفح.',
  pwaGuideHint: 'يمكنك تثبيته كتطبيق على Android أو iPhone للوصول السريع دون اتصال.',
  pwaInstallBtn: 'تثبيت التطبيق',
  pwaInstallShort: 'تثبيت',
  pwaHowToBtn: 'طريقة التثبيت',
  pwaAndroidTitle: 'Android (Chrome)',
  pwaAndroidSteps: 'اضغط قائمة المتصفح (⋮) ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».',
  pwaIosTitle: 'iPhone / iPad (Safari)',
  pwaIosStep1: '1. اضغط زر المشاركة (Share) في شريط Safari.',
  pwaIosStep2: '2. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).',
  offlineBanner: 'وضع بدون إنترنت — يتم عرض بياناتك المحفوظة.',
};

const EN: TranslationDict = {
  appName: 'OS New Tab',
  searchPlaceholder: 'Search Google or enter URL...',
  searchAria: 'Search Google or enter URL',
  searchAiHint: 'Type a question for AI search...',
  aiSearchTitle: 'Google AI Search',
  themeBtnTitle: 'Customize current page theme & wallpaper',
  settingsBtnTitle: 'Settings',
  quickJumpTitle: 'Quick Launcher (Ctrl+K)',
  appsTitle: 'Google Apps',
  addSite: 'Add Site',
  addSiteTo: (p) => `Add site to ${p}`,
  editShortcutLabel: (t) => `Edit ${t}`,
  deleteShortcutLabel: (t) => `Delete ${t}`,
  siteCount: (n) => (n === 0 ? 'No sites' : n === 1 ? '1 site' : `${n} sites`),
  emptyTitle: 'This page is ready for your favorite sites',
  emptySubtitle: (p) => `Add your first shortcut to organize "${p}" your way.`,
  addFirstSite: 'Add first site',
  addPage: 'Add Page',
  addPageTitle: 'Add New Page',
  editPageTitle: (n) => `Customize "${n}"`,
  prevPage: 'Previous page',
  nextPage: 'Next page',
  editCurrentPage: (n) => `Customize current page ${n}`,
  pagesNavAria: 'Page navigation',
  pagesTablistAria: 'Pages',
  swipeHint: 'Swipe or press Ctrl+K to jump fast',
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',
  confirm: 'Confirm',
  undo: 'Undo',
  remove: 'Remove',
  reset: 'Reset',
  uploading: 'Loading...',
  pageNameLabel: 'Page Name',
  pageNamePlaceholder: 'e.g. Work, Social, Gaming...',
  pageIconLabel: 'Page Icon',
  iconTabIcons: 'Icons',
  iconTabEmoji: 'Emoji',
  iconTabImage: 'Image',
  customEmojiPlaceholder: 'Type any emoji, e.g. 🎯',
  customEmojiAria: 'Custom emoji',
  iconUrlAria: 'Custom icon image URL',
  uploadIconBtn: 'Upload icon from computer',
  pageThemeLabel: 'Independent Page Theme',
  modeDark: 'Dark',
  modeLight: 'Light',
  modeDarkLong: 'Light text (Dark)',
  modeLightLong: 'Dark text (Light)',
  accentColorLabel: 'Accent color',
  customBgLabel: 'Custom wallpaper',
  changeBgLabel: 'Change wallpaper',
  orderLabel: 'Order:',
  moveEarlier: 'Earlier',
  moveLater: 'Later',
  deletePage: 'Delete Page',
  deletePageConfirm: 'Delete this page and its sites?',
  createPageBtn: 'Create Page',
  saveChangesBtn: 'Save Changes',
  errPageName: 'Please enter a page name.',
  errIconImage: 'Please paste an icon image URL or upload an image.',
  errIconUpload: 'Could not load icon image.',
  errBgUpload: 'Could not load wallpaper image.',
  themeModalTitle: (n) => `Theme & Wallpaper — "${n}"`,
  themeModalSub: 'Applies only to this page without affecting your other pages.',
  themePresetsLabel: 'Theme presets',
  overlayLabel: 'Background dim',
  customBgSection: 'Custom background image',
  removeImage: 'Remove image',
  uploadBgLong: 'Upload image from computer (JPG, PNG, WebP)',
  pasteBgUrlLabel: 'Or paste a direct image URL',
  saveThemeBtn: 'Save Theme',
  errImageRead: 'Could not read image file. Try another image.',
  addSiteModalTitle: 'Add Shortcut',
  editSiteModalTitle: 'Edit Shortcut',
  nameLabel: 'Name',
  urlLabel: 'URL',
  customIconUrlLabel: 'Custom Icon URL (Optional)',
  customIconHint: "Leave empty to automatically fetch the site's favicon.",
  iconBgColorLabel: 'Icon Background',
  pageLabel: 'Page',
  saveShortcutBtn: 'Save Shortcut',
  errSiteName: 'Please enter a site name.',
  errSiteUrl: 'Please enter a valid URL.',
  settingsTitle: 'Settings',
  settingsSubtitle: 'Control link behavior, language, display, and backups.',
  languageLabel: 'Language',
  languageHint: 'Automatically switches layout direction between Arabic (RTL) and English (LTR).',
  linkBehaviorTitle: 'Links & Search Behavior',
  openSameTab: 'Same tab',
  openNewTab: 'New tab',
  linkBehaviorHint: 'Applies to shortcut tiles, search queries, and top quick links.',
  displayTitle: 'Display',
  clockFormatLabel: 'Clock format',
  clock12h: '12-hour',
  clock24h: '24-hour',
  quickLinksLabel: 'Show Gmail, Images & Apps links',
  quickLinksHint: 'Hide them for a calmer, more minimal top bar.',
  backupTitle: 'Backup & Restore',
  exportBackupBtn: 'Export backup (JSON)',
  importBackupBtn: 'Import backup',
  backupSuccess: 'Backup imported successfully.',
  backupError: 'Invalid backup JSON file.',
  resetAllBtn: 'Reset to defaults',
  resetConfirmText: 'Erase custom pages and restore defaults?',
  commandPlaceholder: 'Search shortcuts, pages, or actions... (Esc to close)',
  commandEmpty: 'No matching results.',
  commandSectionSites: 'Shortcuts',
  commandSectionPages: 'Pages',
  commandSectionActions: 'Quick Actions',
  commandActionNewPage: 'Add new page',
  commandActionAddSite: 'Add shortcut to current page',
  commandActionTheme: 'Customize current page theme',
  commandActionSettings: 'Open settings',
  commandActionLanguage: 'Switch to العربية',
  commandActionLinkMode: (newTab) =>
    newTab ? 'Switch link mode to: Same tab' : 'Switch link mode to: New tab',
  commandFooterHint: 'Use ↑ ↓ to navigate and Enter to open',
  themeNames: {
    'espresso-warm': 'Espresso Warm',
    'slate-ocean': 'Slate Ocean',
    'twilight-plum': 'Twilight Plum',
    'midnight-forest': 'Midnight Forest',
    'desert-dusk': 'Desert Dusk',
    'amber-glow': 'Amber Glow',
    'cloud-daylight': 'Cloud Daylight',
    'obsidian-mono': 'Obsidian Mono',
  },
  iconLabels: {
    home: 'Home',
    briefcase: 'Work',
    users: 'Social',
    'gamepad-2': 'Gaming',
    'graduation-cap': 'Learning',
    'code-2': 'Code',
    music: 'Music',
    video: 'Video',
    'shopping-bag': 'Shopping',
    bookmark: 'Bookmarks',
    globe: 'Web',
    sparkles: 'AI',
    palette: 'Design',
    folder: 'Files',
    star: 'Favorites',
    heart: 'Interests',
    coffee: 'Break',
    compass: 'Explore',
    layers: 'Projects',
    terminal: 'Terminal',
    camera: 'Photos',
    headphones: 'Podcasts',
    rocket: 'Productivity',
    newspaper: 'News',
  },
  storageFullWarning: 'Local storage is full. Try using a smaller wallpaper image.',
  defaultPageNames: {
    page_home: 'Home',
    page_work: 'Work',
    page_social: 'Social',
  },
  pwaSectionTitle: 'Install as App (Phone & Desktop)',
  pwaReadyHint: 'Add OS New Tab to your home screen to launch it fullscreen without browser chrome.',
  pwaGuideHint: 'Install on Android or iPhone for one-tap access and offline support.',
  pwaInstallBtn: 'Install App',
  pwaInstallShort: 'Install',
  pwaHowToBtn: 'How to install',
  pwaAndroidTitle: 'Android (Chrome)',
  pwaAndroidSteps: 'Tap the browser menu (⋮), then choose "Add to Home screen" or "Install app".',
  pwaIosTitle: 'iPhone / iPad (Safari)',
  pwaIosStep1: '1. Tap the Share button in the Safari toolbar.',
  pwaIosStep2: '2. Scroll down and tap "Add to Home Screen".',
  offlineBanner: 'Offline mode — showing your saved workspace.',
};

export function getTranslations(language: Language): TranslationDict {
  return language === 'en' ? EN : AR;
}

export function getLocalizedPageName(
  page: { id: string; name: string },
  language: Language,
): string {
  const dict = getTranslations(language);
  const arDefault = AR.defaultPageNames[page.id];
  const enDefault = EN.defaultPageNames[page.id];
  // Only auto-translate default seed page names if the user hasn't renamed them
  if (arDefault && enDefault && (page.name === arDefault || page.name === enDefault)) {
    return dict.defaultPageNames[page.id];
  }
  return page.name;
}
