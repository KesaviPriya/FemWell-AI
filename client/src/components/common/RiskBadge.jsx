import React from 'react';

/**
 * Color-coded risk status badge.
 * @param {string} level - LOW, MODERATE, HIGH, CRITICAL.
 */
export const RiskBadge = ({ level }) => {
  const normalized = (level || 'LOW').toUpperCase();

  const styles = {
    LOW: 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-400 border-green-200 dark:border-green-900',
    MODERATE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900',
    HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400 border-orange-200 dark:border-orange-900',
    CRITICAL: 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-900 animate-pulse'
  };

  const currentStyle = styles[normalized] || styles.LOW;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${currentStyle}`}>
      {normalized === 'CRITICAL' && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
        </span>
      )}
      {normalized}
    </span>
  );
};

export default RiskBadge;
