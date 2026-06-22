import React from 'react';

/**
 * Avatar profile photo component.
 * @param {string} src - Image URL source.
 * @param {string} name - User display name (for initials backup).
 * @param {string} [size='md'] - size: sm, md, lg.
 */
export const Avatar = ({ src, name = '', size = 'md' }) => {
  const getInitials = (userName) => {
    if (!userName) return 'U';
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return userName.slice(0, 2).toUpperCase();
  };

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-lg'
  };

  const currentSize = sizes[size] || sizes.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`${currentSize.split(' ')[0]} ${currentSize.split(' ')[1]} rounded-full object-cover border-2 border-primary-100 dark:border-primary-900 shadow-sm`}
        onError={(e) => {
          e.target.style.display = 'none'; // Fallback to initials if image crashes
        }}
      />
    );
  }

  return (
    <div
      className={`${currentSize} flex items-center justify-center rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 text-white font-bold tracking-wider shadow-sm`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
