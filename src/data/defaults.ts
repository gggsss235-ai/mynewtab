import type { AppSettings, Shortcut, WorkspaceState } from '../types';
import { createThemeFromPreset } from './themes';

export const WORKSPACE_VERSION = 2;
export const WORKSPACE_STORAGE_KEY = 'os_new_tab_workspace_v2';
export const OLD_WORKSPACE_STORAGE_KEY = 'os_new_tab_workspace_v1';
export const LEGACY_SHORTCUTS_KEY = 'modern_os_shortcuts';
export const LEGACY_BG_KEY = 'modern_os_custom_bg';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ar',
  openLinksInNewTab: false,
  clock24Hour: false,
  showQuickLinks: true,
};

export const ORIGINAL_DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: 'sc_1', title: 'YouTube', url: 'https://www.youtube.com', customIcon: '', bgColor: '#3f2723' },
  { id: 'sc_2', title: 'Google', url: 'https://www.google.com', customIcon: '', bgColor: '#3b2b27' },
  { id: 'sc_3', title: 'Udemy', url: 'https://www.udemy.com', customIcon: '', bgColor: '#3e2723' },
  { id: 'sc_4', title: 'Wikipedia', url: 'https://www.wikipedia.org', customIcon: '', bgColor: '#2f2928' },
  { id: 'sc_5', title: 'Translate', url: 'https://translate.google.com', customIcon: '', bgColor: '#243040' },
  { id: 'sc_6', title: 'Maps', url: 'https://maps.google.com', customIcon: '', bgColor: '#23332d' },
  { id: 'sc_7', title: 'Gemini', url: 'https://gemini.google.com', customIcon: '', bgColor: '#222c38' },
  { id: 'sc_8', title: 'ChatGPT', url: 'https://chatgpt.com', customIcon: '', bgColor: '#212e2b' },
  { id: 'sc_9', title: 'Netflix', url: 'https://www.netflix.com', customIcon: '', bgColor: '#3a1f21' },
];

export const WORK_DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: 'wk_1', title: 'Gmail', url: 'https://mail.google.com', customIcon: '', bgColor: '#233042' },
  { id: 'wk_2', title: 'Google Drive', url: 'https://drive.google.com', customIcon: '', bgColor: '#1f3644' },
  { id: 'wk_3', title: 'Calendar', url: 'https://calendar.google.com', customIcon: '', bgColor: '#21354a' },
  { id: 'wk_4', title: 'GitHub', url: 'https://github.com', customIcon: '', bgColor: '#1c2430' },
  { id: 'wk_5', title: 'Notion', url: 'https://www.notion.so', customIcon: '', bgColor: '#252d3a' },
  { id: 'wk_6', title: 'Figma', url: 'https://www.figma.com', customIcon: '', bgColor: '#292c44' },
];

export const SOCIAL_DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: 'so_1', title: 'X', url: 'https://x.com', customIcon: '', bgColor: '#281f38' },
  { id: 'so_2', title: 'Instagram', url: 'https://www.instagram.com', customIcon: '', bgColor: '#3d2238' },
  { id: 'so_3', title: 'Reddit', url: 'https://www.reddit.com', customIcon: '', bgColor: '#3d252a' },
  { id: 'so_4', title: 'LinkedIn', url: 'https://www.linkedin.com', customIcon: '', bgColor: '#232844' },
  { id: 'so_5', title: 'WhatsApp', url: 'https://web.whatsapp.com', customIcon: 'https://www.google.com/s2/favicons?domain=whatsapp.com&sz=128', bgColor: '#1f3430' },
  { id: 'so_6', title: 'Discord', url: 'https://discord.com/app', customIcon: '', bgColor: '#2a2645' },
];

export function createDefaultWorkspace(): WorkspaceState {
  return {
    version: WORKSPACE_VERSION,
    activePageId: 'page_home',
    settings: { ...DEFAULT_SETTINGS },
    pages: [
      {
        id: 'page_home',
        name: 'الرئيسية',
        icon: { kind: 'lucide', value: 'home' },
        theme: createThemeFromPreset('espresso-warm'),
        shortcuts: ORIGINAL_DEFAULT_SHORTCUTS.map((s) => ({ ...s })),
      },
      {
        id: 'page_work',
        name: 'العمل',
        icon: { kind: 'lucide', value: 'briefcase' },
        theme: createThemeFromPreset('slate-ocean'),
        shortcuts: WORK_DEFAULT_SHORTCUTS.map((s) => ({ ...s })),
      },
      {
        id: 'page_social',
        name: 'التواصل',
        icon: { kind: 'lucide', value: 'users' },
        theme: createThemeFromPreset('twilight-plum'),
        shortcuts: SOCIAL_DEFAULT_SHORTCUTS.map((s) => ({ ...s })),
      },
    ],
  };
}
