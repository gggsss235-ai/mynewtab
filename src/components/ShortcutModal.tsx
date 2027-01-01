import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { FormEvent } from 'react';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { Language, Shortcut, ThemeMode, WorkspacePage } from '../types';

interface ShortcutModalProps {
  open: boolean;
  pages: WorkspacePage[];
  sourcePageId: string;
  editingShortcut: Shortcut | null;
  language: Language;
  themeMode: ThemeMode;
  accentColor: string;
  onClose: () => void;
  onSave: (data: {
    title: string;
    url: string;
    customIcon: string;
    bgColor: string;
    targetPageId: string;
  }) => void;
}

export function ShortcutModal({
  open,
  pages,
  sourcePageId,
  editingShortcut,
  language,
  themeMode,
  accentColor,
  onClose,
  onSave,
}: ShortcutModalProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [customIcon, setCustomIcon] = useState('');
  const [bgColor, setBgColor] = useState('#382825');
  const [targetPageId, setTargetPageId] = useState(sourcePageId);
  const [error, setError] = useState('');

  const t = getTranslations(language);

  useEffect(() => {
    if (!open) return;
    setError('');
    setTargetPageId(sourcePageId);
    if (editingShortcut) {
      setTitle(editingShortcut.title);
      setUrl(editingShortcut.url);
      setCustomIcon(editingShortcut.customIcon);
      setBgColor(editingShortcut.bgColor || '#382825');
    } else {
      const sourcePage = pages.find((p) => p.id === sourcePageId);
      setTitle('');
      setUrl('');
      setCustomIcon('');
      setBgColor(
        sourcePage?.theme.mode === 'light'
          ? '#1e293b'
          : sourcePage?.theme.shortcutSurface || '#382825',
      );
    }
  }, [open, editingShortcut, sourcePageId, pages]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isLight = themeMode === 'light';
  const surfaceClass = isLight
    ? 'bg-white/95 text-slate-900 border-slate-900/12'
    : 'bg-[#1f1817]/95 text-[#f5ece9] border-white/15';
  const inputClass = isLight
    ? 'bg-slate-100/90 border-slate-300/80 text-slate-900 placeholder:text-slate-400 focus:border-slate-500'
    : 'bg-white/8 border-white/14 text-white placeholder:text-white/40 focus:border-white/45';
  const mutedText = isLight ? 'text-slate-600' : 'text-white/65';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.errSiteName);
      return;
    }
    if (!url.trim()) {
      setError(t.errSiteUrl);
      return;
    }
    onSave({
      title: title.trim(),
      url: url.trim(),
      customIcon: customIcon.trim(),
      bgColor,
      targetPageId,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcut-modal-title"
      onClick={onClose}
    >
      <div
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className={`w-full max-w-[430px] rounded-2xl border shadow-2xl overflow-hidden ${surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <h3 id="shortcut-modal-title" className="text-lg font-semibold">
            {editingShortcut ? t.editSiteModalTitle : t.addSiteModalTitle}
          </h3>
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

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label htmlFor="siteNameInput" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {t.nameLabel}
            </label>
            <input
              id="siteNameInput"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="GitHub"
              autoFocus
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputClass}`}
            />
          </div>

          <div>
            <label htmlFor="siteUrlInput" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {t.urlLabel}
            </label>
            <input
              id="siteUrlInput"
              type="text"
              dir="ltr"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
              placeholder="https://github.com"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputClass}`}
            />
          </div>

          <div>
            <label htmlFor="siteIconInput" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {t.customIconUrlLabel}
            </label>
            <input
              id="siteIconInput"
              type="url"
              dir="ltr"
              value={customIcon}
              onChange={(e) => setCustomIcon(e.target.value)}
              placeholder="https://example.com/icon.png"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputClass}`}
            />
            <p className={`text-[11px] mt-1 ${mutedText}`}>{t.customIconHint}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="siteBgColorInput" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                {t.iconBgColorLabel}
              </label>
              <div className="flex items-center gap-2.5 h-10">
                <input
                  id="siteBgColorInput"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-9 h-9 rounded-full border-0 cursor-pointer bg-transparent p-0"
                />
                <span dir="ltr" className={`text-xs font-mono ${mutedText}`}>
                  {bgColor}
                </span>
              </div>
            </div>

            {pages.length > 1 && (
              <div>
                <label htmlFor="sitePageSelect" className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                  {t.pageLabel}
                </label>
                <select
                  id="sitePageSelect"
                  value={targetPageId}
                  onChange={(e) => setTargetPageId(e.target.value)}
                  className={`w-full h-10 rounded-xl border px-3 text-sm outline-none cursor-pointer ${inputClass}`}
                >
                  {pages.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className={isLight ? 'bg-white text-slate-900' : 'bg-neutral-900 text-white'}
                    >
                      {getLocalizedPageName(p, language)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-400 font-medium">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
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
              className="rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer transition-all hover:brightness-110 active:scale-95"
              style={{
                backgroundColor: accentColor,
                color: isLight ? '#ffffff' : '#181211',
              }}
            >
              {editingShortcut ? t.saveChangesBtn : t.saveShortcutBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
