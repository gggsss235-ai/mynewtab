import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../i18n/translations';
import type { Language, ThemeMode } from '../types';

interface PWAInstallButtonProps {
  language: Language;
  themeMode: ThemeMode;
  accentColor: string;
  variant?: 'settings' | 'compact';
}

export function PWAInstallButton({
  language,
  themeMode,
  accentColor,
  variant = 'settings',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isExtension, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Never show inside Chrome extension or when already running as an installed app
  if (isExtension || isInstalled) {
    return null;
  }

  const t = getTranslations(language);
  const isLight = themeMode === 'light';

  // Compact header trigger: only display when browser fires beforeinstallprompt
  if (variant === 'compact') {
    if (!isInstallable) return null;
    return (
      <button
        type="button"
        onClick={() => void install()}
        title={t.pwaInstallBtn}
        aria-label={t.pwaInstallBtn}
        className={`h-9 sm:h-[42px] px-3 rounded-full border backdrop-blur-md flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-all shrink-0 ${
          isLight
            ? 'bg-white/75 border-slate-900/12 text-slate-800 hover:bg-white'
            : 'bg-white/10 border-white/16 text-white/95 hover:bg-white/18'
        }`}
      >
        <Download size={14} aria-hidden="true" style={{ color: accentColor }} />
        <span className="hidden md:inline whitespace-nowrap">{t.pwaInstallShort}</span>
      </button>
    );
  }

  // Settings panel section: supports 1-tap install AND clear iOS/Android manual steps
  const handlePrimaryClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide((prev) => !prev);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-medium flex items-center gap-2">
            <Smartphone size={15} style={{ color: accentColor }} aria-hidden="true" />
            <span>{t.pwaSectionTitle}</span>
          </div>
          <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-white/65'}`}>
            {isInstallable ? t.pwaReadyHint : t.pwaGuideHint}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrimaryClick}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-all hover:brightness-110 active:scale-95 shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: accentColor,
            color: isLight ? '#ffffff' : '#181211',
          }}
        >
          <Download size={14} aria-hidden="true" />
          <span>{isInstallable ? t.pwaInstallBtn : t.pwaHowToBtn}</span>
        </button>
      </div>

      {showGuide && !isInstallable && (
        <div
          className={`rounded-xl border p-3.5 text-xs space-y-2 relative ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-700'
              : 'bg-white/6 border-white/12 text-white/80'
          }`}
        >
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            aria-label={t.close}
            className={`absolute top-2 end-2 w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer ${
              isLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-white/55'
            }`}
          >
            <X size={13} />
          </button>

          {isIOS ? (
            <div className="pe-6 space-y-1">
              <div className="font-semibold">
                <bdi dir="ltr">{t.pwaIosTitle}</bdi>
              </div>
              <p>{t.pwaIosStep1}</p>
              <p>{t.pwaIosStep2}</p>
            </div>
          ) : (
            <div className="pe-6 space-y-2">
              <div className="space-y-0.5">
                <div className="font-semibold">
                  <bdi dir="ltr">{t.pwaAndroidTitle}</bdi>
                </div>
                <p>{t.pwaAndroidSteps}</p>
              </div>
              <div className="space-y-0.5">
                <div className="font-semibold">
                  <bdi dir="ltr">{t.pwaIosTitle}</bdi>
                </div>
                <p>{t.pwaIosStep1}</p>
                <p>{t.pwaIosStep2}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
