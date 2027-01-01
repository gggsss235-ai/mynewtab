import { useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import type { DragEvent } from 'react';
import { getLocalizedPageName, getTranslations } from '../i18n/translations';
import type { Language, Shortcut, WorkspacePage } from '../types';
import { getFaviconUrl } from '../utils/workspaceLogic';

interface ShortcutsGridProps {
  page: WorkspacePage;
  language: Language;
  openLinksInNewTab: boolean;
  onAddShortcut: (pageId: string) => void;
  onEditShortcut: (pageId: string, shortcut: Shortcut) => void;
  onDeleteShortcut: (pageId: string, shortcutId: string) => void;
  onReorderShortcuts: (pageId: string, fromIndex: number, toIndex: number) => void;
}

function ShortcutTile({
  shortcut,
  index,
  isLight,
  accentColor,
  openLinksInNewTab,
  editLabel,
  deleteLabel,
  isDragging,
  isDragOver,
  canDragReorder,
  onEdit,
  onDelete,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}: {
  shortcut: Shortcut;
  index: number;
  isLight: boolean;
  accentColor: string;
  openLinksInNewTab: boolean;
  editLabel: string;
  deleteLabel: string;
  isDragging: boolean;
  isDragOver: boolean;
  canDragReorder: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onDragStart: (e: DragEvent) => void;
  onDragOver: (e: DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent) => void;
  onDragEnd: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const iconSrc = shortcut.customIcon || getFaviconUrl(shortcut.url);
  const initial = (shortcut.title.trim()[0] || '?').toUpperCase();

  return (
    <div
      data-shortcut-card="true"
      data-index={index}
      draggable={canDragReorder}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col items-center w-[96px] sm:w-[104px] transition-transform duration-200 hover:-translate-y-1 ${
        isDragging ? 'opacity-40 scale-95' : ''
      } ${isDragOver ? 'rounded-2xl outline-2 outline-dashed outline-offset-4' : ''}`}
      style={isDragOver ? { outlineColor: accentColor } : undefined}
    >
      {/* Edit button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        title={editLabel}
        aria-label={editLabel}
        className={`absolute -top-1.5 start-2 z-10 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-150 cursor-pointer shadow-md border ${
          isLight
            ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            : 'bg-neutral-900/90 text-white border-white/20 hover:bg-neutral-800'
        }`}
      >
        <Pencil size={11} aria-hidden="true" />
      </button>

      {/* Delete button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        title={deleteLabel}
        aria-label={deleteLabel}
        className="absolute -top-1.5 end-2 z-10 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-150 cursor-pointer shadow-md hover:bg-rose-600 hover:scale-105"
      >
        <X size={12} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <a
        href={shortcut.url}
        target={openLinksInNewTab ? '_blank' : '_self'}
        rel={openLinksInNewTab ? 'noopener noreferrer' : undefined}
        draggable={false}
        className="flex flex-col items-center w-full focus-visible:outline-none focus-visible:ring-2 rounded-2xl p-1"
      >
        <div
          className={`w-[68px] h-[68px] rounded-[18px] border flex items-center justify-center overflow-hidden transition-all duration-200 group-hover:scale-105 ${
            isLight
              ? 'border-slate-900/10 shadow-[0_8px_20px_rgba(15,23,42,0.12)] group-hover:shadow-[0_12px_28px_rgba(15,23,42,0.18)]'
              : 'border-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.3)] group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] group-hover:border-white/30'
          }`}
          style={{ backgroundColor: shortcut.bgColor || '#382825' }}
        >
          {iconSrc && !imgError ? (
            <img
              src={iconSrc}
              alt={shortcut.title}
              width={34}
              height={34}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              draggable={false}
              className="w-[34px] h-[34px] rounded-md object-contain pointer-events-none select-none"
            />
          ) : (
            <span className="text-xl font-semibold text-white/90 select-none">{initial}</span>
          )}
        </div>

        <span
          dir="auto"
          className={`mt-2.5 text-[13px] font-medium text-center w-full truncate px-1 ${
            isLight
              ? 'text-slate-900'
              : 'text-[#f5ece9] drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]'
          }`}
        >
          {shortcut.title}
        </span>
      </a>
    </div>
  );
}

export function ShortcutsGrid({
  page,
  language,
  openLinksInNewTab,
  onAddShortcut,
  onEditShortcut,
  onDeleteShortcut,
  onReorderShortcuts,
}: ShortcutsGridProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [canDragReorder] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : true,
  );
  const isLight = page.theme.mode === 'light';
  const t = getTranslations(language);
  const pageTitle = getLocalizedPageName(page, language);

  return (
    <div className="w-full max-w-[1040px] mx-auto flex flex-col items-center">
      {/* Subtle page title header */}
      <div className="w-full flex items-center justify-between mb-6 px-2">
        <div className="flex items-baseline gap-2.5">
          <h2
            className={`text-lg font-semibold tracking-tight ${
              isLight
                ? 'text-slate-900'
                : 'text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]'
            }`}
          >
            {pageTitle}
          </h2>
          <span
            className={`text-xs tabular-nums ${
              isLight ? 'text-slate-600' : 'text-white/60'
            }`}
          >
            {t.siteCount(page.shortcuts.length)}
          </span>
        </div>
      </div>

      {page.shortcuts.length === 0 ? (
        <div
          className={`w-full max-w-md mx-auto rounded-2xl border border-dashed px-6 py-10 text-center ${
            isLight
              ? 'bg-white/50 border-slate-900/18 text-slate-700'
              : 'bg-white/6 border-white/20 text-white/80'
          }`}
        >
          <p className="text-base font-medium mb-1.5">{t.emptyTitle}</p>
          <p className={`text-sm mb-5 ${isLight ? 'text-slate-600' : 'text-white/60'}`}>
            {t.emptySubtitle(pageTitle)}
          </p>
          <button
            type="button"
            onClick={() => onAddShortcut(page.id)}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-transform duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2"
            style={{
              backgroundColor: page.theme.accentColor,
              color: isLight ? '#ffffff' : '#181211',
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>{t.addFirstSite}</span>
          </button>
        </div>
      ) : (
        <div
          data-testid={`shortcuts-grid-${page.id}`}
          className="w-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-y-8 gap-x-5 sm:gap-x-6 justify-items-center"
        >
          {page.shortcuts.map((shortcut, index) => (
            <ShortcutTile
              key={shortcut.id}
              shortcut={shortcut}
              index={index}
              isLight={isLight}
              accentColor={page.theme.accentColor}
              openLinksInNewTab={openLinksInNewTab}
              editLabel={t.editShortcutLabel(shortcut.title)}
              deleteLabel={t.deleteShortcutLabel(shortcut.title)}
              isDragging={dragIndex === index}
              isDragOver={overIndex === index && dragIndex !== index}
              canDragReorder={canDragReorder}
              onEdit={() => onEditShortcut(page.id, shortcut)}
              onDelete={() => onDeleteShortcut(page.id, shortcut.id)}
              onDragStart={(e) => {
                setDragIndex(index);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', shortcut.id);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (overIndex !== index) setOverIndex(index);
              }}
              onDragLeave={() => {
                if (overIndex === index) setOverIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== index) {
                  onReorderShortcuts(page.id, dragIndex, index);
                }
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
            />
          ))}

          {/* Add Shortcut dashed card */}
          <button
            type="button"
            data-shortcut-card="true"
            onClick={() => onAddShortcut(page.id)}
            aria-label={t.addSiteTo(pageTitle)}
            className="group flex flex-col items-center w-[96px] sm:w-[104px] p-1 rounded-2xl cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2"
          >
            <div
              className={`w-[68px] h-[68px] rounded-[18px] border-[1.5px] border-dashed flex items-center justify-center transition-all duration-200 group-hover:scale-105 ${
                isLight
                  ? 'bg-white/45 border-slate-900/22 text-slate-600 group-hover:bg-white/80 group-hover:text-slate-900 group-hover:border-slate-900/40'
                  : 'bg-white/6 border-white/24 text-white/70 group-hover:bg-white/12 group-hover:text-white group-hover:border-white/45'
              }`}
            >
              <Plus size={24} strokeWidth={2.2} className="transition-transform group-hover:scale-110" aria-hidden="true" />
            </div>
            <span
              className={`mt-2.5 text-[13px] font-medium text-center truncate w-full ${
                isLight
                  ? 'text-slate-800'
                  : 'text-[#f5ece9]/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]'
              }`}
            >
              {t.addSite}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
