import { cn } from '@/utils/cn';

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

export function Avatar({ name, avatarUrl, size = 32, className }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        style={{ width: size, height: size }}
        className={cn('rounded-full object-cover', className)}
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        'flex items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white',
        className,
      )}
    >
      {initial}
    </div>
  );
}
