import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getTranslations } from '../i18n/translations';
import type { Language } from '../types';

interface OfflineIndicatorProps {
  language: Language;
}

export function OfflineIndicator({ language }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const t = getTranslations(language);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[74px] left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-amber-500/95 px-3.5 py-1.5 text-xs font-medium text-neutral-950 shadow-lg backdrop-blur-md"
    >
      <WifiOff size={13} aria-hidden="true" />
      <span>{t.offlineBanner}</span>
    </div>
  );
}
