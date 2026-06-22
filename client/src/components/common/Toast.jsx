import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

/**
 * Floating temporary toast alert.
 */
export const Toast = ({ message, type = 'info', onClose, duration = 4000 }) => {
  useEffect(() => {
    if (duration > 0 && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  const styles = {
    success: 'bg-green-50 border-green-500 text-green-800 dark:bg-green-950/20 dark:text-green-300',
    error: 'bg-red-50 border-red-500 text-red-800 dark:bg-red-950/20 dark:text-red-300',
    info: 'bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-950/20 dark:text-blue-300'
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />,
    info: <Info className="w-4 h-4 text-blue-500 shrink-0" />
  };

  const currentStyle = styles[type] || styles.info;
  const currentIcon = icons[type] || icons.info;

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border-l-4 shadow-xl animate-slide-in ${currentStyle}`}
      style={{
        animation: 'slideIn 0.2s ease-out'
      }}
    >
      {currentIcon}
      <span className="text-xs font-bold">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-white transition rounded-md ml-2"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default Toast;
