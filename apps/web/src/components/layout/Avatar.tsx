import type { User } from '@/types/task';

type AvatarProps = {
  user: User;
  size?: 'small' | 'medium' | 'large';
};

export function Avatar({ user, size = 'medium' }: AvatarProps) {
  return (
    <span
      aria-label={user.name}
      title={user.name}
      className={`avatar avatar-${user.color} avatar-${size}`}
    >
      {user.initials}
    </span>
  );
}
