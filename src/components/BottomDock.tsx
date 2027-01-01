import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { Language, ThemeMode, WorkspacePage } from '../types';
import { PageIconDisplay } from './PageIconDisplay';

interface BottomDockProps {
  pages: WorkspacePage[];
  activeIndex: number;
  language: Language;
  themeMode: ThemeMode;
  accentColor: string;
  onSelectPage: (pageId: string) => void;
  onAddPage: () => void;
  onEditPage: (page: WorkspacePage) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export function BottomDock({
  pages,
  activeIndex,
  language,
  themeMode,
  accentColor,
  onSelectPage,
  onAddPage,
  onEditPage,
  onPrevPage,
  onNextPage,
}: BottomDockProps) {
  const activeTabRef = useRef<HTMLButtonElement | null>(null);
  const t = getTranslations(language);
  const isRtl = language === 'ar';

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  }, [activeIndex, pages.length]);

  const isLight = themeMode === 'light';
  const activePage = pages[activeIndex] ?? pages[0];
  const activePageName = activePage ? getLocalizedPageName(activePage, language) : '';
  const canPrev = activeIndex > 0;
  const canNext = activeIndex < pages.length - 1;

  const dockBg = isLight
    ? 'bg-white/75 border-slate-900/12 shadow-[0_14px_40px_rgba(15,23,42,0.12)]'
    : 'bg-neutral-950/48 border-white/18 shadow-[0_14px_40px_rgba(0,0,0,0.45)]';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pb-[max(14px,env(safe-area-inset-bottom))] px-3 sm:px-7 pointer-events-none">
      <div className="w-full flex items-end justify-center relative">
        {/* Subtle brand label preserving original OS New Tab footer */}
        <span
          className={`hidden md:block absolute start-0 bottom-2 text-xs font-medium select-none ${
            isLight ? 'text-slate-600' : 'text-white/65 drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]'
          }`}
        >
          {t.appName}
        </span>

        {/* Floating Bottom Page Dock */}
        <nav
          aria-label={t.pagesNavAria}
          className="pointer-events-auto flex flex-col items-center gap-2 max-w-full"
        >
          {/* Compact dot position indicator */}
          {pages.length > 1 && (
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {pages.map((page, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <span
                    key={page.id}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: isActive ? '20px' : '6px',
                      backgroundColor: isActive
                        ? accentColor
                        : isLight
                          ? 'rgba(15, 23, 42, 0.22)'
                          : 'rgba(255, 255, 255, 0.3)',
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Dock Bar */}
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`flex items-center gap-1 sm:gap-1.5 p-1.5 backdrop-blur-2xl border rounded-2xl max-w-[calc(100vw-24px)] ${dockBg}`}
          >
            {/* Previous page button */}
            {pages.length > 1 && (
              <button
                type="button"
                onClick={onPrevPage}
                disabled={!canPrev}
                aria-label={t.prevPage}
                title={t.prevPage}
                className={`hidden sm:inline-flex min-h-[40px] min-w-[34px] items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-25 disabled:cursor-default ${
                  isLight
                    ? 'text-slate-700 hover:bg-slate-900/8'
                    : 'text-white/75 hover:bg-white/12 hover:text-white'
                }`}
              >
                {isRtl ? (
                  <ChevronRight size={17} aria-hidden="true" />
                ) : (
                  <ChevronLeft size={17} aria-hidden="true" />
                )}
              </button>
            )}

            {/* Horizontally scrollable Page Tabs */}
            <div
              className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label={t.pagesTablistAria}
            >
              {pages.map((page, idx) => {
                const isActive = idx === activeIndex;
                const displayName = getLocalizedPageName(page, language);
                return (
                  <button
                    key={page.id}
                    ref={isActive ? activeTabRef : null}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectPage(page.id)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onEditPage(page);
                    }}
                    title={displayName}
                    className={`dock-pill-transition relative min-h-[44px] px-2.5 sm:px-3.5 rounded-xl flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                      isActive
                        ? isLight
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-white/18 text-white shadow-sm'
                        : isLight
                          ? 'text-slate-600 hover:bg-slate-900/6 hover:text-slate-900'
                          : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                    style={
                      isActive
                        ? {
                            boxShadow: `inset 0 0 0 1px ${page.theme.accentColor}66`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="inline-flex items-center justify-center shrink-0"
                      style={isActive ? { color: page.theme.accentColor } : undefined}
                    >
                      <PageIconDisplay icon={page.icon} size={17} />
                    </span>
                    <span className="max-w-[76px] sm:max-w-[120px] truncate">{displayName}</span>
                  </button>
                );
              })}
            </div>

            {/* Next page button */}
            {pages.length > 1 && (
              <button
                type="button"
                onClick={onNextPage}
                disabled={!canNext}
                aria-label={t.nextPage}
                title={t.nextPage}
                className={`hidden sm:inline-flex min-h-[40px] min-w-[34px] items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-25 disabled:cursor-default ${
                  isLight
                    ? 'text-slate-700 hover:bg-slate-900/8'
                    : 'text-white/75 hover:bg-white/12 hover:text-white'
                }`}
              >
                {isRtl ? (
                  <ChevronLeft size={17} aria-hidden="true" />
                ) : (
                  <ChevronRight size={17} aria-hidden="true" />
                )}
              </button>
            )}

            {/* Vertical divider */}
            <div
              className={`w-px h-6 mx-0.5 shrink-0 ${
                isLight ? 'bg-slate-900/12' : 'bg-white/16'
              }`}
              aria-hidden="true"
            />

            {/* Edit Active Page button */}
            {activePage && (
              <button
                type="button"
                onClick={() => onEditPage(activePage)}
                title={t.editCurrentPage(activePageName)}
                aria-label={t.editCurrentPage(activePageName)}
                className={`min-h-[44px] min-w-[38px] sm:min-w-[40px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  isLight
                    ? 'text-slate-700 hover:bg-slate-900/8'
                    : 'text-white/80 hover:bg-white/14 hover:text-white'
                }`}
              >
                <Pencil size={15} aria-hidden="true" />
              </button>
            )}

            {/* Add New Page button */}
            <button
              type="button"
              onClick={onAddPage}
              title={t.addPageTitle}
              aria-label={t.addPageTitle}
              className="min-h-[44px] min-w-[40px] px-2.5 sm:px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: accentColor,
                color: isLight ? '#ffffff' : '#181211',
              }}
            >
              <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
              <span className="hidden sm:inline">{t.addPage}</span>
            </button>
          </div>
        </nav>

        {/* Subtle swipe/Ctrl+K hint */}
        <span
          className={`hidden lg:block absolute end-0 bottom-2 text-xs select-none ${
            isLight ? 'text-slate-500' : 'text-white/50'
          }`}
        >
          {t.swipeHint}
        </span>
      </div>
    </div>
  );
}
