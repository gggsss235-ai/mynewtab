import { useEffect, useRef, useState } from 'react';
import { Command, LayoutGrid, Palette, Search, Settings, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { getTranslations } from '../i18n/translations';
import type { AppSettings, ThemeMode } from '../types';
import { parseSearchTarget } from '../utils/workspaceLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  themeMode: ThemeMode;
  accentColor: string;
  settings: AppSettings;
  onOpenTheme: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
}

function formatClock(now: Date, clock24Hour: boolean, language: AppSettings['language']): string {
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const locale = language === 'ar' ? 'en-US' : 'en-US';
  const dateStr = now.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  if (clock24Hour) {
    const hours24 = String(now.getHours()).padStart(2, '0');
    return `${hours24}:${minutes} ${dateStr}`;
  }

  let hours = now.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm} ${dateStr}`;
}

export function TopBar({
  themeMode,
  accentColor,
  settings,
  onOpenTheme,
  onOpenSettings,
  onOpenCommandPalette,
}: TopBarProps) {
  const [clockText, setClockText] = useState(() =>
    formatClock(new Date(), settings.clock24Hour, settings.language),
  );
  const [query, setQuery] = useState('');
  const [aiHint, setAiHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = getTranslations(settings.language);
  const linkTarget = settings.openLinksInNewTab ? '_blank' : '_self';
  const linkRel = settings.openLinksInNewTab ? 'noopener noreferrer' : undefined;

  useEffect(() => {
    setClockText(formatClock(new Date(), settings.clock24Hour, settings.language));
    const timer = window.setInterval(() => {
      setClockText(formatClock(new Date(), settings.clock24Hour, settings.language));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.clock24Hour, settings.language]);

  const isLight = themeMode === 'light';
  const glassClass = isLight
    ? 'bg-white/70 border-slate-900/12 text-slate-900 shadow-[0_8px_24px_rgba(15,23,42,0.08)]'
    : 'bg-white/12 border-white/22 text-white shadow-[0_6px_20px_rgba(0,0,0,0.3)]';
  const btnHoverClass = isLight
    ? 'hover:bg-white/95 hover:border-slate-900/20'
    : 'hover:bg-white/22 hover:border-white/40';

  function navigateTo(url: string) {
    if (settings.openLinksInNewTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const target = parseSearchTarget(query, false);
    if (!target) return;
    navigateTo(target);
  }

  function handleAiSearch() {
    const target = parseSearchTarget(query, true);
    if (!target) {
      setAiHint(true);
      inputRef.current?.focus();
      return;
    }
    setAiHint(false);
    navigateTo(target);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-30 min-h-[72px] pt-[env(safe-area-inset-top)] px-3 sm:px-7 flex items-center justify-between gap-2 sm:gap-5 pointer-events-none">
      {/* Zone 1: Live Clock & Date */}
      <div className="pointer-events-auto hidden md:flex items-center shrink-0">
        <div dir="ltr" className={`backdrop-blur-xl border rounded-xl px-4 py-2 ${glassClass}`}>
          <span className="text-[15px] font-semibold tracking-[0.02em] tabular-nums whitespace-nowrap">
            {clockText}
          </span>
        </div>
      </div>

      {/* Zone 2: Centered Search Bar with AI Search Button & Quick Launcher trigger */}
      <div className="pointer-events-auto flex-1 max-w-[620px] mx-auto min-w-0">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className={`flex items-center backdrop-blur-xl border rounded-full py-1.5 ps-3 sm:ps-4 pe-1.5 sm:pe-2 transition-all duration-200 ${glassClass} focus-within:ring-2`}
          style={{
            ['--tw-ring-color' as string]: `${accentColor}66`,
          }}
        >
          <Search
            size={17}
            className={`shrink-0 me-2 sm:me-2.5 ${isLight ? 'text-slate-500' : 'text-white/70'}`}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (aiHint) setAiHint(false);
            }}
            placeholder={aiHint ? t.searchAiHint : t.searchPlaceholder}
            aria-label={t.searchAria}
            autoComplete="off"
            className={`w-full min-w-0 bg-transparent border-none outline-none text-[13px] sm:text-[15px] truncate ${
              isLight
                ? 'text-slate-900 placeholder:text-slate-500'
                : 'text-white placeholder:text-white/60'
            }`}
          />

          <button
            type="button"
            onClick={onOpenCommandPalette}
            title={t.quickJumpTitle}
            aria-label={t.quickJumpTitle}
            className={`hidden sm:inline-flex items-center justify-center rounded-full p-1.5 me-1 transition-colors cursor-pointer shrink-0 ${
              isLight
                ? 'text-slate-500 hover:bg-slate-900/8 hover:text-slate-900'
                : 'text-white/60 hover:bg-white/14 hover:text-white'
            }`}
          >
            <Command size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleAiSearch}
            title={t.aiSearchTitle}
            aria-label={t.aiSearchTitle}
            className={`ms-1 shrink-0 inline-flex items-center gap-1 rounded-full border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${
              isLight
                ? 'bg-slate-900/6 border-slate-900/12 text-slate-800 hover:bg-slate-900/12'
                : 'bg-white/10 border-white/18 text-white hover:bg-white/20'
            }`}
          >
            <Sparkles size={13} style={{ color: accentColor }} aria-hidden="true" />
            <span>AI</span>
          </button>
        </form>
      </div>

      {/* Zone 3: Install App (PWA), Theme, Settings & Optional Quick Links */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <PWAInstallButton
          language={settings.language}
          themeMode={themeMode}
          accentColor={accentColor}
          variant="compact"
        />

        <button
          type="button"
          onClick={onOpenTheme}
          title={t.themeBtnTitle}
          aria-label={t.themeBtnTitle}
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center backdrop-blur-xl border rounded-xl px-2.5 transition-all duration-200 cursor-pointer whitespace-nowrap hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          <Palette size={18} style={{ color: accentColor }} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title={t.settingsBtnTitle}
          aria-label={t.settingsBtnTitle}
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center backdrop-blur-xl border rounded-xl px-2.5 transition-all duration-200 cursor-pointer whitespace-nowrap hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          <Settings size={18} aria-hidden="true" />
        </button>

        {settings.showQuickLinks && (
          <>
            <a
              href="https://mail.google.com"
              target={linkTarget}
              rel={linkRel}
              title="Gmail"
              className={`hidden sm:inline-flex min-h-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-3.5 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
            >
              Gmail
            </a>

            <a
              href="https://images.google.com"
              target={linkTarget}
              rel={linkRel}
              title="Images"
              className={`hidden lg:inline-flex min-h-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-3.5 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
            >
              Images
            </a>

            <a
              href="https://about.google/products/"
              target={linkTarget}
              rel={linkRel}
              title={t.appsTitle}
              aria-label={t.appsTitle}
              className={`hidden sm:inline-flex min-h-[40px] min-w-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-2.5 transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
            >
              <LayoutGrid size={18} aria-hidden="true" />
            </a>
          </>
        )}
      </div>
    </header>
  );
}
