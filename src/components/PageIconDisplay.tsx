import { useEffect, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Camera,
  Code2,
  Compass,
  Coffee,
  Folder,
  Gamepad2,
  Globe,
  GraduationCap,
  Headphones,
  Heart,
  Home,
  Layers,
  Music,
  Newspaper,
  Palette,
  Rocket,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
  Users,
  Video,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PageIcon } from '../types';

export const LUCIDE_ICON_MAP: Record<string, LucideIcon> = {
  home: Home,
  briefcase: Briefcase,
  users: Users,
  'gamepad-2': Gamepad2,
  'graduation-cap': GraduationCap,
  'code-2': Code2,
  music: Music,
  video: Video,
  'shopping-bag': ShoppingBag,
  bookmark: Bookmark,
  globe: Globe,
  sparkles: Sparkles,
  palette: Palette,
  folder: Folder,
  star: Star,
  heart: Heart,
  coffee: Coffee,
  compass: Compass,
  layers: Layers,
  terminal: Terminal,
  camera: Camera,
  headphones: Headphones,
  rocket: Rocket,
  newspaper: Newspaper,
};

interface PageIconDisplayProps {
  icon: PageIcon;
  size?: number;
  className?: string;
}

export function PageIconDisplay({ icon, size = 18, className = '' }: PageIconDisplayProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [icon.kind, icon.value]);

  if (icon.kind === 'emoji' && icon.value && !/^[a-z0-9_-]{3,}$/i.test(icon.value)) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none select-none overflow-hidden shrink-0 ${className}`}
        style={{ fontSize: `${Math.max(14, size)}px`, width: `${size}px`, height: `${size}px` }}
        aria-hidden="true"
      >
        {icon.value}
      </span>
    );
  }

  if (icon.kind === 'image' && icon.value && !imgFailed) {
    return (
      <img
        src={icon.value}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`rounded-md object-cover shrink-0 ${className}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    );
  }

  const IconComponent = LUCIDE_ICON_MAP[icon.value] ?? Globe;
  return <IconComponent size={size} strokeWidth={1.9} className={`shrink-0 ${className}`} aria-hidden="true" />;
}
