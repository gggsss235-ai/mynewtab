import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  createThemeFromPreset,
  PAGE_ICON_OPTIONS,
  QUICK_EMOJIS,
  THEME_PRESETS,
} from '../data/themes';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { Language, PageIcon, PageIconKind, PageTheme, WorkspacePage } from '../types';
import { readImageAsDataUrl } from '../utils/imageUpload';
import { PageIconDisplay } from './PageIconDisplay';

interface PageModalProps {
  open: boolean;
  editingPage: WorkspacePage | null;
  pageIndex: number;
  pageCount: number;
  language: Language;
  activeThemeMode: 'dark' | 'light';
  onClose: () => void;
  onSave: (data: { name: string; icon: PageIcon; theme: PageTheme }) => void;
  onDelete?: (pageId: string) => void;
  onMove?: (fromIndex: number, toIndex: number) => void;
}

export function PageModal({
  open,
  editingPage,
  pageIndex,
  pageCount,
  language,
  activeThemeMode,
  onClose,
  onSave,
  onDelete,
  onMove,
}: PageModalProps) {
  const [name, setName] = useState('');
  const [iconTab, setIconTab] = useState<PageIconKind>('lucide');
  const [lucideIcon, setLucideIcon] = useState('folder');
  const [emojiValue, setEmojiValue] = useState('📚');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [theme, setTheme] = useState<PageTheme>(() => createThemeFromPreset('slate-ocean'));
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const t = getTranslations(language);
  const isRtl = language === 'ar';

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmDelete(false);
    if (editingPage) {
      setName(getLocalizedPageName(editingPage, language));
      setIconTab(editingPage.icon.kind);
      setLucideIcon(editingPage.icon.kind === 'lucide' ? editingPage.icon.value : 'folder');
      setEmojiValue(editingPage.icon.kind === 'emoji' ? editingPage.icon.value : '✨');
      setImageUrlInput(editingPage.icon.kind === 'image' ? editingPage.icon.value : '');
      setTheme({ ...editingPage.theme });
    } else {
      const nextPreset = THEME_PRESETS[(pageCount + 1) % THEME_PRESETS.length];
      setName('');
      setIconTab('lucide');
      setLucideIcon('folder');
      setEmojiValue('📚');
      setImageUrlInput('');
      setTheme(createThemeFromPreset(nextPreset.id));
    }
  }, [open, editingPage, pageCount, language]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isLight = activeThemeMode === 'light';
  const currentIcon: PageIcon =
    iconTab === 'emoji'
      ? { kind: 'emoji', value: emojiValue.trim() || '✨' }
      : iconTab === 'image'
        ? { kind: 'image', value: imageUrlInput.trim() }
        : { kind: 'lucide', value: lucideIcon || 'globe' };

  async function handleIconUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const dataUrl = await readImageAsDataUrl(file, 160, 0.85);
      setImageUrlInput(dataUrl);
      setIconTab('image');
    } catch {
      setError(t.errIconUpload);
    } finally {
      setUploading(false);
    }
  }

  async function handleBgUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const dataUrl = await readImageAsDataUrl(file, 1600, 0.8);
      setTheme((prev) => ({ ...prev, customBgImage: dataUrl }));
    } catch {
      setError(t.errBgUpload);
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.errPageName);
      return;
    }
    if (iconTab === 'image' && !currentIcon.value) {
      setError(t.errIconImage);
      return;
    }
    onSave({ name: trimmed, icon: currentIcon, theme });
  }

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-modal-title"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`w-full max-w-[540px] max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isLight ? 'bg-slate-100' : 'bg-white/10'
              }`}
              style={{ color: theme.accentColor }}
            >
              <PageIconDisplay icon={currentIcon} size={20} />
            </div>
            <h3 id="page-modal-title" className="text-lg font-semibold truncate">
              {editingPage
                ? t.editPageTitle(getLocalizedPageName(editingPage, language))
                : t.addPageTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isLight ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-white/70'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto os-scroll px-6 py-5 space-y-5">
          <div>
            <label htmlFor="pageNameInput" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {t.pageNameLabel}
            </label>
            <input
              id="pageNameInput"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder={t.pageNamePlaceholder}
              maxLength={28}
              autoFocus
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors ${inputClass}`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-medium ${mutedText}`}>{t.pageIconLabel}</span>
              <div
                className={`flex items-center gap-1 p-1 rounded-xl ${
                  isLight ? 'bg-slate-100' : 'bg-white/8'
                }`}
              >
                {([
                  ['lucide', t.iconTabIcons],
                  ['emoji', t.iconTabEmoji],
                  ['image', t.iconTabImage],
                ] as const).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setIconTab(kind)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      iconTab === kind ? tabActive : tabIdle
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {iconTab === 'lucide' && (
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                {PAGE_ICON_OPTIONS.map((opt) => {
                  const selected = lucideIcon === opt.id;
                  const label = t.iconLabels[opt.id] ?? opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLucideIcon(opt.id)}
                      title={label}
                      aria-label={label}
                      aria-pressed={selected}
                      className={`h-10 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                        selected
                          ? isLight
                            ? 'bg-slate-900/8 border-slate-900/30'
                            : 'bg-white/18 border-white/45'
                          : isLight
                            ? 'bg-slate-50 border-slate-200/70 text-slate-600 hover:bg-slate-100'
                            : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/12'
                      }`}
                      style={
                        selected
                          ? { color: theme.accentColor, borderColor: theme.accentColor }
                          : undefined
                      }
                    >
                      <PageIconDisplay icon={{ kind: 'lucide', value: opt.id }} size={18} />
                    </button>
                  );
                })}
              </div>
            )}

            {iconTab === 'emoji' && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={emojiValue}
                  onChange={(e) => setEmojiValue(e.target.value)}
                  placeholder={t.customEmojiPlaceholder}
                  aria-label={t.customEmojiAria}
                  maxLength={8}
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${inputClass}`}
                />
                <div className="grid grid-cols-8 gap-1.5">
                  {QUICK_EMOJIS.map((em) => {
                    const selected = emojiValue === em;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEmojiValue(em)}
                        aria-label={em}
                        className={`h-9 rounded-lg text-lg flex items-center justify-center border transition-all cursor-pointer ${
                          selected
                            ? isLight
                              ? 'bg-slate-200 border-slate-400'
                              : 'bg-white/20 border-white/45'
                            : isLight
                              ? 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                              : 'bg-white/5 border-white/10 hover:bg-white/12'
                        }`}
                      >
                        {em}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {iconTab === 'image' && (
              <div className="space-y-2.5">
                <input
                  type="url"
                  dir="ltr"
                  value={imageUrlInput.startsWith('data:') ? '' : imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="https://example.com/icon.png"
                  aria-label={t.iconUrlAria}
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${inputClass}`}
                />
                <label
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/8 border-white/16 text-white/85 hover:bg-white/14'
                  }`}
                >
                  <Upload size={14} aria-hidden="true" />
                  <span>{uploading ? t.uploading : t.uploadIconBtn}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleIconUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-medium ${mutedText}`}>{t.pageThemeLabel}</span>
              <div
                className={`flex items-center gap-1 p-0.5 rounded-lg ${
                  isLight ? 'bg-slate-100' : 'bg-white/8'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setTheme((prev) => ({ ...prev, mode: 'dark' }))}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    theme.mode === 'dark' ? tabActive : tabIdle
                  }`}
                >
                  {t.modeDark}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme((prev) => ({ ...prev, mode: 'light' }))}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                    theme.mode === 'light' ? tabActive : tabIdle
                  }`}
                >
                  {t.modeLight}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {THEME_PRESETS.map((preset) => {
                const selected = theme.presetId === preset.id && !theme.customBgImage;
                const presetLabel = t.themeNames[preset.id] ?? preset.name;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setTheme({
                        presetId: preset.id,
                        mode: preset.mode,
                        accentColor: preset.accentColor,
                        shortcutSurface: preset.shortcutSurface,
                        customBgImage: '',
                        overlayOpacity: preset.overlayOpacity,
                      })
                    }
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
                      className="h-10 w-full relative"
                      style={{ background: preset.previewBackground }}
                    >
                      <span
                        className="absolute bottom-1.5 end-1.5 w-3 h-3 rounded-full border border-white/50"
                        style={{ backgroundColor: preset.accentColor }}
                      />
                    </div>
                    <div
                      className={`px-2 py-1.5 text-[11px] font-medium truncate ${
                        isLight ? 'bg-slate-50 text-slate-800' : 'bg-white/6 text-white/90'
                      }`}
                    >
                      {presetLabel}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label htmlFor="pageAccentColor" className={`text-xs font-medium ${mutedText}`}>
                  {t.accentColorLabel}
                </label>
                <input
                  id="pageAccentColor"
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) => setTheme((prev) => ({ ...prev, accentColor: e.target.value }))}
                  className="w-8 h-8 rounded-full border-0 cursor-pointer bg-transparent p-0"
                />
                <span dir="ltr" className={`text-xs font-mono ${mutedText}`}>
                  {theme.accentColor}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/8 border-white/16 text-white/85 hover:bg-white/14'
                  }`}
                >
                  <ImagePlus size={14} aria-hidden="true" />
                  <span>{theme.customBgImage ? t.changeBgLabel : t.customBgLabel}</span>
                  <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
                </label>
                {theme.customBgImage && (
                  <button
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, customBgImage: '' }))}
                    className={`text-xs underline cursor-pointer ${mutedText}`}
                  >
                    {t.remove}
                  </button>
                )}
              </div>
            </div>
          </div>

          {editingPage && (
            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              {onMove && pageCount > 1 && (
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs ${mutedText} me-1`}>{t.orderLabel}</span>
                  <button
                    type="button"
                    disabled={pageIndex <= 0}
                    onClick={() => onMove(pageIndex, pageIndex - 1)}
                    aria-label={t.moveEarlier}
                    className={`h-8 px-2.5 rounded-lg border inline-flex items-center gap-1 text-xs cursor-pointer disabled:opacity-35 disabled:cursor-default ${
                      isLight
                        ? 'border-slate-300 hover:bg-slate-100'
                        : 'border-white/14 hover:bg-white/10'
                    }`}
                  >
                    {isRtl ? (
                      <ArrowRight size={13} aria-hidden="true" />
                    ) : (
                      <ArrowLeft size={13} aria-hidden="true" />
                    )}
                    <span>{t.moveEarlier}</span>
                  </button>
                  <button
                    type="button"
                    disabled={pageIndex >= pageCount - 1}
                    onClick={() => onMove(pageIndex, pageIndex + 1)}
                    aria-label={t.moveLater}
                    className={`h-8 px-2.5 rounded-lg border inline-flex items-center gap-1 text-xs cursor-pointer disabled:opacity-35 disabled:cursor-default ${
                      isLight
                        ? 'border-slate-300 hover:bg-slate-100'
                        : 'border-white/14 hover:bg-white/10'
                    }`}
                  >
                    <span>{t.moveLater}</span>
                    {isRtl ? (
                      <ArrowLeft size={13} aria-hidden="true" />
                    ) : (
                      <ArrowRight size={13} aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}

              {onDelete && pageCount > 1 && (
                <div>
                  {confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-rose-400">{t.deletePageConfirm}</span>
                      <button
                        type="button"
                        onClick={() => onDelete(editingPage.id)}
                        className="h-8 px-3 rounded-lg bg-rose-500 text-white text-xs font-semibold cursor-pointer hover:bg-rose-600"
                      >
                        {t.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className={`h-8 px-2.5 rounded-lg text-xs cursor-pointer ${mutedText}`}
                      >
                        {t.undo}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="h-8 px-3 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/15 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>{t.deletePage}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-rose-400 font-medium">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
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
              className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer hover:brightness-110 active:scale-95 disabled:opacity-60"
              style={{
                backgroundColor: theme.accentColor,
                color: theme.mode === 'light' ? '#ffffff' : '#181211',
              }}
            >
              {editingPage ? t.saveChangesBtn : t.createPageBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
