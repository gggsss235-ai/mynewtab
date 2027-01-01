import {
  createDefaultWorkspace,
  DEFAULT_SETTINGS,
  WORKSPACE_VERSION,
} from '../data/defaults';
import { createThemeFromPreset, DEFAULT_PRESET_ID, getThemePreset } from '../data/themes';
import type {
  AppSettings,
  PageIcon,
  PageTheme,
  Shortcut,
  WorkspacePage,
  WorkspaceState,
} from '../types';

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isLikelyUrl(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^(https?:\/\/)[^\s]+$/i.test(trimmed) || /^[\w-]+(\.[\w-]+)+(\/[^\s]*)?$/i.test(trimmed);
}

export function parseSearchTarget(query: string, aiMode = false): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  if (aiMode) {
    return `https://www.google.com/search?udm=50&q=${encodeURIComponent(trimmed)}`;
  }

  if (isLikelyUrl(trimmed)) {
    return normalizeUrl(trimmed);
  }

  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

export function getFaviconUrl(url: string): string {
  try {
    const parsed = new URL(normalizeUrl(url));
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=128`;
  } catch {
    return '';
  }
}

export function createPage(
  state: WorkspaceState,
  input: {
    name: string;
    icon: PageIcon;
    theme: PageTheme;
    id?: string;
  },
): WorkspaceState {
  const name = input.name.trim();
  if (!name) return state;

  const id = input.id ?? `page_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const newPage: WorkspacePage = {
    id,
    name,
    icon: { ...input.icon },
    theme: { ...input.theme },
    shortcuts: [],
  };

  return {
    ...state,
    activePageId: id,
    pages: [...state.pages, newPage],
  };
}

export function updatePage(
  state: WorkspaceState,
  pageId: string,
  patch: Partial<Pick<WorkspacePage, 'name' | 'icon' | 'theme'>>,
): WorkspaceState {
  return {
    ...state,
    pages: state.pages.map((page) => {
      if (page.id !== pageId) return page;
      return {
        ...page,
        name: patch.name !== undefined ? patch.name.trim() || page.name : page.name,
        icon: patch.icon ? { ...patch.icon } : page.icon,
        theme: patch.theme ? { ...page.theme, ...patch.theme } : page.theme,
      };
    }),
  };
}

export function deletePage(state: WorkspaceState, pageId: string): WorkspaceState {
  if (state.pages.length <= 1) return state;
  const idx = state.pages.findIndex((p) => p.id === pageId);
  if (idx === -1) return state;

  const pages = state.pages.filter((p) => p.id !== pageId);
  let activePageId = state.activePageId;
  if (activePageId === pageId) {
    const fallbackIdx = Math.min(idx, pages.length - 1);
    activePageId = pages[fallbackIdx].id;
  }

  return {
    ...state,
    activePageId,
    pages,
  };
}

export function reorderPages(
  state: WorkspaceState,
  fromIndex: number,
  toIndex: number,
): WorkspaceState {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= state.pages.length ||
    toIndex >= state.pages.length
  ) {
    return state;
  }
  const pages = [...state.pages];
  const [moved] = pages.splice(fromIndex, 1);
  pages.splice(toIndex, 0, moved);
  return { ...state, pages };
}

