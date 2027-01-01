import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Globe,
  Palette,
  Plus,
  Search,
  Settings,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { AppSettings, Shortcut, ThemeMode, WorkspacePage } from '../types';
import { getFaviconUrl, searchWorkspaceItems } from '../utils/workspaceLogic';
import { PageIconDisplay } from './PageIconDisplay';

interface CommandPaletteProps {
  open: boolean;
  pages: WorkspacePage[];
  settings: AppSettings;
  themeMode: ThemeMode;
  accentColor: string;
  onClose: () => void;
  onSelectPage: (pageId: string) => void;
  onOpenShortcut: (shortcut: Shortcut) => void;
  onAddPage: () => void;
  onAddSite: () => void;
  onOpenTheme: () => void;
  onOpenSettings: () => void;
  onToggleLanguage: () => void;
  onToggleLinkMode: () => void;
}

interface PaletteEntry {
  key: string;
  section: 'sites' | 'pages' | 'actions';
  title: string;
  subtitle?: string;
  icon: ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  pages,
  settings,
  themeMode,
  accentColor,
  onClose,
  onSelectPage,
  onOpenShortcut,
  onAddPage,
  onAddSite,
  onOpenTheme,
  onOpenSettings,
  onToggleLanguage,
  onToggleLinkMode,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = getTranslations(settings.language);
  const isLight = themeMode === 'light';

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const getName = (p: WorkspacePage) => getLocalizedPageName(p, settings.language);
    const filtered = searchWorkspaceItems(pages, query, getName);

    const siteEntries: PaletteEntry[] = filtered.shortcuts
      .slice(0, 12)
      .map(({ page, shortcut }) => {
        const domain = (() => {
          try {
            return new URL(shortcut.url).hostname.replace(/^www\./, '');
          } catch {
            return shortcut.url;
          }
        })();
        return {
          key: `sc-${page.id}-${shortcut.id}`,
          section: 'sites',
          title: shortcut.title,
          subtitle: `${getName(page)} · ${domain}`,
          icon: (
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center overflow-hidden shrink-0"
              style={{ backgroundColor: shortcut.bgColor || '#382825' }}
            >
              <img
                src={shortcut.customIcon || getFaviconUrl(shortcut.url)}
                alt=""
                width={18}
                height={18}
                referrerPolicy="no-referrer"
                className="w-[18px] h-[18px] object-contain"
              />
            </div>
          ),
          run: () => {
            onClose();
            onOpenShortcut(shortcut);
          },
        };
      });

