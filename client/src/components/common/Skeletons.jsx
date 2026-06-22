import React from 'react';

export const CardSkeleton = () => (
  <div className="animate-pulse p-6 bg-pink-100/30 dark:bg-surface-darkTertiary/30 border border-gray-100 dark:border-surface-darkTertiary rounded-3xl flex flex-col gap-3">
    <div className="h-4 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-1/3 rounded-full" />
    <div className="h-8 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-1/2 rounded-full" />
    <div className="h-3 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-full rounded-full" />
  </div>
);

export const ProgressSkeleton = () => (
  <div className="animate-pulse flex flex-col items-center justify-center p-6 bg-pink-100/30 dark:bg-surface-darkTertiary/30 border border-gray-100 dark:border-surface-darkTertiary rounded-3xl h-48 gap-4">
    <div className="w-24 h-24 rounded-full border-4 border-dashed border-pink-200/40 dark:border-surface-darkTertiary/50 flex items-center justify-center" />
    <div className="h-3 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-2/3 rounded-full" />
  </div>
);

export const TableLineSkeleton = () => (
  <div className="animate-pulse flex flex-col gap-3.5 p-4">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="flex gap-4 items-center">
        <div className="w-3/12 h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 rounded-full" />
        <div className="w-5/12 h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 rounded-full" />
        <div className="w-2/12 h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 rounded-full" />
        <div className="w-2/12 h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 rounded-full" />
      </div>
    ))}
  </div>
);

export const ChatBubbleSkeleton = () => (
  <div className="animate-pulse flex flex-col gap-4 p-4">
    <div className="flex gap-3 max-w-[70%]">
      <div className="w-8 h-8 rounded-full bg-pink-200/40 dark:bg-surface-darkTertiary/50 shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-full rounded-2xl rounded-tl-none p-4" />
        <div className="h-3 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-4/5 rounded-full" />
      </div>
    </div>
    <div className="flex gap-3 max-w-[70%] self-end flex-row-reverse">
      <div className="w-8 h-8 rounded-full bg-pink-200/40 dark:bg-surface-darkTertiary/50 shrink-0" />
      <div className="flex-1 flex flex-col gap-2 items-end">
        <div className="h-3.5 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-full rounded-2xl rounded-tr-none p-4" />
        <div className="h-3 bg-pink-200/40 dark:bg-surface-darkTertiary/50 w-4/5 rounded-full" />
      </div>
    </div>
  </div>
);

export const DashboardOverviewSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <CardSkeleton />
    <CardSkeleton />
    <CardSkeleton />
  </div>
);

export default CardSkeleton;
