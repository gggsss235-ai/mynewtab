export type PageIconKind = 'lucide' | 'emoji' | 'image';

export interface PageIcon {
  kind: PageIconKind;
  value: string;
}

export type ThemeMode = 'dark' | 'light';

export type Language = 'ar' | 'en';

export interface AppSettings {
  language: Language;
  openLinksInNewTab: boolean;
  clock24Hour: boolean;
  showQuickLinks: boolean;
}

export interface PageTheme {
  presetId: string;
  mode: ThemeMode;
  accentColor: string;
  shortcutSurface: string;
  customBgImage: string;
  overlayOpacity: number; // 0 to 0.75
}

export interface ThemePreset {
  id: string;
  name: string;
  mode: ThemeMode;
  accentColor: string;
  shortcutSurface: string;
  previewBackground: string;
  backgroundCss: string;
  overlayOpacity: number;
  modalSurface: string;
}

export interface Shortcut {
  id: string;
  title: string;
  url: string;
  customIcon: string;
  bgColor: string;
}

export interface WorkspacePage {
  id: string;
  name: string;
  icon: PageIcon;
  theme: PageTheme;
  shortcuts: Shortcut[];
}

export interface WorkspaceState {
  version: number;
  activePageId: string;
  pages: WorkspacePage[];
  settings: AppSettings;
}

export interface PageIconOption {
  id: string;
  label: string;
}
