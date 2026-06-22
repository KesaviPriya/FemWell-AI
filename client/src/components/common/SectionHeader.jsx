import React from 'react';

export const SectionHeader = ({
  eyebrow = '',
  title = '',
  subtitle = '',
  align = 'center',
  className = ''
}) => {
  const alignClasses = align === 'center' ? 'text-center items-center mx-auto' : 'text-left items-start';

  // Helper to parse title and wrap curly braces {like this} in gradient text clips
  const renderFormattedTitle = (rawText) => {
    if (!rawText) return '';
    const parts = rawText.split(/(\{.*?\})/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('{') && part.endsWith('}')) {
        const cleanText = part.slice(1, -1);
        return (
          <span
            key={index}
            className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
          >
            {cleanText}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className={`flex flex-col gap-2.5 max-w-3xl ${alignClasses} ${className}`}>
      {eyebrow && (
        <span className="text-[10px] md:text-xs font-bold text-primary dark:text-primary-light uppercase tracking-widest leading-none">
          {eyebrow}
        </span>
      )}
      
      {title && (
        <h2 className="text-3xl md:text-5xl font-display font-semibold tracking-tight text-text dark:text-white leading-tight">
          {renderFormattedTitle(title)}
        </h2>
      )}
      
      {subtitle && (
        <p className="text-xs md:text-sm text-text-muted dark:text-gray-400 max-w-prose leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
