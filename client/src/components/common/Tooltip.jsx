import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/**
 * Educational clinical context tooltip.
 * @param {string} content - Text displayed in tooltip balloon.
 */
export const Tooltip = ({ content }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onClick={() => setVisible(!visible)} // Support mobile clicks
        className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition focus:outline-none mt-0.5"
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0" />
      </button>

      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2.5 bg-gray-900 dark:bg-surface-darkTertiary text-white text-[11px] font-medium rounded-xl shadow-xl z-50 leading-normal text-center">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-surface-darkTertiary" />
        </div>
      )}
    </div>
  );
};

export default Tooltip;
