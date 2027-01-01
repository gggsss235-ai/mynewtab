import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, Palette, Search, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ThemeMode } from '../types';
import { parseSearchTarget } from '../utils/workspaceLogic';

interface TopBarProps {
  themeMode: ThemeMode;
  accentColor: string;
  onOpenTheme: () => void;
}

function formatClock(now: Date): string {
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${hours}:${minutes} ${ampm} ${dateStr}`;
}

export function TopBar({ themeMode, accentColor, onOpenTheme }: TopBarProps) {
  const [clockText, setClockText] = useState(() => formatClock(new Date()));
  const [query, setQuery] = useState('');
  const [aiHint, setAiHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isLight = themeMode === 'light';
  const glassClass = isLight
    ? 'bg-white/70 border-slate-900/12 text-slate-900 shadow-[0_8px_24px_rgba(15,23,42,0.08)]'
    : 'bg-white/12 border-white/22 text-white shadow-[0_6px_20px_rgba(0,0,0,0.3)]';
  const btnHoverClass = isLight
    ? 'hover:bg-white/95 hover:border-slate-900/20'
    : 'hover:bg-white/22 hover:border-white/40';

  function navigateTo(url: string) {
    window.open(url, '_blank', 'noopener,noreferrer');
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
    <header className="fixed top-0 left-0 right-0 z-30 h-[72px] px-4 sm:px-7 flex items-center justify-between gap-3 sm:gap-6 pointer-events-none">
      {/* Zone 1: Live Clock & Date */}
      <div className="pointer-events-auto hidden md:flex items-center shrink-0">
        <div
          dir="ltr"
          className={`backdrop-blur-xl border rounded-xl px-4 py-2 ${glassClass}`}
        >
          <span className="text-[15px] font-semibold tracking-[0.02em] tabular-nums whitespace-nowrap">
            {clockText}
          </span>
        </div>
      </div>

      {/* Zone 2: Centered Search Bar with AI Search Button */}
      <div className="pointer-events-auto flex-1 max-w-[620px] mx-auto">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className={`flex items-center backdrop-blur-xl border rounded-full py-1.5 ps-4 pe-2 transition-all duration-200 ${glassClass} focus-within:ring-2`}
          style={{
            boxShadow: isLight
              ? '0 8px 24px rgba(15, 23, 42, 0.08)'
              : '0 6px 20px rgba(0, 0, 0, 0.3)',
            ['--tw-ring-color' as string]: `${accentColor}66`,
          }}
        >
          <Search
            size={18}
            className={`shrink-0 me-2.5 ${isLight ? 'text-slate-500' : 'text-white/70'}`}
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
            placeholder={
              aiHint ? 'اكتب سؤالك للبحث بالذكاء الاصطناعي...' : 'ابحث في Google أو أدخل رابطاً...'
            }
            aria-label="ابحث في Google أو أدخل رابطاً"
            autoComplete="off"
            className={`w-full min-w-0 bg-transparent border-none outline-none text-[15px] ${
              isLight
                ? 'text-slate-900 placeholder:text-slate-500'
                : 'text-white placeholder:text-white/60'
            }`}
          />
          <button
            type="button"
            onClick={handleAiSearch}
            title="بحث Google AI"
            aria-label="بحث Google AI"
            className={`ms-2 shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${
              isLight
                ? 'bg-slate-900/6 border-slate-900/12 text-slate-800 hover:bg-slate-900/12'
                : 'bg-white/10 border-white/18 text-white hover:bg-white/20'
            }`}
          >
            <Sparkles size={14} style={{ color: accentColor }} aria-hidden="true" />
            <span>AI</span>
          </button>
        </form>
      </div>

      {/* Zone 3: Quick Links & Per-Page Theme Action */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenTheme}
          title="تخصيص ثيم وخلفية الصفحة الحالية"
          aria-label="تخصيص ثيم الصفحة الحالية"
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center backdrop-blur-xl border rounded-xl px-2.5 transition-all duration-200 cursor-pointer whitespace-nowrap hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          <Palette size={18} style={{ color: accentColor }} aria-hidden="true" />
        </button>

        <a
          href="https://mail.google.com"
          target="_blank"
          rel="noopener noreferrer"
          title="Gmail"
          className={`hidden sm:inline-flex min-h-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-3.5 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          Gmail
        </a>

        <a
          href="https://images.google.com"
          target="_blank"
          rel="noopener noreferrer"
          title="Images"
          className={`hidden lg:inline-flex min-h-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-3.5 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          Images
        </a>

        <a
          href="https://about.google/products/"
          target="_blank"
          rel="noopener noreferrer"
          title="Google Apps"
          aria-label="تطبيقات Google"
          className={`hidden sm:inline-flex min-h-[40px] min-w-[40px] items-center justify-center backdrop-blur-xl border rounded-xl px-2.5 transition-all duration-200 whitespace-nowrap shrink-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${glassClass} ${btnHoverClass}`}
        >
          <LayoutGrid size={18} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
