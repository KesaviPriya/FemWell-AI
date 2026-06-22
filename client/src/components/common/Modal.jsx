import React from 'react';
import { X } from 'lucide-react';

/**
 * Custom overlay modal dialog.
 */
export const Modal = ({ isOpen, onClose, title, children, className = '' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop blur */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div
        className={`relative w-full max-w-lg bg-white dark:bg-surface-darkSecondary p-6 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary shadow-2xl z-10 transition-transform ${className}`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-surface-darkTertiary">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white transition rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="pt-4 max-h-[75vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
