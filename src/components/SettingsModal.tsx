import { useEffect, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { getTranslations } from '../i18n/translations';
import type { AppSettings, ThemeMode } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  themeMode: ThemeMode;
  accentColor: string;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
  onResetAll: () => void;
}

export function SettingsModal({
  open,
  settings,
  themeMode,
  accentColor,
  onClose,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetAll,
}: SettingsModalProps) {
  const [backupMessage, setBackupMessage] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const t = getTranslations(settings.language);
  const isLight = themeMode === 'light';

  useEffect(() => {
    if (!open) return;
    setBackupMessage(null);
    setConfirmReset(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const surfaceClass = isLight
    ? 'bg-white/95 text-slate-900 border-slate-900/12'
    : 'bg-[#1f1817]/95 text-[#f5ece9] border-white/15';
  const dividerClass = isLight ? 'border-slate-200' : 'border-white/10';
  const mutedText = isLight ? 'text-slate-600' : 'text-white/65';
  const segWrap = isLight ? 'bg-slate-100' : 'bg-white/8';
  const segActive = isLight ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/20 text-white';
  const segIdle = isLight
    ? 'text-slate-600 hover:bg-slate-200/70'
    : 'text-white/65 hover:bg-white/10';

  function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => setBackupMessage({ kind: 'err', text: t.backupError });
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportBackup(content);
      setBackupMessage(
        ok ? { kind: 'ok', text: t.backupSuccess } : { kind: 'err', text: t.backupError },
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
        className={`w-full max-w-[500px] max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${dividerClass}`}>
          <div>
            <h3 id="settings-modal-title" className="text-lg font-semibold">
              {t.settingsTitle}
            </h3>
            <p className={`text-xs mt-0.5 ${mutedText}`}>{t.settingsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isLight ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-white/70'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto os-scroll px-6 py-5 space-y-5">
          {/* Language */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm font-medium">{t.languageLabel}</div>
              <p className={`text-xs mt-0.5 ${mutedText}`}>{t.languageHint}</p>
            </div>
            <div className={`flex items-center gap-1 p-1 rounded-xl shrink-0 ${segWrap}`}>
              <button
                type="button"
                aria-pressed={settings.language === 'ar'}
                onClick={() => onUpdateSettings({ language: 'ar' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  settings.language === 'ar' ? segActive : segIdle
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                aria-pressed={settings.language === 'en'}
                onClick={() => onUpdateSettings({ language: 'en' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  settings.language === 'en' ? segActive : segIdle
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Link Opening Behavior */}
          <div className={`pt-4 border-t ${dividerClass} flex items-start justify-between gap-4`}>
            <div className="min-w-0">
              <div className="text-sm font-medium">{t.linkBehaviorTitle}</div>
              <p className={`text-xs mt-0.5 ${mutedText}`}>{t.linkBehaviorHint}</p>
            </div>
            <div className={`flex items-center gap-1 p-1 rounded-xl shrink-0 ${segWrap}`}>
              <button
                type="button"
                aria-pressed={!settings.openLinksInNewTab}
                onClick={() => onUpdateSettings({ openLinksInNewTab: false })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  !settings.openLinksInNewTab ? segActive : segIdle
                }`}
              >
                {t.openSameTab}
              </button>
              <button
                type="button"
                aria-pressed={settings.openLinksInNewTab}
                onClick={() => onUpdateSettings({ openLinksInNewTab: true })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  settings.openLinksInNewTab ? segActive : segIdle
                }`}
              >
                {t.openNewTab}
              </button>
            </div>
          </div>

          {/* Display Options */}
          <div className={`pt-4 border-t ${dividerClass} space-y-4`}>
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm font-medium">{t.clockFormatLabel}</div>
              <div className={`flex items-center gap-1 p-1 rounded-xl shrink-0 ${segWrap}`}>
                <button
                  type="button"
                  aria-pressed={!settings.clock24Hour}
                  onClick={() => onUpdateSettings({ clock24Hour: false })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    !settings.clock24Hour ? segActive : segIdle
                  }`}
                >
                  {t.clock12h}
                </button>
                <button
                  type="button"
                  aria-pressed={settings.clock24Hour}
                  onClick={() => onUpdateSettings({ clock24Hour: true })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    settings.clock24Hour ? segActive : segIdle
                  }`}
                >
                  {t.clock24h}
                </button>
              </div>
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-medium">{t.quickLinksLabel}</div>
                <p className={`text-xs mt-0.5 ${mutedText}`}>{t.quickLinksHint}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showQuickLinks}
                aria-label={t.quickLinksLabel}
                onClick={() => onUpdateSettings({ showQuickLinks: !settings.showQuickLinks })}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  settings.showQuickLinks
                    ? ''
                    : isLight
                      ? 'bg-slate-300'
                      : 'bg-white/20'
                }`}
                style={settings.showQuickLinks ? { backgroundColor: accentColor } : undefined}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.showQuickLinks
                      ? settings.language === 'ar'
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : settings.language === 'ar'
                        ? '-translate-x-1'
                        : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Install App (PWA — hidden inside Chrome extension & standalone mode) */}
          {typeof window !== 'undefined' &&
            window.location.protocol !== 'chrome-extension:' &&
            !(
              window.matchMedia?.('(display-mode: standalone)').matches ||
              (window.navigator as unknown as { standalone?: boolean }).standalone === true
            ) && (
              <div className={`pt-4 border-t ${dividerClass}`}>
                <PWAInstallButton
                  language={settings.language}
                  themeMode={themeMode}
                  accentColor={accentColor}
                  variant="settings"
                />
              </div>
            )}

          {/* Backup & Restore */}
          <div className={`pt-4 border-t ${dividerClass} space-y-3`}>
            <div className="text-sm font-medium">{t.backupTitle}</div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onExportBackup}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                    : 'bg-white/8 border-white/16 text-white/90 hover:bg-white/14'
                }`}
              >
                <Download size={14} aria-hidden="true" />
                <span>{t.exportBackupBtn}</span>
              </button>

              <label
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                    : 'bg-white/8 border-white/16 text-white/90 hover:bg-white/14'
                }`}
              >
                <Upload size={14} aria-hidden="true" />
                <span>{t.importBackupBtn}</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
            </div>

            {backupMessage && (
              <p
                role="status"
                className={`text-xs font-medium ${
                  backupMessage.kind === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {backupMessage.text}
              </p>
            )}
          </div>

          {/* Reset */}
          <div className={`pt-4 border-t ${dividerClass} flex flex-wrap items-center justify-between gap-3`}>
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2.5 w-full justify-between">
                <span className="text-xs text-rose-400 font-medium">{t.resetConfirmText}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="h-8 px-3 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer hover:bg-rose-600"
                  >
                    {t.confirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className={`h-8 px-2.5 rounded-lg text-xs cursor-pointer ${mutedText}`}
                  >
                    {t.undo}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/12 rounded-lg px-2.5 py-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>{t.resetAllBtn}</span>
              </button>
            )}

            {!confirmReset && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-5 py-2 text-sm font-semibold cursor-pointer transition-all hover:brightness-110 active:scale-95"
                style={{
                  backgroundColor: accentColor,
                  color: isLight ? '#ffffff' : '#181211',
                }}
              >
                {t.close}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
