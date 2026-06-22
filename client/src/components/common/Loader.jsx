import React from 'react';

/**
 * Standard spinner loader.
 */
export const Loader = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 w-full">
      <svg
        className="animate-spin h-8 w-8 text-primary-600 dark:text-primary-500"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      {message && (
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {message}
        </span>
      )}
    </div>
  );
};

/**
 * Skeleton loader component for cards and lines.
 */
export const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const items = Array.from({ length: count });
  return (
    <div className="flex flex-col gap-4 w-full">
      {items.map((_, i) => (
        <div
          key={i}
          className="animate-pulse flex flex-col gap-3 p-5 bg-white dark:bg-surface-darkSecondary border border-gray-100 dark:border-surface-darkTertiary rounded-2xl"
        >
          {type === 'card' && (
            <>
              <div className="h-4 bg-gray-200 dark:bg-surface-darkTertiary rounded w-1/3" />
              <div className="h-3 bg-gray-200 dark:bg-surface-darkTertiary rounded w-full" />
              <div className="h-3 bg-gray-200 dark:bg-surface-darkTertiary rounded w-5/6" />
            </>
          )}
          {type === 'line' && (
            <div className="h-3.5 bg-gray-200 dark:bg-surface-darkTertiary rounded w-full" />
          )}
        </div>
      ))}
    </div>
  );
};

export default Loader;
