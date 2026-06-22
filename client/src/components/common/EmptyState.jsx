import React from 'react';
import GradientButton from './GradientButton.jsx';
import { HelpCircle } from 'lucide-react';

export const EmptyState = ({ 
  icon = <HelpCircle className="w-8 h-8 text-primary-400" />,
  title = 'No records found',
  description = 'There are no items logged in this category yet. Start entering your wellness parameters to activate tracking.',
  actionText,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl border border-gray-100 dark:border-surface-darkTertiary shadow-sm rounded-3xl max-w-md mx-auto">
      <div className="p-4 bg-primary-50 dark:bg-primary-950/20 border border-primary-100/30 text-primary-500 rounded-3xl mb-4 shrink-0">
        {icon}
      </div>
      
      <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider leading-snug">
        {title}
      </h3>
      
      <p className="text-xs text-gray-400 mt-2 leading-relaxed">
        {description}
      </p>

      {actionText && onAction && (
        <GradientButton 
          variant="primary" 
          onClick={onAction}
          className="mt-6"
        >
          {actionText}
        </GradientButton>
      )}
    </div>
  );
};

export default EmptyState;