    const pageEntries: PaletteEntry[] = filtered.pages.map((page) => ({
      key: `pg-${page.id}`,
      section: 'pages',
      title: getName(page),
      subtitle: t.siteCount(page.shortcuts.length),
      icon: (
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
            isLight ? 'bg-slate-200/80' : 'bg-white/10'
          }`}
          style={{ color: page.theme.accentColor }}
        >
          <PageIconDisplay icon={page.icon} size={16} />
        </div>
      ),
      run: () => {
        onSelectPage(page.id);
        onClose();
      },
    }));

    const q = query.trim().toLowerCase();
    const rawActions: PaletteEntry[] = [
      {
        key: 'act-new-page',
        section: 'actions',
        title: t.commandActionNewPage,
        icon: <Plus size={16} />,
        run: () => {
          onClose();
          onAddPage();
        },
      },
      {
        key: 'act-add-site',
        section: 'actions',
        title: t.commandActionAddSite,
        icon: <ArrowUpRight size={16} />,
        run: () => {
          onClose();
          onAddSite();
        },
      },
      {
        key: 'act-theme',
        section: 'actions',
        title: t.commandActionTheme,
        icon: <Palette size={16} />,
        run: () => {
          onClose();
          onOpenTheme();
        },
      },
      {
        key: 'act-settings',
        section: 'actions',
        title: t.commandActionSettings,
        icon: <Settings size={16} />,
        run: () => {
          onClose();
          onOpenSettings();
        },
      },
      {
        key: 'act-lang',
        section: 'actions',
        title: t.commandActionLanguage,
        icon: <Globe size={16} />,
        run: () => {
          onToggleLanguage();
          onClose();
        },
      },
      {
        key: 'act-link-mode',
        section: 'actions',
        title: t.commandActionLinkMode(settings.openLinksInNewTab),
        icon: <ExternalLink size={16} />,
        run: () => {
          onToggleLinkMode();
          onClose();
        },
      },
    ];

    const actionEntries = q
      ? rawActions.filter((a) => a.title.toLowerCase().includes(q))
      : rawActions;

    return [...siteEntries, ...pageEntries, ...actionEntries];
  }, [
    pages,
    query,
    settings.language,
    settings.openLinksInNewTab,
    isLight,
    t,
    onClose,
    onOpenShortcut,
    onSelectPage,
    onAddPage,
    onAddSite,
    onOpenTheme,
    onOpenSettings,
    onToggleLanguage,
    onToggleLinkMode,
  ]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (entries.length ? (prev + 1) % entries.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) =>
          entries.length ? (prev - 1 + entries.length) % entries.length : 0,
        );
      } else if (e.key === 'Enter' && entries[activeIdx]) {
        e.preventDefault();
        entries[activeIdx].run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, entries, activeIdx, onClose]);

  if (!open) return null;

  const surfaceClass = isLight
    ? 'bg-white/95 text-slate-900 border-slate-900/12'
    : 'bg-[#1f1817]/95 text-[#f5ece9] border-white/15';
  const mutedText = isLight ? 'text-slate-500' : 'text-white/55';
  const dividerClass = isLight ? 'border-slate-200' : 'border-white/10';

  const sections: Array<{ id: PaletteEntry['section']; label: string }> = [
    { id: 'sites', label: t.commandSectionSites },
    { id: 'pages', label: t.commandSectionPages },
    { id: 'actions', label: t.commandSectionActions },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.quickJumpTitle}
      onClick={onClose}
    >
      <div
        dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
        className={`w-full max-w-[540px] rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[72vh] ${surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${dividerClass}`}>
          <Search size={18} className={mutedText} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.commandPlaceholder}
            aria-label={t.quickJumpTitle}
            className={`w-full bg-transparent outline-none text-sm ${
              isLight
                ? 'text-slate-900 placeholder:text-slate-400'
                : 'text-white placeholder:text-white/45'
            }`}
          />
          <kbd
            dir="ltr"
            className={`hidden sm:inline-block px-2 py-0.5 rounded-md text-[11px] font-mono border shrink-0 ${
              isLight
                ? 'bg-slate-100 border-slate-300 text-slate-500'
                : 'bg-white/8 border-white/15 text-white/60'
            }`}
          >
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div className="overflow-y-auto os-scroll p-2 space-y-2">
          {entries.length === 0 ? (
            <div className={`py-10 text-center text-sm ${mutedText}`}>{t.commandEmpty}</div>
          ) : (
            sections.map((section) => {
              const items = entries
                .map((item, globalIdx) => ({ item, globalIdx }))
                .filter(({ item }) => item.section === section.id);
              if (items.length === 0) return null;
              return (
                <div key={section.id}>
                  <div className={`px-3 py-1 text-[11px] font-medium ${mutedText}`}>
                    {section.label}
                  </div>
                  <div className="space-y-0.5">
                    {items.map(({ item, globalIdx }) => {
                      const active = globalIdx === activeIdx;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onMouseEnter={() => setActiveIdx(globalIdx)}
                          onClick={item.run}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-start transition-colors cursor-pointer ${
                            active
                              ? isLight
                                ? 'bg-slate-900/7 text-slate-900'
                                : 'bg-white/14 text-white'
                              : isLight
                                ? 'text-slate-700 hover:bg-slate-900/5'
                                : 'text-white/85 hover:bg-white/8'
                          }`}
                          style={
                            active
                              ? { boxShadow: `inset 0 0 0 1px ${accentColor}55` }
                              : undefined
                          }
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`shrink-0 flex items-center justify-center ${
                                item.section === 'actions' ? mutedText : ''
                              }`}
                            >
                              {item.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">{item.title}</div>
                              {item.subtitle && (
                                <div className={`text-[11px] truncate ${mutedText}`}>
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-4 py-2 border-t text-[11px] flex items-center justify-between ${dividerClass} ${mutedText}`}
        >
          <span>{t.commandFooterHint}</span>
          <span dir="ltr" className="font-mono">
            Ctrl + K
          </span>
        </div>
      </div>
    </div>
  );
}
