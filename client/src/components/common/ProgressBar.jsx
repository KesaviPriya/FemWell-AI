import React from 'react';

/**
 * Animated stepper progress bar.
 * @param {number} progress - Completion percentage (0 to 100).
 */
export const ProgressBar = ({ progress = 0 }) => {
  const percent = Math.min(Math.max(progress, 0), 100);

  return (
    <div className="w-full bg-gray-100 dark:bg-surface-darkTertiary h-2 rounded-full overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-300 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

export default ProgressBar;
