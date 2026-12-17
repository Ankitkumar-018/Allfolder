import type { CSSProperties } from 'react';
import { cn } from '@/utils/cn';
import { PROJECT_ICONS } from './iconRegistry';

export function DynamicIcon({
  name,
  className,
  style,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  const Icon = PROJECT_ICONS[name] ?? PROJECT_ICONS.Folder;
  return <Icon className={cn('h-4 w-4', className)} style={style} />;
}
