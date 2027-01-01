import type { PageIconOption, PageTheme, ThemePreset } from '../types';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'espresso-warm',
    name: 'إسبريسو دافئ',
    mode: 'dark',
    accentColor: '#d18d7b',
    shortcutSurface: '#382825',
    previewBackground:
      'radial-gradient(circle at 20% 20%, #6d453b 0%, #382825 48%, #1d1412 100%)',
    backgroundCss:
      'radial-gradient(ellipse 90% 70% at 18% 12%, rgba(209, 141, 123, 0.32) 0%, transparent 58%), radial-gradient(ellipse 75% 65% at 84% 85%, rgba(120, 66, 56, 0.42) 0%, transparent 56%), radial-gradient(circle at 55% 42%, rgba(69, 44, 39, 0.65) 0%, transparent 65%), linear-gradient(155deg, #2b1d1a 0%, #1d1311 52%, #130c0b 100%)',
    overlayOpacity: 0.16,
    modalSurface: '#271b18',
  },
  {
    id: 'slate-ocean',
    name: 'محيط العمل',
    mode: 'dark',
    accentColor: '#38bdf8',
    shortcutSurface: '#1c2b3d',
    previewBackground:
      'radial-gradient(circle at 25% 20%, #1e4b73 0%, #12263c 50%, #0b1420 100%)',
    backgroundCss:
      'radial-gradient(ellipse 85% 65% at 78% 15%, rgba(56, 189, 248, 0.24) 0%, transparent 56%), radial-gradient(ellipse 75% 65% at 15% 86%, rgba(30, 64, 115, 0.48) 0%, transparent 58%), radial-gradient(circle at 50% 45%, rgba(20, 42, 68, 0.55) 0%, transparent 68%), linear-gradient(160deg, #0f1d2e 0%, #0c1724 55%, #070f18 100%)',
    overlayOpacity: 0.18,
    modalSurface: '#132132',
  },
  {
    id: 'twilight-plum',
    name: 'مساء التواصل',
    mode: 'dark',
    accentColor: '#c084fc',
    shortcutSurface: '#2c203d',
    previewBackground:
      'radial-gradient(circle at 22% 25%, #553273 0%, #2a1c3d 52%, #140d1e 100%)',
    backgroundCss:
      'radial-gradient(ellipse 80% 65% at 22% 18%, rgba(192, 132, 252, 0.26) 0%, transparent 56%), radial-gradient(ellipse 75% 60% at 82% 82%, rgba(139, 92, 180, 0.34) 0%, transparent 58%), radial-gradient(circle at 58% 48%, rgba(62, 36, 92, 0.5) 0%, transparent 66%), linear-gradient(160deg, #1f142e 0%, #150e20 54%, #0d0814 100%)',
    overlayOpacity: 0.16,
    modalSurface: '#20162d',
  },
  {
    id: 'midnight-forest',
    name: 'غابة هادئة',
    mode: 'dark',
    accentColor: '#52c4a0',
    shortcutSurface: '#193029',
    previewBackground:
      'radial-gradient(circle at 25% 20%, #235746 0%, #132d24 52%, #0a1713 100%)',
    backgroundCss:
      'radial-gradient(ellipse 80% 65% at 16% 18%, rgba(82, 196, 160, 0.24) 0%, transparent 58%), radial-gradient(ellipse 75% 60% at 85% 80%, rgba(28, 79, 64, 0.48) 0%, transparent 58%), linear-gradient(155deg, #10241d 0%, #0b1a15 56%, #07110e 100%)',
    overlayOpacity: 0.18,
    modalSurface: '#12241e',
  },
  {
    id: 'desert-dusk',
    name: 'رمال الغروب',
    mode: 'dark',
    accentColor: '#e6a972',
    shortcutSurface: '#3b2920',
    previewBackground:
      'radial-gradient(circle at 75% 20%, #8c5234 0%, #44291f 50%, #1c120e 100%)',
    backgroundCss:
      'radial-gradient(ellipse 85% 65% at 75% 18%, rgba(230, 169, 114, 0.30) 0%, transparent 56%), radial-gradient(ellipse 75% 65% at 18% 82%, rgba(140, 74, 52, 0.42) 0%, transparent 58%), linear-gradient(155deg, #2c1d16 0%, #1e130e 56%, #130c09 100%)',
    overlayOpacity: 0.14,
    modalSurface: '#281b15',
  },
  {
    id: 'amber-glow',
    name: 'كهرمان ليلي',
    mode: 'dark',
    accentColor: '#f5b041',
    shortcutSurface: '#332718',
    previewBackground:
      'radial-gradient(circle at 30% 20%, #7d561f 0%, #3a2915 52%, #181109 100%)',
    backgroundCss:
      'radial-gradient(ellipse 80% 60% at 32% 16%, rgba(245, 176, 65, 0.26) 0%, transparent 56%), radial-gradient(ellipse 75% 60% at 80% 84%, rgba(125, 82, 28, 0.38) 0%, transparent 58%), linear-gradient(160deg, #22190f 0%, #17110a 56%, #0f0b07 100%)',
    overlayOpacity: 0.16,
    modalSurface: '#231a10',
  },
  {
    id: 'cloud-daylight',
    name: 'نهار زجاجي',
    mode: 'light',
    accentColor: '#0284c7',
    shortcutSurface: '#ffffff',
    previewBackground:
      'radial-gradient(circle at 20% 20%, #bae6fd 0%, #e2e8f0 55%, #f8fafc 100%)',
    backgroundCss:
      'radial-gradient(ellipse 90% 70% at 15% 15%, rgba(186, 230, 253, 0.85) 0%, transparent 60%), radial-gradient(ellipse 80% 65% at 85% 85%, rgba(224, 231, 255, 0.78) 0%, transparent 58%), radial-gradient(circle at 60% 35%, rgba(254, 243, 199, 0.42) 0%, transparent 55%), linear-gradient(155deg, #f8fafc 0%, #eef2f6 52%, #e2e8f0 100%)',
    overlayOpacity: 0,
    modalSurface: '#f8fafc',
  },
  {
    id: 'obsidian-mono',
    name: 'فحمي أنيق',
    mode: 'dark',
    accentColor: '#e2e8f0',
    shortcutSurface: '#22252a',
    previewBackground:
      'radial-gradient(circle at 25% 20%, #3b4048 0%, #1e2024 55%, #111214 100%)',
    backgroundCss:
      'radial-gradient(ellipse 85% 65% at 22% 16%, rgba(148, 163, 184, 0.18) 0%, transparent 56%), radial-gradient(ellipse 75% 60% at 84% 84%, rgba(71, 85, 105, 0.24) 0%, transparent 58%), linear-gradient(160deg, #17191d 0%, #111215 58%, #0a0b0d 100%)',
    overlayOpacity: 0.16,
    modalSurface: '#181a1f',
  },
];

