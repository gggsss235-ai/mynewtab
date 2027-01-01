import { useEffect, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { createThemeFromPreset, THEME_PRESETS } from '../data/themes';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { Language, PageTheme, WorkspacePage } from '../types';
import { readImageAsDataUrl } from '../utils/imageUpload';

interface ThemeModalProps {
  open: boolean;
  page: WorkspacePage;
  language: Language;
  onClose: () => void;
  onSave: (theme: PageTheme) => void;
}

export function ThemeModal({ open, page, language, onClose, onSave }: ThemeModalProps) {
  const [draft, setDraft] = useState<PageTheme>(page.theme);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const t = getTranslations(language);
  const pageName = getLocalizedPageName(page, language);

  useEffect(() => {
    if (!open) return;
    setDraft({ ...page.theme });
    setUrlInput(page.theme.customBgImage.startsWith('data:') ? '' : page.theme.customBgImage);
    setError('');
  }, [open, page]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isLight = page.theme.mode === 'light';
  const surfaceClass = isLight
    ? 'bg-white/95 text-slate-900 border-slate-900/12'
    : 'bg-[#1f1817]/95 text-[#f5ece9] border-white/15';
  const inputClass = isLight
    ? 'bg-slate-100/90 border-slate-300/80 text-slate-900 placeholder:text-slate-400 focus:border-slate-500'
    : 'bg-white/8 border-white/14 text-white placeholder:text-white/40 focus:border-white/45';
  const mutedText = isLight ? 'text-slate-600' : 'text-white/65';
  const tabIdle = isLight
    ? 'text-slate-600 hover:bg-slate-200/70'
    : 'text-white/65 hover:bg-white/10';
  const tabActive = isLight ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/18 text-white';

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const dataUrl = await readImageAsDataUrl(file, 1600, 0.8);
      setDraft((prev) => ({ ...prev, customBgImage: dataUrl }));
      setUrlInput('');
    } catch {
      setError(t.errImageRead);
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const finalTheme: PageTheme = {
      ...draft,
      customBgImage: urlInput.trim() ? urlInput.trim() : draft.customBgImage,
    };
    onSave(finalTheme);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
      onClick={onClose}
    >
      <div
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className={`w-full max-w-[490px] max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <div className="min-w-0">
            <h3 id="theme-modal-title" className="text-lg font-semibold truncate">
              {t.themeModalTitle(pageName)}
            </h3>
            <p className={`text-xs mt-0.5 ${mutedText}`}>{t.themeModalSub}</p>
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

        <form onSubmit={handleSubmit} className="overflow-y-auto os-scroll px-6 py-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-medium ${mutedText}`}>{t.themePresetsLabel}</span>
              <div
                className={`flex items-center gap-1 p-0.5 rounded-lg ${
                  isLight ? 'bg-slate-100' : 'bg-white/8'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, mode: 'dark' }))}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    draft.mode === 'dark' ? tabActive : tabIdle
                  }`}
                >
                  {t.modeDarkLong}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, mode: 'light' }))}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    draft.mode === 'light' ? tabActive : tabIdle
                  }`}
                >
                  {t.modeLightLong}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {THEME_PRESETS.map((preset) => {
                const selected = draft.presetId === preset.id && !draft.customBgImage && !urlInput;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setUrlInput('');
                      setDraft(createThemeFromPreset(preset.id));
                    }}
                    className={`rounded-xl overflow-hidden border text-start transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-offset-1 ring-offset-transparent'
                        : isLight
                          ? 'border-slate-200 hover:border-slate-400'
                          : 'border-white/12 hover:border-white/35'
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: preset.accentColor,
                            ['--tw-ring-color' as string]: `${preset.accentColor}80`,
                          }
                        : undefined
                    }
                  >
                    <div
                      className="h-11 w-full relative"
                      style={{ background: preset.previewBackground }}
                    >
                      <span
                        className="absolute bottom-1.5 end-1.5 w-3 h-3 rounded-full border border-white/60"
                        style={{ backgroundColor: preset.accentColor }}
                      />
                    </div>
                    <div
                      className={`px-2 py-1.5 text-[11px] font-medium truncate ${
                        isLight ? 'bg-slate-50 text-slate-800' : 'bg-white/6 text-white/90'
                      }`}
                    >
                      {t.themeNames[preset.id] ?? preset.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="themeAccentPicker" className={`block text-xs font-medium mb-2 ${mutedText}`}>
                {t.accentColorLabel}
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="themeAccentPicker"
                  type="color"
                  value={draft.accentColor}
                  onChange={(e) => setDraft((prev) => ({ ...prev, accentColor: e.target.value }))}
                  className="w-9 h-9 rounded-full border-0 cursor-pointer bg-transparent p-0"
                />
                <span dir="ltr" className={`text-xs font-mono ${mutedText}`}>
                  {draft.accentColor}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="overlaySlider" className={`text-xs font-medium ${mutedText}`}>
                  {t.overlayLabel}
                </label>
                <span className={`text-xs tabular-nums ${mutedText}`}>
                  {Math.round(draft.overlayOpacity * 100)}%
                </span>
              </div>
              <input
                id="overlaySlider"
                type="range"
                min={0}
                max={0.75}
                step={0.05}
                value={draft.overlayOpacity}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, overlayOpacity: parseFloat(e.target.value) }))
                }
                className="w-full accent-current cursor-pointer"
                style={{ color: draft.accentColor }}
              />
            </div>
          </div>

          <div
            className={`pt-4 border-t space-y-3 ${
              isLight ? 'border-slate-200' : 'border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${mutedText}`}>{t.customBgSection}</span>
              {(draft.customBgImage || urlInput) && (
                <button
                  type="button"
                  onClick={() => {
                    setUrlInput('');
                    setDraft((prev) => ({ ...prev, customBgImage: '' }));
                  }}
                  className="text-xs text-rose-400 hover:underline cursor-pointer"
                >
                  {t.removeImage}
                </button>
              )}
            </div>

            <label
              className={`w-full flex items-center justify-center gap-2 rounded-xl border border-dashed py-3 px-4 text-sm font-medium cursor-pointer transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-white/6 border-white/20 text-white/85 hover:bg-white/12'
              }`}
            >
              <Upload size={16} aria-hidden="true" />
              <span>{uploading ? t.uploading : t.uploadBgLong}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>

            <div>
              <label htmlFor="bgUrlInput" className={`block text-[11px] mb-1 ${mutedText}`}>
                {t.pasteBgUrlLabel}
              </label>
              <input
                id="bgUrlInput"
                type="url"
                dir="ltr"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/wallpaper.jpg"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${inputClass}`}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-400 font-medium">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setUrlInput('');
                setDraft(createThemeFromPreset(page.theme.presetId));
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isLight
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'bg-white/8 text-white/75 hover:bg-white/14'
              }`}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t.reset}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-white/10 text-white/80 hover:bg-white/16'
                }`}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all hover:brightness-110 active:scale-95 disabled:opacity-60"
                style={{
                  backgroundColor: draft.accentColor,
                  color: draft.mode === 'light' ? '#ffffff' : '#181211',
                }}
              >
                {t.saveThemeBtn}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
