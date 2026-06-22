import React from 'react';

export const HealthScoreGauge = ({ score = 0, size = 180, strokeWidth = 14 }) => {
  const normalizedScore = Math.min(Math.max(0, score), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (normalizedScore / 100) * circumference;

  let strokeColor = 'stroke-primary-500'; // Good
  let textColor = 'text-primary-600 dark:text-primary-400';
  let bgColor = 'bg-primary-50 dark:bg-primary-950/20';

  if (normalizedScore < 50) {
    strokeColor = 'stroke-red-500';
    textColor = 'text-red-600 dark:text-red-400';
    bgColor = 'bg-red-50 dark:bg-red-950/20';
  } else if (normalizedScore < 75) {
    strokeColor = 'stroke-amber-500';
    textColor = 'text-amber-600 dark:text-amber-400';
    bgColor = 'bg-amber-50 dark:bg-amber-950/20';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Track Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            className="text-gray-100 dark:text-surface-darkTertiary"
            strokeWidth={strokeWidth}
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Active Circle */}
          <circle
            className={`transition-all duration-1000 ease-out ${strokeColor}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold tracking-tight ${textColor}`}>
            {normalizedScore}
          </span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
            Health Score
          </span>
        </div>
      </div>
    </div>
  );
};

export default HealthScoreGauge;