export const DEFAULT_PRESET_ID = 'espresso-warm';

export function getThemePreset(presetId: string): ThemePreset {
  return THEME_PRESETS.find((preset) => preset.id === presetId) ?? THEME_PRESETS[0];
}

export function createThemeFromPreset(presetId: string): PageTheme {
  const preset = getThemePreset(presetId);
  return {
    presetId: preset.id,
    mode: preset.mode,
    accentColor: preset.accentColor,
    shortcutSurface: preset.shortcutSurface,
    customBgImage: '',
    overlayOpacity: preset.overlayOpacity,
  };
}

export const PAGE_ICON_OPTIONS: PageIconOption[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'briefcase', label: 'عمل' },
  { id: 'users', label: 'تواصل' },
  { id: 'gamepad-2', label: 'ألعاب' },
  { id: 'graduation-cap', label: 'تعلم' },
  { id: 'code-2', label: 'برمجة' },
  { id: 'music', label: 'موسيقى' },
  { id: 'video', label: 'فيديو' },
  { id: 'shopping-bag', label: 'تسوق' },
  { id: 'bookmark', label: 'مفضلة' },
  { id: 'globe', label: 'ويب' },
  { id: 'sparkles', label: 'ذكاء' },
  { id: 'palette', label: 'تصميم' },
  { id: 'folder', label: 'ملفات' },
  { id: 'star', label: 'نجوم' },
  { id: 'heart', label: 'اهتمامات' },
  { id: 'coffee', label: 'استراحة' },
  { id: 'compass', label: 'استكشاف' },
  { id: 'layers', label: 'مشاريع' },
  { id: 'terminal', label: 'طرفية' },
  { id: 'camera', label: 'تصوير' },
  { id: 'headphones', label: 'بودكاست' },
  { id: 'rocket', label: 'إنتاجية' },
  { id: 'newspaper', label: 'أخبار' },
];

export const QUICK_EMOJIS = [
  '🏠',
  '💼',
  '💬',
  '🎮',
  '📚',
  '💻',
  '🎨',
  '🎧',
  '🛒',
  '⚡',
  '🚀',
  '🌍',
  '🎬',
  '☕',
  '✨',
  '⭐',
];
