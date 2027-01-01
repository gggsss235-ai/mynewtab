import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import { BottomDock } from './components/BottomDock';
import { PageModal } from './components/PageModal';
import { ShortcutModal } from './components/ShortcutModal';
import { ShortcutsGrid } from './components/ShortcutsGrid';
import { ThemeModal } from './components/ThemeModal';
import { TopBar } from './components/TopBar';
import {
  LEGACY_BG_KEY,
  LEGACY_SHORTCUTS_KEY,
  WORKSPACE_STORAGE_KEY,
} from './data/defaults';
import { getThemePreset } from './data/themes';
import type { PageIcon, PageTheme, Shortcut, WorkspacePage, WorkspaceState } from './types';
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
  updateShortcut,
} from './utils/workspaceLogic';

function loadInitialWorkspace(): WorkspaceState {
  try {
    return migrateOrLoadState(
      window.localStorage.getItem(WORKSPACE_STORAGE_KEY),
      window.localStorage.getItem(LEGACY_SHORTCUTS_KEY),
      window.localStorage.getItem(LEGACY_BG_KEY),
    );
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
    lastX: number;
    lastTime: number;
    lockedAxis: 'none' | 'x' | 'y';
  } | null>(null);

  const activeIndex = useMemo(() => {
    const idx = workspace.pages.findIndex((p) => p.id === workspace.activePageId);
    return idx >= 0 ? idx : 0;
  }, [workspace.pages, workspace.activePageId]);

  const activePage = workspace.pages[activeIndex] ?? workspace.pages[0];
  const anyModalOpen = pageModalOpen || themeModalOpen || shortcutModalState.open;

  // Persist workspace safely to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
      if (storageWarning) setStorageWarning('');
    } catch {
      setStorageWarning('مساحة التخزين المحلي ممتلئة. جرّب صورة خلفية أصغر حجماً.');
    }
  }, [workspace, storageWarning]);

  // Sync document theme tone for better native scrollbar/selection ergonomics
  useEffect(() => {
    document.documentElement.dataset.themeMode = activePage.theme.mode;
  }, [activePage.theme.mode]);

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

  // Keyboard navigation between pages when no input or modal is focused
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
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

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToIndex(activeIndex - 1);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, anyModalOpen, goToIndex]);

  // Horizontal trackpad / wheel swipe gesture
  function handleWheel(e: ReactWheelEvent<HTMLDivElement>) {
    if (anyModalOpen || workspace.pages.length <= 1) return;
    if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4) {
      const now = Date.now();
      if (now - wheelLockRef.current < 420) return;
      wheelLockRef.current = now;
      if (e.deltaX < 0) {
        goToIndex(activeIndex + 1);
      } else {
        goToIndex(activeIndex - 1);
      }
    }
  }

  // Pointer drag swipe (touch + mouse on empty workspace background)
  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (anyModalOpen || workspace.pages.length <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, select, textarea, [data-shortcut-card="true"]',
      )
    ) {
      return;
    }

    swipeSessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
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

    session.lastX = e.clientX;
    session.lastTime = performance.now();
    setDragOffsetPx(computeRubberBandOffset(deltaX, activeIndex, workspace.pages.length, true));
  }

  function finishPointerSwipe(e: ReactPointerEvent<HTMLDivElement>) {
    const session = swipeSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    if (session.lockedAxis === 'x') {
      const deltaX = e.clientX - session.startX;
      const elapsed = Math.max(16, performance.now() - session.lastTime + 40);
      const velocityX = deltaX / Math.max(elapsed, 80);
      const width = viewportRef.current?.clientWidth || window.innerWidth;

      const nextIndex = computeSwipeTargetIndex({
        currentIndex: activeIndex,
        pageCount: workspace.pages.length,
        deltaX,
        velocityX,
        containerWidth: width,
        isRtl: true,
      });
      goToIndex(nextIndex);
    }

    swipeSessionRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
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

  // Theme modal handler (updates only active page)
  function handleSaveTheme(theme: PageTheme) {
    setWorkspace((prev) => updatePage(prev, activePage.id, { theme }));
    setThemeModalOpen(false);
  }

  // Shortcut modal handlers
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

  return (
    <div
      data-active-page-id={activePage.id}
      data-active-page-index={activeIndex}
      data-active-theme={activePage.theme.presetId}
      data-theme-mode={activePage.theme.mode}
      className="relative w-screen h-screen overflow-hidden select-none"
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
              {/* Measured contrast scrim */}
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
        onOpenTheme={() => setThemeModalOpen(true)}
      />

      {/* Full-Viewport Swipeable Pages Track (RTL layout matches Arabic page dock order) */}
      <main
        ref={viewportRef}
        dir="rtl"
        data-testid="swipe-viewport"
        onWheel={handleWheel}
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
              : 'swipe-track-transition transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
          style={{
            transform: `translate3d(calc(${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
          }}
        >
          {workspace.pages.map((page, idx) => (
            <section
              key={page.id}
              dir="rtl"
              role="tabpanel"
              aria-label={page.name}
              aria-hidden={idx !== activeIndex}
              className="w-full h-full shrink-0 overflow-y-auto os-scroll pt-[96px] sm:pt-[118px] pb-[124px] px-4 sm:px-10 cursor-auto"
            >
              <ShortcutsGrid
                page={page}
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

      {/* Subtle storage quota warning if user uploads huge image */}
      {storageWarning && (
        <div
          role="status"
          className="fixed top-[80px] left-1/2 -translate-x-1/2 z-40 rounded-xl bg-rose-600/90 text-white px-4 py-2 text-xs font-medium shadow-lg"
        >
          {storageWarning}
        </div>
      )}

      {/* Floating Bottom Page Dock */}
      <BottomDock
        pages={workspace.pages}
        activeIndex={activeIndex}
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

      {/* Add / Edit Page Modal */}
      <PageModal
        open={pageModalOpen}
        editingPage={editingPage}
        pageIndex={editingPageIndex}
        pageCount={workspace.pages.length}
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
        onClose={() => setThemeModalOpen(false)}
        onSave={handleSaveTheme}
      />

      {/* Add / Edit Shortcut Modal */}
      <ShortcutModal
        open={shortcutModalState.open}
        pages={workspace.pages}
        sourcePageId={shortcutModalState.sourcePageId || activePage.id}
        editingShortcut={shortcutModalState.editing}
        themeMode={activePage.theme.mode}
        accentColor={activePage.theme.accentColor}
        onClose={() => setShortcutModalState({ open: false, sourcePageId: '', editing: null })}
        onSave={handleSaveShortcut}
      />
    </div>
  );
}
