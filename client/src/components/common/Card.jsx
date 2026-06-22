import React from 'react';

/**
 * Standard utility Card container.
 */
export const Card = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-surface-darkSecondary p-6 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary shadow-sm transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
