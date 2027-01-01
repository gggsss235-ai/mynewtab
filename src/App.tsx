import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import { BottomDock } from './components/BottomDock';
import { CommandPalette } from './components/CommandPalette';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PageModal } from './components/PageModal';
import { SettingsModal } from './components/SettingsModal';
import { ShortcutModal } from './components/ShortcutModal';
import { ShortcutsGrid } from './components/ShortcutsGrid';
import { ThemeModal } from './components/ThemeModal';
import { TopBar } from './components/TopBar';
import {
  createDefaultWorkspace,
  LEGACY_BG_KEY,
  LEGACY_SHORTCUTS_KEY,
  OLD_WORKSPACE_STORAGE_KEY,
  WORKSPACE_STORAGE_KEY,
} from './data/defaults';
import { getThemePreset } from './data/themes';
import { getLocalizedPageName, getTranslations } from './i18n/translations';
import type {
  AppSettings,
  PageIcon,
  PageTheme,
  Shortcut,
  WorkspacePage,
  WorkspaceState,
} from './types';
import {
  addShortcut,
  computeRubberBandOffset,
  computeSwipeTargetIndex,
  createPage,
  deletePage,
  deleteShortcut,
  migrateOrLoadState,
  reorderPages,
  reorderShortcuts,
  updatePage,
  updateSettings,
  updateShortcut,
} from './utils/workspaceLogic';

function loadInitialWorkspace(): WorkspaceState {
  try {
    // Purge legacy keys from earlier versions so stale personal sites never leak back
    window.localStorage.removeItem(OLD_WORKSPACE_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_SHORTCUTS_KEY);
    window.localStorage.removeItem(LEGACY_BG_KEY);
    return migrateOrLoadState(window.localStorage.getItem(WORKSPACE_STORAGE_KEY));
  } catch {
    return migrateOrLoadState(null);
  }
}

