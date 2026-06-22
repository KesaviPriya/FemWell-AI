import React from 'react';

/**
 * Standard utility badge.
 */
export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border';

  const variants = {
    primary:
      'bg-primary-50 text-primary-700 border-primary-100 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900',
    secondary:
      'bg-secondary-50 text-secondary-700 border-secondary-100 dark:bg-secondary-950/20 dark:text-secondary-400 dark:border-secondary-900',
    gray:
      'bg-gray-100 text-gray-800 border-gray-200 dark:bg-surface-darkTertiary dark:text-gray-300 dark:border-surface-darkTertiary'
  };

  const currentVariant = variants[variant] || variants.primary;

  return <span className={`${base} ${currentVariant} ${className}`}>{children}</span>;
};

export default Badge;
