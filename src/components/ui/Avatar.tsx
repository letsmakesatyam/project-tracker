import React from 'react';
import { User } from '../../types';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}

const sizes = { sm: 'w-6 h-6 text-[10px]', md: 'w-8 h-8 text-xs', lg: 'w-10 h-10 text-sm' };

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', pulse = false, className = '' }) => (
  <div
    className={`relative flex items-center justify-center rounded-full font-semibold text-white select-none flex-shrink-0 ${sizes[size]} ${className}`}
    style={{ backgroundColor: user.color }}
    title={user.name}
  >
    {user.initials}
    {pulse && (
      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#0f1117] animate-pulse" />
    )}
  </div>
);
