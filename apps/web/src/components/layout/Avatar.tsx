import type { User } from '@/types/user';

type AvatarProps = {
  user: User;
  size?: 'small' | 'medium' | 'large';
};

export function Avatar({ user, size = 'medium' }: AvatarProps) {
  const initials = user.initials ?? user.name.split(' ').map((part) => part[0] ?? '').join('').slice(0, 2).toUpperCase();
  const color = user.color ?? 'lavender';

  return (
    <span
      aria-label={user.name}
      title={user.name}
      className={`avatar avatar-${color} avatar-${size}`}
    >
      {initials}
    </span>
  );
}