function getPageBackgroundStyle(page: WorkspacePage) {
  const preset = getThemePreset(page.theme.presetId);
  if (page.theme.customBgImage) {
    return {
      backgroundImage: `url("${page.theme.customBgImage}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    };
  }
  return {
    backgroundImage: preset.backgroundCss,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(loadInitialWorkspace);
  const [storageWarning, setStorageWarning] = useState('');

  // Modal state
  const [pageModalOpen, setPageModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<WorkspacePage | null>(null);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutModalState, setShortcutModalState] = useState<{
    open: boolean;
    sourcePageId: string;
    editing: Shortcut | null;
  }>({ open: false, sourcePageId: '', editing: null });

  // Swipe gesture state
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const wheelLockRef = useRef(0);
  const swipeSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    sampleX: number;
    sampleTime: number;
    lastX: number;
    lastTime: number;
    lockedAxis: 'none' | 'x' | 'y';
  } | null>(null);
  const touchSessionRef = useRef<{
    startX: number;
    startY: number;
    sampleX: number;
    sampleTime: number;
    lastX: number;
    lastTime: number;
    lockedAxis: 'none' | 'x' | 'y';
  } | null>(null);
  const suppressClickRef = useRef(false);
  const suppressClickTimerRef = useRef<number | null>(null);

  const activeIndex = useMemo(() => {
    const idx = workspace.pages.findIndex((p) => p.id === workspace.activePageId);
    return idx >= 0 ? idx : 0;
  }, [workspace.pages, workspace.activePageId]);

  const activePage = workspace.pages[activeIndex] ?? workspace.pages[0];
  const { settings } = workspace;
  const isRtl = settings.language === 'ar';
  const t = getTranslations(settings.language);
  const anyModalOpen =
    pageModalOpen ||
    themeModalOpen ||
    settingsModalOpen ||
    commandOpen ||
    shortcutModalState.open;

  // Persist workspace safely to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
      if (storageWarning) setStorageWarning('');
    } catch {
      setStorageWarning(t.storageFullWarning);
    }
  }, [workspace, storageWarning, t.storageFullWarning]);

  // Sync document lang, direction & theme mode globally
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.dataset.themeMode = activePage.theme.mode;
  }, [settings.language, isRtl, activePage.theme.mode]);

  const goToIndex = useCallback(
    (index: number) => {
      const bounded = Math.max(0, Math.min(index, workspace.pages.length - 1));
      const target = workspace.pages[bounded];
      if (!target) return;
      setWorkspace((prev) =>
        prev.activePageId === target.id ? prev : { ...prev, activePageId: target.id },
      );
    },
    [workspace.pages],
  );

  // Global keyboard shortcuts: Ctrl+K Quick Launcher & Arrow keys page switch
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (isRtl) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToIndex(activeIndex + 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToIndex(activeIndex - 1);
        }
      } else {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToIndex(activeIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToIndex(activeIndex - 1);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, anyModalOpen, isRtl, goToIndex]);

  // Horizontal trackpad / wheel swipe gesture
  function handleWheel(e: ReactWheelEvent<HTMLDivElement>) {
    if (anyModalOpen || workspace.pages.length <= 1) return;
    if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4) {
      const now = Date.now();
      if (now - wheelLockRef.current < 420) return;
      wheelLockRef.current = now;
      const delta = isRtl ? -e.deltaX : e.deltaX;
      if (delta > 0) {
        goToIndex(activeIndex + 1);
      } else {
        goToIndex(activeIndex - 1);
      }
    }
  }

  // Keep fresh swipe parameters inside refs for native passive:false touch listeners
  const swipeStateRef = useRef({
    activeIndex,
    pageCount: workspace.pages.length,
    isRtl,
    anyModalOpen,
    goToIndex,
  });
  swipeStateRef.current = {
    activeIndex,
    pageCount: workspace.pages.length,
    isRtl,
    anyModalOpen,
    goToIndex,
  };

  // Native mobile touch swipe anywhere on viewport (including starting on shortcut cards)
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    function clearSuppressTimer() {
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = null;
      }
    }

    function scheduleSuppressReset() {
      clearSuppressTimer();
      suppressClickTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressClickTimerRef.current = null;
      }, 320);
    }

    function onTouchStart(e: TouchEvent) {
      clearSuppressTimer();
      suppressClickRef.current = false;

      const { anyModalOpen: modalOpen, pageCount } = swipeStateRef.current;
      if (modalOpen || pageCount <= 1 || e.touches.length !== 1) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, select, textarea, [data-no-swipe="true"]')) {
        return;
      }

      const touch = e.touches[0];
      const now = performance.now();
      touchSessionRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        sampleX: touch.clientX,
        sampleTime: now,
        lastX: touch.clientX,
        lastTime: now,
        lockedAxis: 'none',
      };
    }

    function onTouchMove(e: TouchEvent) {
      const session = touchSessionRef.current;
      if (!session || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - session.startX;
      const deltaY = touch.clientY - session.startY;
      const { activeIndex: curIdx, pageCount, isRtl: rtl } = swipeStateRef.current;

      if (session.lockedAxis === 'none') {
        if (Math.abs(deltaX) > 8 && Math.abs(deltaX) > Math.abs(deltaY) * 1.1) {
          session.lockedAxis = 'x';
          suppressClickRef.current = true;
          setIsDragging(true);
        } else if (Math.abs(deltaY) > 8) {
          session.lockedAxis = 'y';
          return;
        } else {
          return;
        }
      }

      if (session.lockedAxis !== 'x') return;

      if (e.cancelable) {
        e.preventDefault();
      }

      const now = performance.now();
      if (now - session.lastTime >= 35) {
        session.sampleX = session.lastX;
        session.sampleTime = session.lastTime;
      }
      session.lastX = touch.clientX;
      session.lastTime = now;
      setDragOffsetPx(computeRubberBandOffset(deltaX, curIdx, pageCount, rtl));
    }

    function finishTouch(e: TouchEvent, cancelled = false) {
      const session = touchSessionRef.current;
      if (!session) return;

      if (session.lockedAxis === 'x') {
        const touch = e.changedTouches[0];
        const endX = touch ? touch.clientX : session.lastX;
        const deltaX = endX - session.startX;
        const dt = Math.max(16, performance.now() - session.sampleTime);
        const velocityX = (endX - session.sampleX) / dt;
        const width = viewportRef.current?.clientWidth || window.innerWidth;
        const {
          activeIndex: curIdx,
          pageCount,
          isRtl: rtl,
          goToIndex: jump,
        } = swipeStateRef.current;

        if (!cancelled) {
          const nextIndex = computeSwipeTargetIndex({
            currentIndex: curIdx,
            pageCount,
            deltaX,
            velocityX,
            containerWidth: width,
            isRtl: rtl,
          });
          jump(nextIndex);
        }
        scheduleSuppressReset();
      }

      touchSessionRef.current = null;
      setIsDragging(false);
      setDragOffsetPx(0);
    }

    function onTouchEnd(e: TouchEvent) {
      finishTouch(e, false);
    }

    function onTouchCancel(e: TouchEvent) {
      finishTouch(e, true);
    }

    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: false });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      clearSuppressTimer();
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      viewport.removeEventListener('touchend', onTouchEnd);
      viewport.removeEventListener('touchcancel', onTouchCancel);
    };
  }, []);

  // Mouse drag swipe on empty workspace background (touch is handled natively above)
  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (anyModalOpen || workspace.pages.length <= 1) return;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest('button, a, input, select, textarea, [data-shortcut-card="true"]')
    ) {
      return;
    }

    const now = performance.now();
    swipeSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      sampleX: e.clientX,
      sampleTime: now,
      lastX: e.clientX,
      lastTime: now,
      lockedAxis: 'none',
    };
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const session = swipeSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    const deltaX = e.clientX - session.startX;
    const deltaY = e.clientY - session.startY;

    if (session.lockedAxis === 'none') {
      if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
        session.lockedAxis = 'x';
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors on synthetic events
        }
      } else if (Math.abs(deltaY) > 10) {
        session.lockedAxis = 'y';
        return;
      } else {
        return;
      }
    }

    if (session.lockedAxis !== 'x') return;

    const now = performance.now();
    if (now - session.lastTime >= 35) {
      session.sampleX = session.lastX;
      session.sampleTime = session.lastTime;
    }
    session.lastX = e.clientX;
    session.lastTime = now;
    setDragOffsetPx(computeRubberBandOffset(deltaX, activeIndex, workspace.pages.length, isRtl));
  }

  function finishPointerSwipe(e: ReactPointerEvent<HTMLDivElement>) {
    const session = swipeSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    if (session.lockedAxis === 'x') {
      const deltaX = e.clientX - session.startX;
      const dt = Math.max(16, performance.now() - session.sampleTime);
      const velocityX = (e.clientX - session.sampleX) / dt;
      const width = viewportRef.current?.clientWidth || window.innerWidth;

      const nextIndex = computeSwipeTargetIndex({
        currentIndex: activeIndex,
        pageCount: workspace.pages.length,
        deltaX,
        velocityX,
        containerWidth: width,
        isRtl,
      });
      goToIndex(nextIndex);
    }

    swipeSessionRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  }

  // Settings & Backup Handlers
  function handleUpdateSettings(patch: Partial<AppSettings>) {
    setWorkspace((prev) => updateSettings(prev, patch));
  }

  function handleExportBackup() {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `os-new-tab-backup-${dateStamp}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleImportBackup(jsonText: string): boolean {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.pages) || !parsed.pages.length) {
        return false;
      }
      const next = migrateOrLoadState(jsonText);
      setWorkspace(next);
      return true;
    } catch {
      return false;
    }
  }

  function handleResetWorkspace() {
    setWorkspace(createDefaultWorkspace());
    setSettingsModalOpen(false);
  }

  function openShortcutTarget(shortcut: Shortcut) {
    if (settings.openLinksInNewTab) {
      window.open(shortcut.url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = shortcut.url;
    }
  }

  // Page modal handlers
  function openAddPageModal() {
    setEditingPage(null);
    setPageModalOpen(true);
  }

  function openEditPageModal(page: WorkspacePage) {
    setEditingPage(page);
    setPageModalOpen(true);
  }

  function handleSavePage(data: { name: string; icon: PageIcon; theme: PageTheme }) {
    if (editingPage) {
      setWorkspace((prev) => updatePage(prev, editingPage.id, data));
    } else {
      setWorkspace((prev) => createPage(prev, data));
    }
    setPageModalOpen(false);
    setEditingPage(null);
  }

  function handleDeletePage(pageId: string) {
    setWorkspace((prev) => deletePage(prev, pageId));
    setPageModalOpen(false);
    setEditingPage(null);
  }

  function handleReorderPages(fromIndex: number, toIndex: number) {
    setWorkspace((prev) => reorderPages(prev, fromIndex, toIndex));
  }

  function handleSaveTheme(theme: PageTheme) {
    setWorkspace((prev) => updatePage(prev, activePage.id, { theme }));
    setThemeModalOpen(false);
  }

  function openAddShortcut(pageId: string) {
    setShortcutModalState({ open: true, sourcePageId: pageId, editing: null });
  }

  function openEditShortcut(pageId: string, shortcut: Shortcut) {
    setShortcutModalState({ open: true, sourcePageId: pageId, editing: shortcut });
  }

  function handleSaveShortcut(data: {
    title: string;
    url: string;
    customIcon: string;
    bgColor: string;
    targetPageId: string;
  }) {
    const { sourcePageId, editing } = shortcutModalState;
    if (editing) {
      setWorkspace((prev) =>
        updateShortcut(
          prev,
          sourcePageId,
          editing.id,
          {
            title: data.title,
            url: data.url,
            customIcon: data.customIcon,
            bgColor: data.bgColor,
          },
          data.targetPageId,
        ),
      );
    } else {
      setWorkspace((prev) =>
        addShortcut(prev, data.targetPageId, {
          title: data.title,
          url: data.url,
          customIcon: data.customIcon,
          bgColor: data.bgColor,
        }),
      );
    }
    setShortcutModalState({ open: false, sourcePageId: '', editing: null });
  }

  const editingPageIndex = editingPage
    ? workspace.pages.findIndex((p) => p.id === editingPage.id)
    : -1;

  const trackOffsetPercent = isRtl ? activeIndex * 100 : -activeIndex * 100;

  return (
    <div
      data-active-page-id={activePage.id}
      data-active-page-index={activeIndex}
      data-active-theme={activePage.theme.presetId}
      data-theme-mode={activePage.theme.mode}
      data-language={settings.language}
      className="relative w-screen h-dvh overflow-hidden select-none"
    >
      {/* Cross-fading Independent Per-Page Background Layers */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        {workspace.pages.map((page, idx) => {
          const isCurrent = idx === activeIndex;
          const isLight = page.theme.mode === 'light';
          return (
            <div
              key={page.id}
              className="theme-fade-layer absolute inset-0 transition-opacity duration-500 ease-out"
              style={{
                opacity: isCurrent ? 1 : 0,
                ...getPageBackgroundStyle(page),
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: isLight
                    ? `rgba(248, 250, 252, ${page.theme.overlayOpacity * 0.7})`
                    : `rgba(8, 7, 7, ${page.theme.overlayOpacity})`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Top Glass Header Bar */}
      <TopBar
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        settings={settings}
        onOpenTheme={() => setThemeModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      {/* Full-Viewport Swipeable Pages Track */}
      <main
        ref={viewportRef}
        dir={isRtl ? 'rtl' : 'ltr'}
        data-testid="swipe-viewport"
        onWheel={handleWheel}
        onClickCapture={(e) => {
          if (suppressClickRef.current) {
            e.preventDefault();
            e.stopPropagation();
            suppressClickRef.current = false;
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerSwipe}
        onPointerCancel={finishPointerSwipe}
        className={`relative w-full h-full overflow-hidden touch-pan-y ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          data-testid="swipe-track"
          className={`flex h-full will-change-transform ${
            isDragging
              ? ''
              : 'swipe-track-transition transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
          style={{
            transform: `translate3d(calc(${trackOffsetPercent}% + ${dragOffsetPx}px), 0, 0)`,
          }}
        >
          {workspace.pages.map((page, idx) => (
            <section
              key={page.id}
              dir={isRtl ? 'rtl' : 'ltr'}
              role="tabpanel"
              aria-label={getLocalizedPageName(page, settings.language)}
              aria-hidden={idx !== activeIndex}
              className="w-full h-full shrink-0 overflow-y-auto overflow-x-hidden touch-pan-y os-scroll pt-[calc(88px+env(safe-area-inset-top))] sm:pt-[118px] pb-[calc(140px+env(safe-area-inset-bottom))] px-4 sm:px-10 cursor-auto"
            >
              <ShortcutsGrid
                page={page}
                language={settings.language}
                openLinksInNewTab={settings.openLinksInNewTab}
                onAddShortcut={openAddShortcut}
                onEditShortcut={openEditShortcut}
                onDeleteShortcut={(pageId, shortcutId) =>
                  setWorkspace((prev) => deleteShortcut(prev, pageId, shortcutId))
                }
                onReorderShortcuts={(pageId, fromIdx, toIdx) =>
                  setWorkspace((prev) => reorderShortcuts(prev, pageId, fromIdx, toIdx))
                }
              />
            </section>
          ))}
        </div>
      </main>

      {storageWarning && (
        <div
          role="status"
          className="fixed top-[80px] left-1/2 -translate-x-1/2 z-40 rounded-xl bg-rose-600/90 text-white px-4 py-2 text-xs font-medium shadow-lg"
        >
          {storageWarning}
        </div>
      )}

      <OfflineIndicator language={settings.language} />

      {/* Floating Bottom Page Dock */}
      <BottomDock
        pages={workspace.pages}
        activeIndex={activeIndex}
        language={settings.language}
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        onSelectPage={(pageId) =>
          setWorkspace((prev) =>
            prev.activePageId === pageId ? prev : { ...prev, activePageId: pageId },
          )
        }
        onAddPage={openAddPageModal}
        onEditPage={openEditPageModal}
        onPrevPage={() => goToIndex(activeIndex - 1)}
        onNextPage={() => goToIndex(activeIndex + 1)}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsModalOpen}
        settings={settings}
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        onClose={() => setSettingsModalOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetAll={handleResetWorkspace}
      />

      {/* Ctrl+K Quick Launcher */}
      <CommandPalette
        open={commandOpen}
        pages={workspace.pages}
        settings={settings}
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        onClose={() => setCommandOpen(false)}
        onSelectPage={(pageId) =>
          setWorkspace((prev) =>
            prev.activePageId === pageId ? prev : { ...prev, activePageId: pageId },
          )
        }
        onOpenShortcut={openShortcutTarget}
        onAddPage={openAddPageModal}
        onAddSite={() => openAddShortcut(activePage.id)}
        onOpenTheme={() => setThemeModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onToggleLanguage={() =>
          handleUpdateSettings({ language: settings.language === 'ar' ? 'en' : 'ar' })
        }
        onToggleLinkMode={() =>
          handleUpdateSettings({ openLinksInNewTab: !settings.openLinksInNewTab })
        }
      />

      {/* Add / Edit Page Modal */}
      <PageModal
        open={pageModalOpen}
        editingPage={editingPage}
        pageIndex={editingPageIndex}
        pageCount={workspace.pages.length}
        language={settings.language}
        activeThemeMode={activePage.theme.mode}
        onClose={() => {
          setPageModalOpen(false);
          setEditingPage(null);
        }}
        onSave={handleSavePage}
        onDelete={handleDeletePage}
        onMove={handleReorderPages}
      />

      {/* Quick Per-Page Theme Modal */}
      <ThemeModal
        open={themeModalOpen}
        page={activePage}
        language={settings.language}
        onClose={() => setThemeModalOpen(false)}
        onSave={handleSaveTheme}
      />

      {/* Add / Edit Shortcut Modal */}
      <ShortcutModal
        open={shortcutModalState.open}
        pages={workspace.pages}
        sourcePageId={shortcutModalState.sourcePageId || activePage.id}
        editingShortcut={shortcutModalState.editing}
        language={settings.language}
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        onClose={() => setShortcutModalState({ open: false, sourcePageId: '', editing: null })}
        onSave={handleSaveShortcut}
      />
    </div>
  );
}