export function addShortcut(
  state: WorkspaceState,
  pageId: string,
  input: Omit<Shortcut, 'id'> & { id?: string },
): WorkspaceState {
  const title = input.title.trim();
  const url = normalizeUrl(input.url);
  if (!title || !url) return state;

  const shortcut: Shortcut = {
    id: input.id ?? `sc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    url,
    customIcon: input.customIcon.trim(),
    bgColor: input.bgColor || '#382825',
  };

  return {
    ...state,
    pages: state.pages.map((page) =>
      page.id === pageId ? { ...page, shortcuts: [...page.shortcuts, shortcut] } : page,
    ),
  };
}

export function updateShortcut(
  state: WorkspaceState,
  pageId: string,
  shortcutId: string,
  patch: Partial<Omit<Shortcut, 'id'>>,
  targetPageId?: string,
): WorkspaceState {
  const sourcePage = state.pages.find((p) => p.id === pageId);
  const existing = sourcePage?.shortcuts.find((s) => s.id === shortcutId);
  if (!sourcePage || !existing) return state;

  const updated: Shortcut = {
    ...existing,
    title: patch.title !== undefined ? patch.title.trim() || existing.title : existing.title,
    url: patch.url !== undefined ? normalizeUrl(patch.url) || existing.url : existing.url,
    customIcon: patch.customIcon !== undefined ? patch.customIcon.trim() : existing.customIcon,
    bgColor: patch.bgColor ?? existing.bgColor,
  };

  const destinationId =
    targetPageId && state.pages.some((p) => p.id === targetPageId) ? targetPageId : pageId;

  if (destinationId === pageId) {
    return {
      ...state,
      pages: state.pages.map((page) =>
        page.id === pageId
          ? {
              ...page,
              shortcuts: page.shortcuts.map((s) => (s.id === shortcutId ? updated : s)),
            }
          : page,
      ),
    };
  }

  return {
    ...state,
    pages: state.pages.map((page) => {
      if (page.id === pageId) {
        return { ...page, shortcuts: page.shortcuts.filter((s) => s.id !== shortcutId) };
      }
      if (page.id === destinationId) {
        return { ...page, shortcuts: [...page.shortcuts, updated] };
      }
      return page;
    }),
  };
}

export function deleteShortcut(
  state: WorkspaceState,
  pageId: string,
  shortcutId: string,
): WorkspaceState {
  return {
    ...state,
    pages: state.pages.map((page) =>
      page.id === pageId
        ? { ...page, shortcuts: page.shortcuts.filter((s) => s.id !== shortcutId) }
        : page,
    ),
  };
}

export function reorderShortcuts(
  state: WorkspaceState,
  pageId: string,
  fromIndex: number,
  toIndex: number,
): WorkspaceState {
  return {
    ...state,
    pages: state.pages.map((page) => {
      if (page.id !== pageId) return page;
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= page.shortcuts.length ||
        toIndex >= page.shortcuts.length
      ) {
        return page;
      }
      const next = [...page.shortcuts];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...page, shortcuts: next };
    }),
  };
}

/**
 * Calculates rubber-band drag offset for a horizontal swipe track.
 * In LTR, dragging left (negative deltaX) advances toward higher indices.
 * In RTL, dragging right (positive deltaX) advances toward higher indices.
 */
export function computeRubberBandOffset(
  rawDeltaX: number,
  currentIndex: number,
  pageCount: number,
  isRtl = false,
): number {
  const pullingPastStart = currentIndex <= 0 && (isRtl ? rawDeltaX < 0 : rawDeltaX > 0);
  const pullingPastEnd =
    currentIndex >= pageCount - 1 && (isRtl ? rawDeltaX > 0 : rawDeltaX < 0);
  if (pullingPastStart || pullingPastEnd) {
    return rawDeltaX * 0.24;
  }
  return rawDeltaX;
}

/**
 * Determines target page index after a pointer swipe completes.
 * Supports both LTR and RTL horizontal track directions.
 */
export function computeSwipeTargetIndex(params: {
  currentIndex: number;
  pageCount: number;
  deltaX: number;
  velocityX: number; // px per ms
  containerWidth: number;
  isRtl?: boolean;
}): number {
  const { currentIndex, pageCount, deltaX, velocityX, containerWidth, isRtl = false } = params;
  if (pageCount <= 1) return 0;

  const signedDelta = isRtl ? -deltaX : deltaX;
  const signedVelocity = isRtl ? -velocityX : velocityX;

  const distanceThreshold = Math.min(Math.max(containerWidth * 0.16, 65), 160);
  const velocityThreshold = 0.38; // px/ms

  const goNext =
    signedDelta < -distanceThreshold ||
    (signedVelocity < -velocityThreshold && signedDelta < -24);
  const goPrev =
    signedDelta > distanceThreshold ||
    (signedVelocity > velocityThreshold && signedDelta > 24);

  if (goNext) {
    return Math.min(currentIndex + 1, pageCount - 1);
  }
  if (goPrev) {
    return Math.max(currentIndex - 1, 0);
  }
  return currentIndex;
}

function sanitizeShortcut(raw: unknown): Shortcut | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.title !== 'string' || typeof item.url !== 'string') return null;
  const url = normalizeUrl(item.url);
  if (!url) return null;
  return {
    id: typeof item.id === 'string' && item.id ? item.id : `sc_${Math.random().toString(36).slice(2, 8)}`,
    title: item.title.trim() || 'موقع',
    url,
    customIcon: typeof item.customIcon === 'string' ? item.customIcon : '',
    bgColor: typeof item.bgColor === 'string' && item.bgColor ? item.bgColor : '#382825',
  };
}

function sanitizeTheme(raw: unknown): PageTheme {
  const fallback = createThemeFromPreset(DEFAULT_PRESET_ID);
  if (!raw || typeof raw !== 'object') return fallback;
  const t = raw as Record<string, unknown>;
  const preset = getThemePreset(typeof t.presetId === 'string' ? t.presetId : DEFAULT_PRESET_ID);
  return {
    presetId: preset.id,
    mode: t.mode === 'light' || t.mode === 'dark' ? t.mode : preset.mode,
    accentColor:
      typeof t.accentColor === 'string' && t.accentColor ? t.accentColor : preset.accentColor,
    shortcutSurface:
      typeof t.shortcutSurface === 'string' && t.shortcutSurface
        ? t.shortcutSurface
        : preset.shortcutSurface,
    customBgImage: typeof t.customBgImage === 'string' ? t.customBgImage : '',
    overlayOpacity:
      typeof t.overlayOpacity === 'number' && Number.isFinite(t.overlayOpacity)
        ? Math.min(0.75, Math.max(0, t.overlayOpacity))
        : preset.overlayOpacity,
  };
}

function sanitizeIcon(raw: unknown): PageIcon {
  if (!raw || typeof raw !== 'object') return { kind: 'lucide', value: 'globe' };
  const icon = raw as Record<string, unknown>;
  if (
    (icon.kind === 'lucide' || icon.kind === 'emoji' || icon.kind === 'image') &&
    typeof icon.value === 'string' &&
    icon.value.trim()
  ) {
    return { kind: icon.kind, value: icon.value.trim() };
  }
  return { kind: 'lucide', value: 'globe' };
}

function sanitizeSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const s = raw as Record<string, unknown>;
  return {
    language: s.language === 'en' ? 'en' : 'ar',
    openLinksInNewTab:
      typeof s.openLinksInNewTab === 'boolean'
        ? s.openLinksInNewTab
        : DEFAULT_SETTINGS.openLinksInNewTab,
    clock24Hour:
      typeof s.clock24Hour === 'boolean' ? s.clock24Hour : DEFAULT_SETTINGS.clock24Hour,
    showQuickLinks:
      typeof s.showQuickLinks === 'boolean'
        ? s.showQuickLinks
        : DEFAULT_SETTINGS.showQuickLinks,
  };
}

export function updateSettings(
  state: WorkspaceState,
  patch: Partial<AppSettings>,
): WorkspaceState {
  return {
    ...state,
    settings: {
      ...state.settings,
      ...patch,
    },
  };
}

export function searchWorkspaceItems(
  pages: WorkspacePage[],
  query: string,
  getPageDisplayName: (page: WorkspacePage) => string = (p) => p.name,
): {
  pages: WorkspacePage[];
  shortcuts: Array<{ page: WorkspacePage; shortcut: Shortcut }>;
} {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      pages,
      shortcuts: pages.flatMap((page) => page.shortcuts.map((shortcut) => ({ page, shortcut }))),
    };
  }

  return {
    pages: pages.filter(
      (page) =>
        page.name.toLowerCase().includes(q) ||
        getPageDisplayName(page).toLowerCase().includes(q),
    ),
    shortcuts: pages.flatMap((page) =>
      page.shortcuts
        .filter(
          (shortcut) =>
            shortcut.title.toLowerCase().includes(q) ||
            shortcut.url.toLowerCase().includes(q) ||
            getPageDisplayName(page).toLowerCase().includes(q),
        )
        .map((shortcut) => ({ page, shortcut })),
    ),
  };
}

export function migrateOrLoadState(
  rawWorkspaceJson: string | null,
  legacyShortcutsJson?: string | null,
  legacyBgImage?: string | null,
): WorkspaceState {
  if (rawWorkspaceJson) {
    try {
      const parsed = JSON.parse(rawWorkspaceJson) as Partial<WorkspaceState>;
      if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        const pages: WorkspacePage[] = parsed.pages
          .filter((p): p is WorkspacePage => Boolean(p && typeof p === 'object'))
          .map((p, idx) => ({
            id: typeof p.id === 'string' && p.id ? p.id : `page_${idx + 1}`,
            name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `صفحة ${idx + 1}`,
            icon: sanitizeIcon(p.icon),
            theme: sanitizeTheme(p.theme),
            shortcuts: Array.isArray(p.shortcuts)
              ? p.shortcuts.map(sanitizeShortcut).filter((s): s is Shortcut => s !== null)
              : [],
          }));

        if (pages.length > 0) {
          const activePageId = pages.some((p) => p.id === parsed.activePageId)
            ? (parsed.activePageId as string)
            : pages[0].id;
          return {
            version: WORKSPACE_VERSION,
            activePageId,
            pages,
            settings: sanitizeSettings(parsed.settings),
          };
        }
      }
    } catch {
      // Fall through to legacy migration or defaults
    }
  }

  const defaults = createDefaultWorkspace();

  if (legacyShortcutsJson) {
    try {
      const legacyItems = JSON.parse(legacyShortcutsJson);
      if (Array.isArray(legacyItems)) {
        const valid = legacyItems
          .map(sanitizeShortcut)
          .filter((s): s is Shortcut => s !== null);
        if (valid.length > 0) {
          defaults.pages[0].shortcuts = valid;
        }
      }
    } catch {
      // Keep default shortcuts
    }
  }

  if (legacyBgImage && typeof legacyBgImage === 'string' && legacyBgImage.trim()) {
    defaults.pages[0].theme.customBgImage = legacyBgImage.trim();
  }

  return defaults;
}
